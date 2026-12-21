# Travlr Getaways — Module Seven

The public Express/Handlebars site and Angular administrator SPA use the same MongoDB database.

## Start the application (Windows PowerShell)

1. Make sure MongoDB is running.
2. From the travlr folder, run `npm.cmd install` and `npm.cmd start`.
3. In a separate terminal, run `cd app_admin`, `npm.cmd install`, and `npm.cmd start`.
4. Open http://localhost:4200 for the admin SPA, or http://localhost:3000/travel for the public website.

Existing MongoDB records are retained. Run `npm.cmd run seed` from the travlr folder **only if you need to initialize/reset the trip collection**; the script replaces existing trips. Do not run it if you want to keep previously added trips.

## Authentication

Click Log In, then Create a local test account. Enter a test name, email, and a password with at least 12 characters. Registering signs you in. Log out and sign in again with the same email and password to test the login endpoint. Only use local mock credentials.

The server generates a private JWT secret in a local .env file at first startup if no JWT_SECRET is configured. Do not share or commit that file. No secret or real account credentials are included in the source archive.

- User model: app_api/models/user.js (salted PBKDF2 password hashes; no plaintext password).
- Passport local strategy: app_api/config/passport.js.
- Registration/login controllers: app_api/controllers/authentication.js.
- JWT verification: app_api/middleware/authenticateJWT.js.
- Angular authentication service, login form, route guards, and HTTP interceptor: app_admin/src/app.

| Method | Endpoint | Authentication |
| --- | --- | --- |
| POST | /api/register | Local test registration |
| POST | /api/login | Email and password |
| GET | /api/trips | Public |
| GET | /api/trips/:tripCode | Public |
| POST | /api/trips | Valid Bearer JWT |
| PUT | /api/trips/:tripCode | Valid Bearer JWT |
| DELETE | /api/trips/:tripCode | Valid Bearer JWT |

Tokens expire after one hour. Log out removes the browser token. The SPA hides administrative controls when signed out; Express separately verifies tokens on write requests.

## Testing

- Run `npm.cmd test` in the project root for automated HTTP/authentication tests. These use in-memory model substitutes and do not modify MongoDB.
- In app_admin, `npm.cmd run build` checks Angular compilation.
- With both servers running, open the SPA, verify the trip cards are visible when signed out and Add/Edit/Delete are hidden. Register/sign in and verify the controls appear. Add, edit, and remove a temporary trip; verify changes on the public Travel page. Log out and verify the controls disappear.
- Import Travlr.postman_collection.json in Postman and run its requests in order. It registers a unique local mock account, checks failed authentication, checks unauthenticated and authenticated write methods, and deletes its temporary trip. The local mock account remains in the users collection.
- Verify the users and trips collections in MongoDB Compass as needed.

## Development scope

This is the course's single-layer authentication demonstration, not a production-ready authorization system. Registration is enabled for the local development server, which binds to loopback; in production mode public registration is disabled. Every registered test user has the same administrative privileges, as allowed by the guide. Browser local storage is used for the token as described in the course; it is vulnerable to script injection if the application is compromised. A real deployment requires distinct roles and provisioning, HTTPS, additional abuse controls, and dependency/security review.
