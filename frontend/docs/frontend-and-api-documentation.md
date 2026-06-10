# Frontend and API Documentation

## Project Structure Overview

- `src/main.jsx` wires the router and authentication provider.
- `src/App.jsx` defines the app routes and protected navigation.
- `src/context/AuthContext.jsx` keeps the existing authentication flow and stores the JWT/user state.
- `src/page/AuthPage.jsx` renders login and register forms.
- `src/page/DashboardPage.jsx` owns case fetching, permission checks, and case actions.
- `src/components/CaseEditor.jsx` is a reusable create/update form.
- `src/components/CaseCard.jsx` renders an individual case with role-aware actions.
- `src/services/api.js` re-exports the existing API client without changing the original helper file.
- `src/services/caseApi.js` wraps the case endpoints and normalizes the API response shape.

## Component Structure

- `AuthPage` handles login and registration in one screen.
- `DashboardPage` renders the authenticated case workspace.
- `CaseEditor` is used for both creating and updating cases.
- `CaseCard` shows case details and exposes edit/delete controls when permitted.

## Routing Overview

- `/login` shows the login form.
- `/register` shows the registration form.
- `/` shows the protected dashboard.
- Unmatched routes redirect to `/login` when the user is logged out and to `/` when logged in.

## Authentication and Authorization Flow

- Login and registration still use the existing `AuthContext`.
- The JWT token and user profile are stored in `localStorage` by the context.
- Protected routes block unauthenticated users.
- Role checks are handled in the UI using the role value embedded in the JWT payload.
- Department checks are handled by comparing the logged-in role against the case department returned by the API.

## State Management Approach

- `AuthContext` owns the authentication state.
- `DashboardPage` owns case data, loading states, error states, success messages, and form state.
- Each case action refreshes the case lists after a successful API call.

## Role Permissions

| Feature | Admin (1) | Support (2) | Other Users |
| --- | --- | --- | --- |
| View all cases | Yes | Yes | Yes |
| View department cases | Yes | Yes | Yes |
| View closed cases | Yes | Yes | No |
| Create case | Yes | Yes | No |
| Update case | Yes, only own department | Yes, only own department | Only own department if API permits |
| Delete case | Yes | No | No |

## Case Management Workflow

1. The dashboard loads all cases, department cases, and closed cases when allowed.
2. The create form is visible only to Admin and Support users.
3. The edit button is only shown for cases that belong to the user's department.
4. The delete button is only shown for Admin users.
5. After create, update, or delete, the app refreshes the lists and shows a success message.

## Styling Approach

- `App.css` contains the page-level layout, panels, forms, cards, and responsive behavior.
- `index.css` provides global variables, base typography, and app-wide resets.
- The visual style stays in a neutral banking palette with green accents and soft surfaces.

## API Documentation

### `POST /api/v1/login`

- Request body: `{ "username": string, "password": string }`
- Response: `{ success, message, token }`
- Used by: login form
- Errors: `401` for invalid credentials, `500` for server errors

### `POST /api/v1/register`

- Request body: `{ "username": string, "password": string, "role": number }`
- Response: `{ success, message, userId }`
- Used by: registration form
- Errors: `500` for server errors

### `GET /api/v1/cases`

- Auth: Bearer token required
- Response: `{ success, message, data: Case[] }`
- Used by: all cases section
- Errors: `401`, `403`, `500`

### `GET /api/v1/cases/department/:department`

- Auth: Bearer token required
- Parameters: `department` is the logged-in role id
- Response: `{ success, message, data: Case[] }`
- Used by: department cases section
- Errors: `401`, `403`, `500`

### `GET /api/v1/closed-cases`

- Auth: Bearer token required
- Response: `{ success, message, data: Case[] }`
- Used by: closed cases section
- Errors: `401`, `403`, `500`

### `GET /api/v1/cases/:id`

- Auth: Bearer token required
- Parameters: `id` is the case id
- Response: `{ success, message, data: Case }`
- Used by: direct case lookup support if needed later
- Errors: `401`, `404`, `500`

### `POST /api/v1/cases`

- Auth: Bearer token required
- Request body: `{ title, description, priority, status, department }`
- Response: `{ success, message, data }`
- Used by: create case form
- Errors: `401`, `403`, `500`

### `PUT /api/v1/cases/:id`

- Auth: Bearer token required
- Request body: `{ status, fix }`
- Response: `{ success, message, data }`
- Used by: update case form
- Errors: `401`, `403`, `500`

### `DELETE /api/v1/cases/:id`

- Auth: Bearer token required
- Response: `{ success, message, data }`
- Used by: delete action for admins
- Errors: `401`, `403`, `500`

## Error Handling

- Loading states are shown while the app checks session data and fetches case lists.
- Error states are displayed when API requests fail.
- Success notifications appear after create, update, and delete operations.
- Unauthorized users are redirected to the login page.
