# MLMS-Internet-Programming-Project

A React/Vite starter for our shared capstone repository with three pages, shared navigation, and an API connection test.

## Run on Mac or Windows
1. Install Node.js 22.12 or newer from https://nodejs.org.
2. Download and extract this repository’s ZIP.
3. Open the extracted repository folder in:
   - **Mac:** Terminal
   - **Windows:** PowerShell or Command Prompt
4. Run these commands one at a time:
```sh
cd Assignment7
npm ci
npm run dev
```
Open the address shown in the terminal. Keep the terminal running.
Press **Control+C** to stop.

## Structure
```text
Assignment7/
├── src/
│   ├── components/
│   │   └── Header.jsx
│   ├── pages/
│   │   ├── Home.jsx
│   │   ├── Dashboard.jsx
│   │   └── About.jsx
│   ├── App.jsx
│   └── main.jsx
├── package.json
└── vite.config.js
```

## Routes
| Path | Page |
|------|------|
| `/` | Home |
| `/dashboard` | Workspace Dashboard |
| `/about` | Team Bios |

Navigation uses React Router without full-page reloads.
Reusable components are in `src/components`; pages are in `src/pages`.

## API
Dashboard uses `useEffect` to fetch posts from
https://jsonplaceholder.typicode.com/posts.
It logs the returned array in the browser console and displays the first
five titles. Internet access is required.

