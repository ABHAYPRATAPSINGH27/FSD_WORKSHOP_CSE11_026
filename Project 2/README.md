# HRMS - Human Resource Management System

A student MERN project for managing employees, departments, attendance, leave requests, and payroll.

## Project structure

```text
Project 2/
├── backend/
│   └── server.js          # Express API, MongoDB schemas, and demo data
├── frontend/
│   ├── src/
│   │   ├── App.jsx        # Main React app and screens
│   │   ├── main.jsx       # React entry point
│   │   └── styles.css     # App styles
│   ├── index.html
│   ├── package.json
│   └── vite.config.js
├── .env.example           # Safe environment-variable template
├── .gitignore
├── package.json           # Backend commands and dependencies
└── README.md
```

## Run locally

1. Install backend dependencies from this folder:

   ```sh
   npm install
   ```

2. Install frontend dependencies:

   ```sh
   npm --prefix frontend install
   ```

3. Copy `.env.example` to `.env` and set your values. For MongoDB Atlas, use the Atlas connection string for `MONGO_URI`. Do not commit `.env`.

4. Start the API:

   ```sh
   npm start
   ```

5. In a second terminal, start the React app:

   ```sh
   npm run frontend
   ```

The API runs at `http://localhost:3000`; Vite serves the frontend at `http://localhost:5173` and proxies `/api` requests to the API.

If MongoDB is not configured or cannot be reached, the API reports demo mode and uses in-memory sample data. The demo login is `admin@hrms.com` / `admin123`.

## Build frontend

```sh
npm run build
```

The generated frontend files are saved in `frontend/dist/` and are excluded from Git.
