// HTTP integration tests with in-memory model substitutes; no live database is modified.
const { test } = require('node:test');
const assert = require('node:assert/strict');
const crypto = require('crypto');

process.env.JWT_SECRET = crypto.randomBytes(48).toString('hex');
const jwt = require('jsonwebtoken');
const app = require('../app');
const User = require('../app_api/models/user');
const Trip = require('../app_api/models/travlr');
const { secret, issuer, audience } = require('../app_api/config/security');

test('Password hashing uses independent salts and rejects incorrect passwords', async () => {
  const a = new User({name: 'Test', email: 'one@example.test'});
  const b = new User({name: 'Test', email: 'two@example.test'});
  await Promise.all([a.setPassword('mock-password-456'), b.setPassword('mock-password-456')]);
  assert.notEqual(a.salt, b.salt);
  assert.notEqual(a.hash, b.hash);
  assert.equal(await a.validPassword('mock-password-456'), true);
  assert.equal(await a.validPassword('bad-password'), false);
});

test('Public reads, registration/login, JWT validation, and protected CRUD routes', async (t) => {
  const users = new Map();
  const records = new Map();
  t.mock.method(User, 'exists', async ({email}) => users.has(email));
  t.mock.method(User.prototype, 'save', async function() { users.set(this.email, this); return this; });
  t.mock.method(User, 'findOne', ({email}) => ({select: async () => users.get(email) || null}));
  t.mock.method(Trip, 'find', query => ({lean: () => ({exec: async () => query.code ? [records.get(query.code)].filter(Boolean) : [...records.values()]})}));
  t.mock.method(Trip, 'exists', async ({code}) => records.has(code));
  t.mock.method(Trip, 'create', async data => { records.set(data.code, data); return data; });
  t.mock.method(Trip, 'findOneAndUpdate', async ({code}, update) => {
    if (!records.has(code)) return null;
    const result = {...records.get(code), ...update.$set};
    records.set(code, result);
    return result;
  });
  t.mock.method(Trip, 'findOneAndDelete', async ({code}) => {
    const previous = records.get(code); records.delete(code); return previous || null;
  });

  const server = app.listen(0, '127.0.0.1');
  await new Promise(resolve => server.once('listening', resolve));
  t.after(() => new Promise(resolve => server.close(resolve)));
  const root = 'http://127.0.0.1:' + server.address().port;
  async function call(path, method='GET', body, token) {
    const headers = {};
    if (body !== undefined) headers['Content-Type'] = 'application/json';
    if (token) headers.Authorization = 'Bearer ' + token;
    const response = await fetch(root + path, {method, headers, body: body === undefined ? undefined : JSON.stringify(body)});
    const data = response.status === 204 ? null : await response.json();
    return {status: response.status, data};
  }
  const trip = {...require('../app_server/data/trips.json')[0], code: 'TESTM7'};
  assert.equal((await call('/api/trips')).status, 200);
  for (const [method, path] of [['POST','/api/trips'],['PUT','/api/trips/TESTM7'],['DELETE','/api/trips/TESTM7']]) {
    assert.equal((await call(path, method, method === 'DELETE' ? undefined : trip)).status, 401);
  }
  assert.equal(records.size, 0);
  const account = {name: 'Local Test', email: 'module7@example.test', password: 'mock-password-456'};
  assert.equal((await call('/api/register','POST',{...account,password:'short'})).status,400);
  const registered = await call('/api/register','POST',account);
  assert.equal(registered.status, 201);
  assert.deepEqual(Object.keys(registered.data), ['token']);
  assert.equal((await call('/api/register','POST',account)).status, 409);
  assert.equal((await call('/api/login','POST',{email:account.email,password:'wrong'})).status,401);
  const login = await call('/api/login','POST',{email:account.email,password:account.password});
  assert.equal(login.status, 200);
  const token = login.data.token;
  assert.equal(jwt.verify(token,secret,{algorithms:['HS256'], issuer, audience}).email,account.email);
  const tampered = token.split('.'); tampered[2] = (tampered[2][0] === 'A' ? 'B' : 'A') + tampered[2].slice(1);
  assert.equal((await call('/api/trips','POST',trip,tampered.join('.'))).status,401);
  const expired = jwt.sign({_id:'expired'},secret,{algorithm:'HS256',issuer,audience,expiresIn:-1});
  assert.equal((await call('/api/trips','POST',trip,expired)).status,401);
  assert.equal(records.size, 0);
  assert.equal((await call('/api/trips','POST',trip,token)).status,201);
  const read = await call('/api/trips/TESTM7');
  assert.equal(read.data[0].code, 'TESTM7');
  assert.equal((await call('/api/trips/TESTM7','PUT',{perPerson:'1299'},token)).data.perPerson,'1299');
  assert.equal((await call('/api/trips/TESTM7','DELETE',undefined,token)).status,204);
  assert.equal((await call('/api/trips/TESTM7')).status,404);
});
