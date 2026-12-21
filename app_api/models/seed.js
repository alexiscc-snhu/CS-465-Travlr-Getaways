const { mongoose, connect } = require('./db');
const Trip = require('./travlr');
const trips = require('../../app_server/data/trips.json');
async function seed() {
  try {
    await connect();
    await Promise.all(trips.map(trip => new Trip(trip).validate()));
    await Trip.deleteMany({});
    const records = await Trip.insertMany(trips);
    console.log(`${records.length} trips inserted.`);
  } catch (err) {
    console.error(err);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
}
seed();
