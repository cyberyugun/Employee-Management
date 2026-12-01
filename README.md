# Employee Management

A responsive employee management mini application built with Angular 22, standalone components, Reactive Forms, Signals, and browser LocalStorage.

## Features

- Demo login with protected application routes.
- Main workspace layout with responsive sidebar, user profile, and sign-out confirmation.
- Employee directory seeded with 120 deterministic demo records.
- AND-based search using name/username and email, plus group and status filters.
- Sorting, pagination, and page-size selection (10, 25, or 50 rows).
- Add employee form with mandatory fields, email validation, date validation, numeric salary validation, and searchable employee-group dropdown.
- Employee detail page with Indonesian date and IDR currency formatting.
- LocalStorage persistence for employee records.
- Assessment-style Edit and Delete action buttons with yellow and red notifications.
- Detail navigation preserves the current employee-list filters and pagination state.

## Environment

- Node.js 22.22.3 or newer in the Node 22 line (or a supported current LTS release).
- npm 10 or newer.
- Angular 22.3.

## Installation

Use the supported Node version first. With nvm on Windows, for example:

```powershell
nvm install 22.22.3
nvm use 22.22.3
```

Then install dependencies:

```bash
npm ci
```

## Run the application

```bash
npm start
```

Open `http://localhost:4200/` in a browser.

## Demo account

| Field | Value |
|---|---|
| Username | `admin` |
| Password | `Admin123!` |

The credentials are hard-coded for this technical assessment only. This demo authentication is not intended for production use.

## Employee data

On the first visit, the application creates 120 employee records in browser LocalStorage. New employee records are persisted locally in the same browser. Edit and Delete table actions are demonstration notifications, as requested by the assessment. To reset the demo dataset, remove the `employee-management:employees:v1` key from LocalStorage.

## Validation and testing

Build the production application:

```bash
npm run build
```

Run the unit tests with Vitest and the Angular TestBed setup:

```bash
npm test
```

Alternatively, run the Angular CLI test builder:

```bash
npm run test:angular
```

## Main routes

| Route | Purpose |
|---|---|
| `/login` | Login page |
| `/employees` | Employee list, search, sort, and pagination |
| `/employees/new` | Add employee |
| `/employees/:id` | Employee detail |

All employee routes require an authenticated demo session.
