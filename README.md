![UCMS Logo](frontend/public/ucms-logo.png)

# University Course Management System (UCMS)

**A Full-Stack Web Application for University Academic Management**

UCMS is a web-based University Course Management System designed to simplify and organize academic operations. It provides an interactive administrative dashboard and dedicated modules for managing students, departments, instructors, courses, enrollments, and grades.

Built with Next.js, React, Node.js, Express.js, and PostgreSQL, the system demonstrates practical full-stack development, RESTful API integration, relational database design, and responsive user interface engineering.

---

## Technology Stack

### Frontend
![Next.js](https://img.shields.io/badge/Next.js-16-black?logo=nextdotjs)
![React](https://img.shields.io/badge/React-19-61DAFB?logo=react)
![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?logo=typescript)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4-06B6D4?logo=tailwindcss)

### Backend
![Node.js](https://img.shields.io/badge/Node.js-339933?logo=nodedotjs&logoColor=white)
![Express.js](https://img.shields.io/badge/Express.js-5-black?logo=express)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-Database-4169E1?logo=postgresql)

### Database & Tools
![Neon](https://img.shields.io/badge/Neon-Cloud_Database-00E599?logo=neon)
![Swagger](https://img.shields.io/badge/Swagger-API_Documentation-85EA2D?logo=swagger)

- **Database:** PostgreSQL
- **Database Hosting:** Neon Cloud
- **Database Management:** pgAdmin 4
- **API Documentation:** Swagger

---

## Key Features

- Interactive administrative dashboard with live database statistics.
- Complete CRUD operations across six academic management modules.
- Student search and filtering functionality.
- Department and instructor management.
- Course management with credit hours, fees, and instructor assignments.
- Student enrollment and registration management.
- Grade and academic result management.
- Form validation and error handling.
- Confirmation dialogs for destructive actions.
- Responsive layouts for desktop, tablet, and mobile devices.
- RESTful API integration between frontend and backend.

## Application Modules

| Module | Description |
|---|---|
| Dashboard | Academic statistics, recent enrollments, and department overview. |
| Students | Manage student records and department associations. |
| Departments | Manage university departments. |
| Instructors | Manage instructor information and departments. |
| Courses | Manage courses, credit hours, fees, and assigned instructors. |
| Enrollments | Manage student course registrations. |
| Grades | Manage marks, letter grades, and academic results. |

---

## Application Screenshots

### Dashboard
![UCMS Dashboard](screenshots/dashboard.png)

### Student Management
![Student Management](screenshots/students.png)

### Department Management
![Department Management](screenshots/departments.png)

### Instructor Management
![Instructor Management](screenshots/instructors.png)

### Course Management
![Course Management](screenshots/courses.png)

### Enrollment Management
![Enrollment Management](screenshots/enrollments.png)

### Grade Management
![Grade Management](screenshots/grades.png)

## Database Documentation

### Entity Relationship Diagram
![ER Diagram](screenshots/er_diagram.jpg)

### Database Tables
![Database Tables](screenshots/database_tables.png)

### SQL Query Results
![Query Results](screenshots/query_results.png)

### Final Reports
![Final Reports](screenshots/final_reports.png)

---

## Database Design

The PostgreSQL database consists of six main relational tables:

1. **Departments** – Stores university department information.
2. **Students** – Maintains student records and department associations.
3. **Instructors** – Stores instructor information and department associations.
4. **Courses** – Manages course details, fees, credit hours, and assigned instructors.
5. **Enrollments** – Records student course registrations and academic semesters.
6. **Grades** – Stores student marks, letter grades, and results.

### Database Statistics

| Database Component | Count |
|---|---:|
| Tables | 6 |
| Primary Keys | 6 |
| Foreign Keys | 7 |
| Unique Constraints | 6 |
| Check Constraints | 12 |
| Custom Indexes | 9 |
| Views | 3 |

### Initial Dataset

| Entity | Records |
|---|---:|
| Departments | 5 |
| Students | 15 |
| Instructors | 10 |
| Courses | 20 |
| Enrollments | 30 |
| Grades | 30 |

**Database Name:** `universitydb`

---

## Backend REST API

The backend is developed using Node.js and Express.js and provides RESTful APIs for all six management modules.

Supported operations include:

| Method | Operation |
|---|---|
| GET | Retrieve all records |
| GET by ID | Retrieve a specific record |
| Search | Search existing records |
| POST | Create new records |
| PUT | Update existing records |
| DELETE | Remove records |

The Student module also supports filtering.

Additional backend capabilities include:

- PostgreSQL integration using `pg`.
- Request validation and error handling.
- Swagger-based API documentation.
- Environment-based configuration.

---

## SQL Concepts Practiced

- Relational database design.
- Primary and foreign keys.
- NOT NULL, UNIQUE, and CHECK constraints.
- INNER JOIN and LEFT JOIN.
- GROUP BY and HAVING.
- Aggregate functions.
- Subqueries and Common Table Expressions (CTEs).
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

---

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
│
├── frontend/
│   ├── app/
│   ├── components/
│   ├── public/
│   │   └── ucms-logo.png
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

---

## Installation and Setup

### Prerequisites

Make sure the following tools are installed:

- Node.js and npm.
- PostgreSQL database or a Neon Cloud PostgreSQL instance.
- Git.

### 1. Clone the Repository

```bash
git clone https://github.com/Adeel-Prince/University-Course-Management-System.git

cd University-Course-Management-System
```

### 2. Configure the Database

- Create a PostgreSQL database named `universitydb`, or configure your existing Neon Cloud database.
- Execute the SQL scripts available in the `database/` directory.
- Ensure the database schema and initial records are available before starting the application.

### 3. Configure the Backend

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

### 4. Configure the Frontend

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

Open the application:

```text
http://localhost:3000
```

---

## Available Scripts

### Backend

| Command | Description |
|---|---|
| `npm run dev` | Start backend using Nodemon. |
| `npm start` | Start backend using Node.js. |

### Frontend

| Command | Description |
|---|---|
| `npm run dev` | Start Next.js development server. |
| `npm run build` | Generate optimized production build. |
| `npm run start` | Start production server. |
| `npm run lint` | Run ESLint checks. |

---

## Project Status

**Full-Stack Development Completed**

- PostgreSQL database implementation completed.
- Backend REST API development completed.
- Frontend dashboard and management modules completed.
- CRUD operations and search functionality implemented.
- ESLint checks passed without errors or warnings.
- Next.js production build completed successfully.
- Desktop and mobile responsive layouts verified.

---

## Project Purpose

This project was developed to strengthen practical skills in database management, backend development, frontend engineering, RESTful API integration, and full-stack application development.

---

## Author

**Adeel Ahmad**

*Software Engineer | Full-Stack Developer*

**Project:** University Course Management System (UCMS)  
**Database:** PostgreSQL  
**Backend:** Node.js and Express.js  
**Frontend:** Next.js, React, TypeScript, and Tailwind CSS  
**Database Hosting:** Neon Cloud