# Travlr Getaways — Full Stack Project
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

## CS 465 Module Eight Journal

### Architecture

Throughout this project, I used Express, HTML, JavaScript, Handlebars, and Angular to develop a full stack application. Express and Handlebars were used to render the customer-facing website, while Angular was used to create the administrator single-page application (SPA). Unlike the customer-facing website, the SPA allows administrators to interact with the application without refreshing the entire webpage.

MongoDB was used because it provides a flexible way to store data in documents and works well with JavaScript and JSON. Mongoose was also used to define schemas and communicate with the database.

### Functionality

JavaScript is a programming language, whereas JSON is a format used to store and exchange data. JSON connects the frontend and backend by allowing trip information to be exchanged through the Express API.

Throughout the project, I refactored static HTML into dynamic Handlebars templates, separated the API from the customer-facing website, and created reusable Angular components. Reusable components reduce repeated code and make the application easier to maintain and update.

### Testing

The API uses GET to retrieve data, POST to create data, PUT to update data, and DELETE to remove data. I tested the application using Postman and the browser to verify that requests were working properly.

After implementing security, authentication tokens were required to perform administrative operations. I tested the login functionality and verified that the options to add, edit, and delete trips became available after signing in.

### Reflection

This course helped me better understand how the different parts of a full stack application communicate with one another. I gained experience with MongoDB, Express, Angular, Node.js, RESTful APIs, and authentication.

Overall, this project helped me develop my problem-solving and debugging skills while gaining experience building an application from the frontend to the backend. These skills will help me become a more marketable candidate in the software development field.
