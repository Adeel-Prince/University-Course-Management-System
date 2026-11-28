# University Course Management System (UCMS)

A full-stack University Course Management System built to manage university academic operations, including students, departments, instructors, courses, enrollments, and grades.

## Project Overview

The **University Course Management System (UCMS)** is a web-based application designed to simplify and organize university academic management.

The system provides an interactive administrative dashboard and dedicated management modules for handling academic records. It uses a RESTful API architecture with a PostgreSQL relational database.

The project demonstrates practical implementation of full-stack web development, database design, REST API development, CRUD operations, data validation, and responsive user interfaces.

## Technologies Used

### Frontend

- Next.js 16
- React 19
- TypeScript
- Tailwind CSS 4

### Backend

- Node.js
- Express.js 5
- PostgreSQL
- node-postgres (`pg`)
- CORS
- dotenv
- Swagger (API documentation)

### Database

- PostgreSQL
- Neon Cloud
- pgAdmin 4

## Key Features

- Interactive administrative dashboard with live database statistics.
- Student management with CRUD operations and search.
- Department management.
- Instructor management.
- Course management.
- Student enrollment management.
- Grade and academic result management.
- Search functionality across management modules.
- Form validation and error handling.
- Relational database with primary and foreign key constraints.
- Responsive interface for desktop, tablet, and mobile devices.
- RESTful API integration between frontend and backend.

## System Modules

| Module      | Description                                                                |
| ----------- | -------------------------------------------------------------------------- |
| Dashboard   | Displays academic statistics, recent enrollments, and department overview. |
| Students    | Manage student records and department associations.                        |
| Departments | Manage university departments.                                             |
| Instructors | Manage instructor information and departments.                             |
| Courses     | Manage courses, credit hours, fees, and assigned instructors.              |
| Enrollments | Manage student course registrations.                                       |
| Grades      | Manage student marks, letter grades, and academic results.                 |

## Database Structure

The PostgreSQL database consists of six main relational tables:

1. **Departments** – Stores university department information.
2. **Students** – Maintains student records and department associations.
3. **Instructors** – Stores instructor information and department associations.
4. **Courses** – Manages course details, fees, credit hours, and assigned instructors.
5. **Enrollments** – Records student course registrations and academic semesters.
6. **Grades** – Stores student marks, letter grades, and results.

### Database Statistics

| Database Component | Count |
| ------------------ | ----: |
| Tables             |     6 |
| Primary Keys       |     6 |
| Foreign Keys       |     7 |
| Unique Constraints |     6 |
| Check Constraints  |    12 |
| Custom Indexes     |     9 |
| Views              |     3 |

### Initial Dataset

| Entity      | Records |
| ----------- | ------: |
| Departments |       5 |
| Students    |      15 |
| Instructors |      10 |
| Courses     |      20 |
| Enrollments |      30 |
| Grades      |      30 |

**Database Name:** `universitydb`

## Backend API

The backend is developed using Node.js and Express.js and provides RESTful APIs for all six management modules.

Each module supports relevant operations:

- GET – Retrieve records.
- GET by ID – Retrieve a specific record.
- Search – Search existing records.
- POST – Create new records.
- PUT – Update existing records.
- DELETE – Remove records.

The Student module also supports filtering.

The backend uses PostgreSQL through the `pg` package and includes request validation, error handling, and Swagger-based API documentation.

## SQL Concepts Practiced

- Relational database design.
- Primary and foreign keys.
- NOT NULL, UNIQUE, and CHECK constraints.
- INNER JOIN and LEFT JOIN.
- GROUP BY and HAVING.
- Aggregate functions.
- Subqueries.
- Common Table Expressions (CTEs).
- Window functions.
- Views and indexes.
- EXPLAIN ANALYZE.
- Transactions (COMMIT, ROLLBACK, SAVEPOINT).
- CRUD operations.
- Data integrity and validation.

## Project Reports

The project includes five SQL-based reports:

1. Student Enrollment Report.
2. Instructor Workload Report.
3. Course Performance Report.
4. Department Financial Overview.
5. Top 5 Students by Average Marks.

## Project Structure

```text
University-Course-Management-System/
│
├── backend/
│   ├── src/
│   │   ├── controllers/
│   │   ├── routes/
│   │   └── server.js
│   ├── .gitignore
│   └── package.json
│
├── database/
├── diagrams/
├── frontend/
│   ├── app/
│   ├── components/
│   ├── public/
│   ├── .gitignore
│   ├── package.json
│   └── README.md
│
├── queries/
├── reports/
├── screenshots/
├── .gitignore
└── README.md
```

## Installation and Setup

### Prerequisites

Make sure the following tools are installed:

- Node.js and npm.
- PostgreSQL database or a Neon Cloud PostgreSQL instance.
- Git.

### 1. Clone the Repository

```bash
git clone https://github.com/Adeel-Prince/University-Course-Management-System.git
```

```bash
cd University-Course-Management-System
```

### 2. Configure the Database

- Create a PostgreSQL database named `universitydb` or configure your existing Neon Cloud database.
- Execute the SQL scripts available in the `database/` directory.
- Ensure the database schema and initial records are available before starting the application.

### 3. Configure Backend

Navigate to the backend directory:

```bash
cd backend
```

Install dependencies:

```bash
npm install
```

Create a `.env` file using the environment variable names expected by the backend database configuration.

Configure your PostgreSQL connection and server settings. Never commit actual credentials or connection strings.

Start the backend development server:

```bash
npm run dev
```

The backend API is configured for local development at:

```text
http://localhost:5000
```

### 4. Configure Frontend

Open another terminal and navigate to the frontend directory:

```bash
cd frontend
```

Install dependencies:

```bash
npm install
```

Create a `.env.local` file:

```env
NEXT_PUBLIC_API_URL=http://localhost:5000/api
```

Start the frontend development server:

```bash
npm run dev
```

Open the application in your browser:

```text
http://localhost:3000
```

## Available Scripts

### Backend

| Command       | Description                  |
| ------------- | ---------------------------- |
| `npm run dev` | Start backend using Nodemon. |
| `npm start`   | Start backend using Node.js. |

### Frontend

| Command         | Description                          |
| --------------- | ------------------------------------ |
| `npm run dev`   | Start Next.js development server.    |
| `npm run build` | Generate optimized production build. |
| `npm run start` | Start production server.             |
| `npm run lint`  | Run ESLint checks.                   |

## Screenshots

Application screenshots are available in the `screenshots/` directory.

They demonstrate the dashboard and academic management modules.

## Project Status

**Full-Stack Development Completed**

- PostgreSQL database implementation completed.
- Backend REST API development completed.
- Frontend dashboard and management modules completed.
- CRUD operations and search functionality implemented.
- ESLint checks passed without errors or warnings.
- Next.js production build completed successfully.
- Desktop and mobile responsive layouts verified.

## Purpose

This project was developed to strengthen practical skills in database management, backend development, frontend engineering, RESTful API integration, and full-stack application development.

---

**Project:** University Course Management System (UCMS)
**Database:** PostgreSQL
**Backend:** Node.js and Express.js
**Frontend:** Next.js, React, TypeScript, and Tailwind CSS
**Database Hosting:** Neon Cloud

**Developed by:** Adeel Ahmad
