# School Management System

A frontend web application built with **React**, **TypeScript**, and **Vite** for managing school operations and user portals.

## Features & Views
* **Authentication & Navigation:** Landing view, login, signup, and sidebar navigation
* **Academic & Operations Pages:** Dashboard, Students, Teachers, Classes, Attendance, Grades, Fees, Events, and Inbox
* **Student Experience & Printing:** Dedicated Student Portal and printable views
* **State & Sample Data:** Custom hooks (`useAuth`, `useLocalStorage`) and initial seed data (`src/data/seed.ts`)

## Project Structure
* `index.html`, `package.json`, `package-lock.json`, `tsconfig.json`, `vite.config.ts` — App entry and configuration
* `src/App.tsx`, `src/main.tsx`, `src/index.css` — Root application and styles
* `src/components/` — `Landing.tsx`, `Login.tsx`, `Signup.tsx`, `Sidebar.tsx`, `PrintViews.tsx`, `ui.tsx`
* `src/pages/` — `Dashboard.tsx`, `Students.tsx`, `Teachers.tsx`, `Classes.tsx`, `Attendance.tsx`, `Grades.tsx`, `Fees.tsx`, `Events.tsx`, `Inbox.tsx`, `StudentPortal.tsx`
* `src/hooks/`, `src/data/`, `src/types.ts`, `src/utils/` — State hooks, seed data, types, and utilities

## Getting Started Locally

1. Install dependencies:
   ```bash
   npm install
2. Start the development server:
  ```bash
   npm run dev
3. Build for production:
  ```bash
   npm run build
