# Study Group Finder — MLMS

## Study Group Finder: Project Overview

The idea
- Study Group Finder helps students find classmates studying the same subjects
and organize study groups for exams.

How it works

Flow A: Create a profile
- On the Profile page, a student inputs their name and classes.
- The database contains the profile.

Flow B: Search and connect
- A student browses other profiles on the Search page.
- They have the option to search by class code or name.
- Another student could be sent a study request from another student.
- Students can set up a study group and post it on the page.

Pages
- Home: an overview of the app with links to get started.
- Profile: the profile setup form.
- Search: study groups, requests, search, and profiles.
- About: bios of the team.

## User Roles

Role, Who they are, What they can do              
- Visitor                  - Someone who isn't logged in	              - View the Home and About pages
- Student                  - A logged-in member                         - Create and edit their own profile, search profiles, send study requests, accept or decline requests sent to them, create study groups
- Group Owner              - A student who created a group              - Everything a student can do, plus approve or remove members and edit or delete their own group
- Admin                    - A teammate or instructor                   - Remove inappropriate profiles or groups

## Workflows

1. Open the App (Flow A)
- A visitor registers and logs in.
- They add their name and classes to a profile.
- They are a student now.

2. Search for a study partner (Flow B)
- The student opens Search and uses class code or name filters.
- Another student receives a study request from them.
- It is displayed to the other student under "My Requests."
- The sender is notified of the student's decision to accept or reject.

3. Form and manage a study group
- A group is formed by a student and given a name and class code.
- They gain ownership of the group.
- Other students ask to join.
- Every request is approved or rejected by the owner.
- Members are listed on the group page.

## Current Status

The application uses React and React Router for the frontend, with a
TypeScript/Express API and PostgreSQL storage for student profiles.

Profiles created through the form are saved to PostgreSQL. Search retrieves
those profiles through the API. Saved profiles survive browser refreshes
and API restarts.

Study-request buttons and Study groups created on the Search page are saved to PostgreSQL and survive refreshes and API restarts.
Study groups and study requests are saved to PostgreSQL and survive refreshes and API restarts. Without authentication, the student sending or answering a request is chosen from an 'I am' dropdown on the Search page.

Authentication, persistent groups, and group membership are not implemented.
The backend is configured for local development only, not public deployment.

## Requirements

- Node.js 22.12 or newer and npm
- PostgreSQL running locally on port 5432
- A local database named study_group_finder

## Database Setup

Create the database once using a PostgreSQL role with permission to create databases:

```sh
createdb -h localhost -p 5432 study_group_finder
```

On a Mac using Postgres.app, if createdb is not found, first run:

```sh
export PATH="/Applications/Postgres.app/Contents/Versions/latest/bin:$PATH"
```

If the database already exists, reuse it; do not delete it.

## Start the Backend

From the repository root:

```sh
cd Assignment7/server
npm ci
cp .env.example .env
```

Copy the example only on first setup; do not overwrite an existing .env.
Review .env and adjust the connection settings for your local PostgreSQL
installation. The default database role is your operating-system username;
set PGUSER and PGPASSWORD locally if your installation requires them.
Never commit or upload .env.

Then run:

```sh
npm run db:setup
npm run build
npm start
```

If npm specifically reports an unapproved esbuild installation script,
review it with npm install-scripts ls. The backend uses esbuild through tsx.
Do not approve unrelated scripts or disable script protections globally.

The API listens at http://127.0.0.1:3001. Keep this terminal running.
Database setup creates the profiles table if needed and preserves existing rows.

## Start the Frontend

Open a separate terminal at the repository root:

```sh
cd Assignment7
npm ci
npm run dev
```

Open the Local address printed by Vite. Keep both servers running.
Vite forwards /api requests to the backend on port 3001 during development.
Production API routing and deployment are not configured.

## Pages

| Route | Purpose |
|-------|---------|
| / | Home |
| /profile | Create and save a student profile |
| /search | Search saved profiles by name or class code. |
| /about | Project information |

## Profile API

| Method | Endpoint | Purpose |
|--------|----------|---------|
| GET | /api/health | Check database/table availability |
| GET | /api/profiles | List saved profiles |
| GET | /api/profiles/:id | Retrieve one profile |
| POST | /api/profiles | Validate and create a profile |
| GET | /api/groups | List saved study groups |
| POST | /api/groups | Create a study group |
| GET | /api/requests?profileId=ID | List requests sent or received by a profile |
| POST | /api/requests | Send a study request |
| PATCH | /api/requests/:id | Accept or decline a request |

Profile creation accepts a JSON object containing name and classes.
Classes must be an array of class-code strings. PostgreSQL generates the ID.
The frontend shows saving, success, and error feedback.

Profile editing and deletion are not implemented.

## Testing

Frontend checks, from Assignment7:

```sh
npm run build
node --test tests/profiles.test.js
```

Backend compilation, from Assignment7/server:

```sh
npm run build
```

Verified locally:
- Backend and frontend compilation succeeded.
- Health, profile-list, and single-profile requests returned 200.
- Profile creation returned 201 with a database-generated ID.
- Blank-name creation returned 400.
- A missing profile returned 404.
- A saved profile remained available after an API restart.
- A browser-created profile appeared on Search before and after refresh.

The five automated sample-profile tests check public/data/profiles.json only.
That fixture is retained for testing but is no longer Search's data source.
These automated tests do not test the API, browser interface, or database;
the API and browser checks above were performed manually.

## Remaining Work

- Real membership/joining workflows
- Authentication, authorization, and ownership checks
- Automated API/database and browser integration tests
- Deployment configuration and production security hardening

Instant messaging remains a future stretch goal.

## AI Disclosure

### ChatGPT (OpenAI)

ChatGPT was used as a supplemental development tool throughout the Study Group Finder project. It assisted with backend development, PostgreSQL database design and integration, REST API implementation, authentication development, debugging, testing, Git version control, and technical documentation.

AI-generated suggestions and code were reviewed, adapted, implemented, and tested during development. ChatGPT also assisted with troubleshooting database connectivity, resolving programming errors, and understanding the interaction between the frontend, backend, and database.

Authentication and authorization functionality was developed and tested on a separate feature branch and is not currently integrated into the main application. AI assistance supplemented the development process and supported my understanding of the technologies used throughout the project.

## Live Application

[Launch Study Group Finder](https://mlms-internet-programming-project.onrender.com/)

The application is hosted on Render using a React frontend,
TypeScript/Express backend, and cloud PostgreSQL database.
This deployment is intended for academic demonstration purposes.