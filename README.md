# Study Group Finder - MLMS

## Project Overview

Study Group Finder is a full-stack web application designed to help students find classmates studying the same subjects, organize study groups, and communicate their interest in studying together through study requests.

The application uses React and React Router for the frontend, a TypeScript/Express REST API for the backend, and PostgreSQL for persistent data storage.

## Current Status

The application supports user registration, authentication, student profiles, study group creation, and persistent study requests.

Student profiles, user accounts, study groups, sessions, and study requests are stored in PostgreSQL. Saved information remains available after browser refreshes and API restarts.

The application is configured for local development and is not intended for public production deployment without additional configuration and security hardening.

## Application Features

### User Authentication

- Register a new user account.
- Log in using a username and password.
- Maintain authentication across browser refreshes.
- Log out and invalidate the current session.
- Securely hash passwords before database storage.
- Protect restricted API endpoints using custom authentication middleware.
- Return HTTP 401 responses for unauthenticated requests to protected endpoints.

### Student Profiles

- Create and save a student profile.
- Associate profiles with registered user accounts.
- Prevent duplicate profiles for the same account.
- Display student names and enrolled classes.
- Search and filter students by class code.

### Study Groups

- Create persistent study groups.
- Associate study groups with class codes.
- Retrieve study groups from PostgreSQL.
- Search groups by name or class code.
- Restrict group creation to authenticated users.

### Study Requests

- Send study requests to other registered students.
- View sent and received requests.
- Accept or decline pending requests.
- Track pending, accepted, and declined statuses.
- Prevent duplicate requests and requests to oneself.
- Restrict request status changes to the intended recipient.
- Preserve study requests and their statuses in PostgreSQL.

## Technology Stack

| Technology | Purpose |
|---|---|
| React | Frontend user interface |
| React Router | Client-side navigation |
| Vite | Frontend development and build tooling |
| JavaScript | Frontend application logic |
| TypeScript | Backend application logic |
| Node.js | Backend runtime environment |
| Express | REST API framework |
| PostgreSQL | Persistent relational database |
| node-postgres (pg) | PostgreSQL database connectivity |
| Node.js Crypto | Password hashing and session token security |
| Oxlint | Frontend code linting |
| Git and GitHub | Version control and team collaboration |

## Project Structure

```text
MLMS-Internet-Programming-Project/
├── README.md
└── Assignment7/
    ├── public/
    ├── src/
    │   ├── api/
    │   │   ├── auth.js
    │   │   ├── groups.js
    │   │   ├── profiles.js
    │   │   └── requests.js
    │   ├── components/
    │   │   └── Header.jsx
    │   ├── pages/
    │   │   ├── About.jsx
    │   │   ├── Home.jsx
    │   │   ├── Login.jsx
    │   │   ├── Profile.jsx
    │   │   ├── Register.jsx
    │   │   └── Search.jsx
    │   ├── App.jsx
    │   └── main.jsx
    ├── tests/
    ├── package.json
    ├── vite.config.js
    └── server/
        ├── db/
        │   └── schema.sql
        ├── src/
        │   ├── app.ts
        │   ├── auth.ts
        │   ├── authMiddleware.ts
        │   ├── db.ts
        │   ├── groups.ts
        │   ├── profiles.ts
        │   ├── requests.ts
        │   ├── security.ts
        │   ├── server.ts
        │   ├── setup.ts
        │   └── validation.ts
        ├── .env.example
        ├── package.json
        └── tsconfig.json
```

## Requirements

- Node.js 22.12 or newer
- npm
- PostgreSQL running locally on port 5432
- A PostgreSQL database named study_group_finder
- Git

## Installation

Clone the project repository:

```sh
git clone https://github.com/Gatlocke/MLMS-Internet-Programming-Project.git
cd MLMS-Internet-Programming-Project
```

Access to the repository may require GitHub authorization.

If testing the authentication and study request implementation before it has been merged into the main branch, switch to the feature branch:

```sh
git switch feature/study-groups
```

## Database Setup

Create the database once using a PostgreSQL role with permission to create databases:

```sh
createdb -h localhost -p 5432 study_group_finder
```

### Windows

The database can also be created using pgAdmin or the PostgreSQL SQL Shell:

```sql
CREATE DATABASE study_group_finder;
```

If the PostgreSQL command-line tools are not available in the system PATH, use pgAdmin or locate the PostgreSQL installation directory.

### macOS

On a Mac using Postgres.app, if createdb is not found, first run:

```sh
export PATH="/Applications/Postgres.app/Contents/Versions/latest/bin:$PATH"
```

If the database already exists, reuse it. Do not delete existing databases or records.

## Backend Configuration

From the repository root:

```sh
cd Assignment7/server
npm ci
```

Create a local environment configuration file using the provided example.

Windows PowerShell:

```powershell
Copy-Item .env.example .env
```

macOS or Linux:

```sh
cp .env.example .env
```

Only copy the example during initial setup. Do not overwrite an existing .env file.

Configure the following environment variables as appropriate for your local PostgreSQL installation:

```env
PORT=3001
PGHOST=localhost
PGPORT=5432
PGDATABASE=study_group_finder
PGUSER=your_database_username
PGPASSWORD=your_database_password
```

The default database role is the operating-system username unless PGUSER is configured separately. Some PostgreSQL installations may not require an explicit password.

Never commit or upload the .env file. The .env.example file should contain only example settings and placeholders.

If npm specifically reports an unapproved esbuild installation script, review it with npm install-scripts ls. The backend uses esbuild through tsx. Do not approve unrelated scripts or disable script protections globally.

## Initialize the Database

From Assignment7/server:

```sh
npm run db:setup
```

The setup command initializes the required database tables, indexes, and constraints while preserving existing records.

The database contains the following tables:

| Table | Purpose |
|---|---|
| users | Registered accounts and password hashes |
| sessions | Authentication sessions and expiration times |
| profiles | Student names, classes, and account ownership |
| study_groups | Study group names and class codes |
| study_requests | Requests between registered users and student profiles |

## Start the Backend

For development:

```sh
npm run dev
```

Alternatively, compile and run the backend:

```sh
npm run build
npm start
```

The backend listens at:

http://127.0.0.1:3001

Keep this terminal running.

The API health endpoint is available at:

http://127.0.0.1:3001/api/health

## Start the Frontend

Open a separate terminal at the repository root:

```sh
cd Assignment7
npm ci
npm run dev
```

Open the local address printed by Vite, typically:

http://localhost:5173

Keep both the frontend and backend servers running.

Vite forwards /api requests to the Express backend on port 3001 during development.

Production API routing and deployment are not configured.

## Application Pages

| Route | Purpose | Authentication Required |
|---|---|---|
| / | Application home page | No |
| /profile | Create and save a student profile | Yes |
| /search | Search students and study groups | No |
| /about | Project and team information | No |
| /login | Log in to an existing account | No |
| /register | Register a new account | No |

The Search page displays additional functionality for authenticated users, including group creation, study requests, and request management.

## REST API Documentation

### Health Endpoint

| Method | Endpoint | Authentication | Purpose |
|---|---|---|---|
| GET | /api/health | No | Check database availability |

### Authentication Endpoints

| Method | Endpoint | Authentication | Purpose |
|---|---|---|---|
| POST | /api/auth/register | No | Register a new account |
| POST | /api/auth/login | No | Authenticate an existing user |
| GET | /api/auth/me | Yes | Retrieve the authenticated user |
| POST | /api/auth/logout | No | Invalidate the current session and clear the authentication cookie |

Registration and login accept JSON credentials:

```json
{
  "username": "example_student",
  "password": "example_password"
}
```

Successful registration or login establishes a session using an HTTP-only cookie.

### Student Profile Endpoints

| Method | Endpoint | Authentication | Purpose |
|---|---|---|---|
| GET | /api/profiles | No | List student profiles |
| GET | /api/profiles/:id | No | Retrieve a specific profile |
| POST | /api/profiles | Yes | Create a student profile |

Example profile creation request:

```json
{
  "name": "Example Student",
  "classes": ["COSC-3353", "BAIS-3320"]
}
```

PostgreSQL generates the profile ID. The backend associates the profile with the authenticated user.

### Study Group Endpoints

| Method | Endpoint | Authentication | Purpose |
|---|---|---|---|
| GET | /api/groups | No | List study groups |
| GET | /api/groups/:id | No | Retrieve a specific study group |
| POST | /api/groups | Yes | Create a study group |

Example study group creation request:

```json
{
  "name": "Computer Science Study Group",
  "class_code": "COSC-3353"
}
```

### Study Request Endpoints

| Method | Endpoint | Authentication | Purpose |
|---|---|---|---|
| GET | /api/requests/sent | Yes | Retrieve outgoing study requests |
| GET | /api/requests/received | Yes | Retrieve incoming study requests |
| POST | /api/requests | Yes | Send a study request |
| PATCH | /api/requests/:id | Yes | Accept or decline a received request |

Example study request:

```json
{
  "recipient_profile_id": 1
}
```

The recipient profile ID must correspond to an existing profile associated with another registered user.

Example request status update:

```json
{
  "status": "accepted"
}
```

Supported request statuses:

- pending
- accepted
- declined

New requests default to pending. Only the intended recipient can accept or decline a pending request.

Accepted and declined requests cannot currently be reopened.

## HTTP Status Codes

| Status Code | Meaning |
|---|---|
| 200 OK | Successful retrieval, login, logout, or update |
| 201 Created | Account, profile, group, or request successfully created |
| 400 Bad Request | Invalid input or request data |
| 401 Unauthorized | Missing or invalid authentication |
| 404 Not Found | Requested resource is missing or unavailable to the current user |
| 409 Conflict | Duplicate account, profile, request, or incompatible recipient |
| 413 Payload Too Large | Request body exceeds the configured size limit |
| 415 Unsupported Media Type | Unsupported request content type or encoding |
| 500 Internal Server Error | Unexpected backend failure |
| 503 Service Unavailable | Database health check failed |

## Authentication and Security

The application implements custom authentication middleware to protect restricted API endpoints.

Passwords are hashed using the Node.js Crypto module and the scrypt algorithm with randomly generated salts. Plaintext passwords are not stored in PostgreSQL.

Authentication sessions use randomly generated tokens. Session token hashes and expiration times are stored in PostgreSQL.

Session cookies use HTTP-only and SameSite protections. Secure cookies are enabled when the backend is configured for production mode.

Additional security measures include:

- Parameterized SQL queries.
- Server-side input validation.
- Database foreign keys and unique constraints.
- Profile ownership verification.
- Recipient-only study request authorization.
- Authentication checks on protected API endpoints.
- Request body size limits.
- Environment variables for database credentials.
- Session expiration and logout invalidation.

The application remains a local development project and requires additional security review before public deployment.

## Testing

### Frontend Checks

From Assignment7:

```sh
npm run build
npm run lint
node --test tests/profiles.test.js
```

### Backend Compilation

From Assignment7/server:

```sh
npm run build
```

### Manual Integration Testing

The following functionality has been tested during local development:

- Frontend production compilation.
- Backend TypeScript compilation.
- Database initialization.
- Student profile creation and retrieval.
- Study group creation and retrieval.
- Data persistence across browser refreshes.
- User registration and login.
- Rejection of incorrect login credentials.
- Session retrieval and logout.
- HTTP 401 responses for unauthorized requests.
- Duplicate profile prevention.
- Persistent study request creation.
- Sent and received request retrieval.
- Duplicate study request prevention.
- Backend acceptance and rejection of study requests.
- Prevention of unauthorized request status changes.

The existing automated sample-profile tests check public/data/profiles.json only. That fixture is retained for testing but is no longer the Search page's data source.

The existing automated tests do not provide comprehensive API, database, authentication, or browser integration coverage. These features have primarily been tested manually.

## Known Limitations and Future Improvements

- Student profile editing and deletion are not implemented.
- Study group membership and joining workflows are not implemented.
- Study groups do not currently have account-based ownership management.
- Older profiles created before authentication may not be associated with registered accounts and cannot receive study requests.
- Accepted and declined requests cannot be reopened.
- Request status changes become visible when the sender refreshes or reopens the Search page.
- Real-time notifications are not implemented.
- Instant messaging remains a future stretch goal.
- Additional automated integration and security testing is needed.
- Public deployment and production infrastructure are not configured.

## Version Control

Git and GitHub are used for source control and team collaboration.

Repository:

https://github.com/Gatlocke/MLMS-Internet-Programming-Project

Authentication, PostgreSQL-backed study requests, and related frontend functionality were developed on the feature/study-groups branch.