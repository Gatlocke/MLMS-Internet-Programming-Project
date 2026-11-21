# Study Group Finder — MLMS

Study Group Finder helps students find classmates studying the same subjects
and organize study groups for exams.

## Current Project Status

The current application is a React frontend prototype. It demonstrates
profile creation, profile searching, study-request feedback, and temporary
study-group listings.

It is not yet connected to an Express API or PostgreSQL database.
Profiles, requests, and groups created through the interface are not
permanently saved or shared between users.

## Run Locally

Install Node.js 22.12 or newer.

Open the repository folder in VS Code, then select Terminal → New Terminal.

Run:

```sh
cd Assignment7
npm ci
npm run dev
```

Open the local address printed in the terminal. Keep the terminal running
while using the app. Press Control+C to stop the development server.

## Pages and Routes

| Path | Page | Purpose |
|------|------|---------|
| `/` | Home | Landing page |
| `/profile` | Profile | Create a profile with a name and class codes |
| `/search` | Search | Search profiles, mark study requests, and create group listings |
| `/about` | About | Project information |

Navigation uses React Router without full-page reloads.

## Current Features

### Profile Creation
- Controlled inputs capture a student's name and comma-separated class codes.
- Submitted class codes are split into an array and trimmed.
- Saved profiles are passed to Search through shared React state.
- A full browser refresh clears profiles created through the form.

### Profile Search
- Sample profiles load from `Assignment7/public/data/profiles.json`.
- Profiles can be filtered by class code using case-insensitive matching.
- The page displays loading text while fetching sample profiles.
- A failed fetch displays an error message.

### Study Requests
- Clicking “Request to Study” changes the button to “Requested” and disables it.
- This is local interface feedback only.
- No request is sent to another student or stored on a server.

### Study-Group Listings
- A form creates a group listing with a name and one class code.
- Created groups appear on the Search page.
- Groups and request selections reset when the Search page is left.
- Joining groups and managing membership are not implemented.

## Project Structure

```text
Assignment7/
├── public/
│   └── data/
│       └── profiles.json
├── src/
│   ├── components/
│   │   └── Header.jsx
│   ├── pages/
│   │   ├── Home.jsx
│   │   ├── Profile.jsx
│   │   ├── Search.jsx
│   │   └── About.jsx
│   ├── App.jsx
│   └── main.jsx
├── tests/
│   └── profiles.test.js
├── package.json
└── vite.config.js
```

## Automated Sample-Profile Tests

From the `Assignment7` folder, run:

```sh
node --test tests/profiles.test.js
```

The tests use Node.js's built-in test runner and check that:

- The sample dataset is a nonempty array.
- Profile IDs are positive integers and unique.
- Profile names are nonempty strings.
- Each profile has a nonempty classes array.
- Class codes are nonempty strings.

Recorded local result: 5 tests passed and 0 failed.

These tests validate sample data only. They do not test the React interface,
API endpoints, authentication, or database.

## Remaining Work

The proposal and checkpoint identify the following unfinished areas:

- Build the Node.js and Express backend.
- Connect the frontend to database-backed API endpoints.
- Create the PostgreSQL schema and persistent storage.
- Implement actual study requests and group membership.
- Add authentication and protect user-specific operations.
- Add server-side validation and frontend handling for API errors.
- Complete integration testing and deployment.

TypeScript was included in the proposed backend stack but is not currently
implemented.

Instant messaging remains a future stretch goal.
