# Student Management System

**Programme:** B.Tech, Computer Science & Engineering  
**Subject:** Full Stack Development Workshop  
**Type:** Individual practical assignment

A full-stack student directory built with React, Node.js, and Express. It supports student create, read, update, delete, and search operations. Data is stored only in a server-side JavaScript array; no database is used.

## Run the Project

**Requirements:** Node.js 20.19+ or 22.12+, and npm.

From this `PROJECT` folder:

```bash
npm install
npm run dev
```

Open the Vite URL printed in the terminal, usually `http://localhost:5173`. The API runs on port 3000 and Vite proxies `/api` requests to it. Run only one service with `npm run dev:api` or `npm run dev:web`.

## Features

- Add students with ID, name, email, branch, semester, and mobile number.
- List all students and show an empty-state message when there are none.
- Edit and delete records; deletion asks for confirmation.
- Search by student ID or case-insensitive name.
- Validate required fields, unique positive IDs, email format, supported branches, semester 1-8, and 10-digit mobile numbers in the browser and API.
- Show success and error messages without reloading the page.
- Keep records in memory; restarting the API clears them.

## Project Layout

```text
PROJECT/
|-- backend/
|   |-- routes/
|   |   `-- studentRoutes.js   # REST endpoints and in-memory data
|   `-- server.js              # Express app on port 3000
|-- frontend/
|   |-- src/
|   |   |-- components/        # StudentForm, StudentList, SearchStudent
|   |   |-- App.jsx            # React state and API integration
|   |   `-- student-management.css
|   `-- vite.config.js         # /api proxy to Express
|-- .gitignore
|-- package.json               # workspace scripts
`-- README.md
```

## REST API

| Method   | Endpoint            | Purpose          |
| -------- | ------------------- | ---------------- |
| `GET`    | `/api/students`     | List students    |
| `GET`    | `/api/students/:id` | Get one student  |
| `POST`   | `/api/students`     | Add a student    |
| `PUT`    | `/api/students/:id` | Update a student |
| `DELETE` | `/api/students/:id` | Delete a student |

Example request body:

```json
{
  "id": 101,
  "name": "Rahul Sharma",
  "email": "rahul@gmail.com",
  "branch": "CSE",
  "semester": 3,
  "mobile": "9876543210"
}
```

## Checks

```bash
npm run build
npm run lint
```

## GitHub Submission

This assignment is contained in the `PROJECT` folder. From the repository root, stage only this folder to leave the existing workshop labs unchanged:

```bash
git add PROJECT
```

Do not include `node_modules` or build output; `.gitignore` excludes them. Keep `package-lock.json` so installs are reproducible.
