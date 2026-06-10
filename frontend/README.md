# GreenBank Case Frontend

This frontend is a Vite + React application that connects to the existing GreenBank API for authentication and case management.

## Project Structure

The application keeps a small, feature-oriented structure:

- `src/App.jsx` handles routing and route protection.
- `src/page/AuthPage.jsx` contains the login and register flow.
- `src/page/DashboardPage.jsx` contains the authenticated case dashboard.
- `src/components/CaseCard.jsx` renders an individual case and its allowed actions.
- `src/context/AuthContext.jsx` stores authentication state.
- `src/services/api.js` re-exports the existing API helper so the current auth context can resolve it without changing auth logic.

## Component Structure

- `AuthPage` uses the existing login flow from `AuthContext` and performs registration through the API followed by an automatic sign-in.
- `DashboardPage` loads all cases, department cases, and closed cases, then filters the available actions by role.
- `CaseCard` displays case details and controls editing or deletion based on the user’s permissions.

## Routing

The app uses `react-router-dom` with these routes:

- `/login` for the sign-in screen.
- `/register` for account creation.
- `/` for the authenticated dashboard.

Unauthenticated users are redirected to `/login`, and authenticated users are redirected away from auth pages back to the dashboard.

## Authentication Flow

Authentication uses the existing API-backed context:

1. The login form calls `AuthContext.login`.
2. The token is stored in `localStorage` and attached to API requests through the shared Axios instance.
3. On page load, the context restores the user from stored token data.
4. Logout clears the stored token and user data.

Registration is implemented as:

1. Call the API register endpoint.
2. Immediately call the normal login flow.
3. Redirect to the dashboard after successful authentication.

## Authorization Model

The UI uses the role id returned by the API token payload.

- Role 1: Admin
- Role 2: Support
- Role 3: Drift
- Role 4: HR
- Role 5: User

Role-based behavior:

- All authenticated users can view all cases and their department cases.
- Only admins and support users can view closed cases.
- Only admins and support users can create cases.
- Only admins can delete cases.
- Case updates are enabled only when the case department matches the logged-in user role.

## State Management

The app keeps state local to the authenticated dashboard and auth context:

- `AuthContext` stores the current user, token, loading state, and login/logout methods.
- `DashboardPage` stores the case lists, loading/error messages, feedback notifications, and create form state.
- `CaseCard` stores its own edit state so editing stays isolated per case.

## Case Workflow

### View Cases

The dashboard calls:

- `GET /api/v1/cases`
- `GET /api/v1/cases/department/:department`
- `GET /api/v1/closed-cases` for admins and support users only

The API responses are normalized in the frontend so department ids and department names are displayed consistently.

### Create Case

Admins and support users can open the create form, choose title, description, priority, status, and department, and submit the case to the API.

### Update Case

The update form only appears on cases assigned to the user’s department. The frontend also checks the department again before submitting the update request.

### Delete Case

Delete buttons appear only for admins. A confirmation prompt is shown before the request is sent.

## Styling Approach

The UI keeps the existing light, minimal style language but turns the starter view into a dashboard layout with cards, sections, and readable status badges.

- `App.css` contains component-level dashboard and auth layout styles.
- `index.css` defines shared colors, typography, spacing, and page background treatment.
- Responsive behavior is handled with a mobile-first card layout that collapses to one column on smaller screens.

## API Documentation

### Authentication Endpoints

#### `POST /api/v1/login`

- Purpose: authenticate a user.
- Request body: `{ username, password }`
- Success response: `{ success, message, token }`
- Error responses: `401` for invalid credentials, `500` for server errors.
- Used by: login form and automatic sign-in after registration.

#### `POST /api/v1/register`

- Purpose: create a new user.
- Request body: `{ username, password, role }`
- Success response: `{ success, message, userId }`
- Error responses: `500` for server errors.
- Used by: register form.

### Case Endpoints

#### `GET /api/v1/cases`

- Purpose: fetch all cases available to the authenticated user.
- Request parameters: none.
- Success response: `{ success, message, data: cases[] }`
- Error responses: `401`, `500`.
- Used by: all cases section.

#### `GET /api/v1/cases/department/:department`

- Purpose: fetch cases for the current department.
- Request parameters: `department` in the URL path.
- Success response: `{ success, message, data: cases[] }`
- Error responses: `401`, `500`.
- Used by: department cases section.

#### `GET /api/v1/closed-cases`

- Purpose: fetch closed cases.
- Request parameters: none.
- Success response: `{ success, message, data: cases[] }`
- Error responses: `401`, `500`.
- Used by: closed cases section for admins and support users.

#### `POST /api/v1/cases`

- Purpose: create a new case.
- Request body: `{ title, description, priority, status, department }`
- Success response: `{ success, message, data }`
- Error responses: `401`, `403`, `500`.
- Used by: create case form.

#### `PUT /api/v1/cases/:id`

- Purpose: update a case status and fix note.
- Request parameters: `id` in the URL path.
- Request body: `{ status, fix }`
- Success response: `{ success, message, data }`
- Error responses: `401`, `403`, `500`.
- Used by: edit form inside case cards.

#### `DELETE /api/v1/cases/:id`

- Purpose: delete a case.
- Request parameters: `id` in the URL path.
- Success response: `{ success, message, data }`
- Error responses: `401`, `403`, `500`.
- Used by: delete action on case cards for admins only.

## Permission Matrix

| Feature | Admin (1) | Support (2) | Other Users |
| --- | --- | --- | --- |
| View all cases | Yes | Yes | Yes |
| View department cases | Yes | Yes | Yes |
| View closed cases | Yes | Yes | No |
| Create case | Yes | Yes | No |
| Update assigned department cases | Yes | Yes | Yes |
| Delete case | Yes | No | No |

## Setup and Run

1. Start the API on `http://localhost:3000`.
2. Start the frontend in this folder.
3. Run `npm install` if dependencies are missing.
4. Run `npm run dev` to launch the Vite app.

## Files Modified

- `src/App.jsx`
- `src/App.css`
- `src/index.css`
- `src/main.jsx`
- `src/components/CaseCard.jsx`
- `src/page/AuthPage.jsx`
- `src/page/DashboardPage.jsx`
- `src/services/api.js`
- `README.md`
