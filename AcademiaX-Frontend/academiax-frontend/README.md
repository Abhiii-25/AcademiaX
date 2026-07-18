# AcademiaX — Frontend

React frontend for the AcademiaX Smart Learning and Academic Management System.
Consumes the existing Spring Boot backend exactly as-is — no fake data, no
hardcoded values, no backend changes.

## Tech Stack

- React 19 + Vite
- React Router DOM v7
- Axios (with interceptors for JWT + 401 handling)
- Bootstrap 5 + Bootstrap Icons
- Context API + custom hooks
- react-toastify for notifications

## Getting Started

```bash
npm install
npm run dev
```

The app runs on `http://localhost:5173` by default (Vite's default port).

## Configuration

Backend URL is set in `.env`:

```
VITE_API_BASE_URL=http://localhost:8080
```

Update this if your Spring Boot backend runs on a different host/port.
**Make sure the backend is running first** — this app has no fallback data
and every page fetches live from the API.

## Build

```bash
npm run build
```

Output goes to `dist/`. This project has been verified to build cleanly
with `vite build` and pass `oxlint` with zero errors.

## Login

Use the default admin account seeded by the backend on first startup:

- **Email:** `admin@academiax.com`
- **Password:** `Admin@123`

Log in as Admin to create Faculty and Student accounts, assign courses, and
enroll students — then log in as those accounts to see the Faculty/Student
views.

## Project Structure

```
src
├── api               → axios instance + one service file per backend module
├── context           → AuthContext (JWT, current user, login/logout)
├── hooks             → useAuth, useFetch, useDebounce, usePagination
├── routes            → ProtectedRoute (role-based route guarding)
├── layouts           → AdminLayout, FacultyLayout, StudentLayout (sidebar + navbar)
├── components/common → Modal, ConfirmDialog, Badge, Spinner, Pagination, etc.
├── pages
│   ├── auth          → LoginPage
│   ├── admin          → Dashboard, Students, Faculty, Departments, Courses,
│   │                   Attendance Reports, Timetable, Announcements, Profile
│   ├── faculty        → Dashboard, My Courses, My Students, Mark Attendance,
│   │                   Study Materials, Quizzes (create/results), Progress,
│   │                   Timetable, Profile
│   └── student        → Dashboard, Courses, Attendance, Study Materials,
│                       Quizzes (attempt/results), Progress, Timetable,
│                       Announcements, Profile
├── styles/tokens.css → design system (CSS variables, ax- prefixed utility classes)
└── App.jsx           → route tree, auth provider, toast container
```

## Notes on API Integration

- Every list endpoint that supports filtering (`/api/students`, `/api/courses`,
  `/api/timetable`, etc.) is called with query params from the UI filters —
  filtering happens on the backend, not by slicing a full list client-side.
- Pagination is client-side over the filtered result set, since the backend
  returns full filtered lists rather than paged ones.
- File uploads (`/api/study-materials/upload`) use `multipart/form-data`
  with a `request` JSON part and an optional `file` part, matching the
  backend's `@RequestPart` signature exactly.
- 401 responses clear the stored token and redirect to `/login` automatically
  via the axios response interceptor.
