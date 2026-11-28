# UCMS Frontend

The frontend of the University Course Management System (UCMS), built using Next.js, React, TypeScript, and Tailwind CSS.

## Technologies

- Next.js 16
- React 19
- TypeScript
- Tailwind CSS 4

## Features

- Interactive administrative dashboard
- Student management
- Department management
- Instructor management
- Course management
- Enrollment management
- Grade management
- Search and CRUD operations
- Responsive navigation and layouts

## Getting Started

### 1. Install Dependencies

```bash
npm install
```

### 2. Configure Environment Variables

Create a `.env.local` file in the frontend directory:

```env
NEXT_PUBLIC_API_URL=http://localhost:5000/api
```

Update the API URL according to your backend configuration.

### 3. Run Development Server

```bash
npm run dev
```

Open http://localhost:3000 in your browser.

## Available Scripts

| Command         | Description              |
| --------------- | ------------------------ |
| `npm run dev`   | Start development server |
| `npm run build` | Create production build  |
| `npm run start` | Start production server  |
| `npm run lint`  | Run ESLint               |

## Project Structure

```text
frontend/
├── app/
│   ├── courses/
│   ├── departments/
│   ├── enrollments/
│   ├── grades/
│   ├── instructors/
│   ├── students/
│   ├── globals.css
│   ├── layout.tsx
│   └── page.tsx
├── components/
│   ├── DashboardLayout.tsx
│   ├── Navbar.tsx
│   └── Sidebar.tsx
├── public/
├── .gitignore
├── package.json
└── README.md
```

## Backend Integration

The frontend communicates with the UCMS REST API developed using Node.js and Express.js.

Ensure the backend server is running and the API URL is correctly configured before using the application.
