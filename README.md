# HelpDesk — MERN Support Ticket Management System

A full-stack support ticket application built with MongoDB, Express, React and Node.js. Customers create tickets and communicate with support agents; agents manage assigned tickets; administrators manage users and all tickets.

## Features
- JWT registration/login with bcrypt password hashing
- Role-based access: `customer`, `agent`, `admin`
- Create, list, search and filter tickets
- Ticket assignment, priority and status management
- Ticket conversation/comments
- Dashboard statistics
- Server-side validation, centralized error handling and protected APIs
- Responsive React interface

## Architecture
- `client/`: React + Vite frontend
- `server/`: Express REST API, Mongoose models and middleware
- MongoDB collections: `users`, `tickets`, `comments` (comments are embedded in ticket documents for atomic ticket conversations)

## Requirements
- Node.js 18+
- MongoDB Atlas account or local MongoDB
- npm

## Setup

### 1. Backend
```bash
cd server
cp .env.example .env
```
Edit `.env` and set `MONGODB_URI` and a long random `JWT_SECRET`.

```bash
npm install
npm run dev
```
API runs at `http://localhost:5000`; health check: `http://localhost:5000/api/health`.

### 2. Frontend
Open a second terminal:
```bash
cd client
npm install
npm run dev
```
Open the URL printed by Vite (usually `http://localhost:5173`).

## First admin account
Register normally, then promote that account directly in MongoDB:
```javascript
db.users.updateOne(
  { email: "your-email@example.com" },
  { $set: { role: "admin" } }
)
```
Log out and log back in. For a quick demo, create an agent account the same way with role `agent`.

## API overview
| Method | Endpoint | Access | Purpose |
|---|---|---|---|
| POST | `/api/auth/register` | Public | Register customer |
| POST | `/api/auth/login` | Public | Login |
| GET | `/api/auth/me` | Authenticated | Current user |
| GET | `/api/tickets` | Authenticated | List visible tickets |
| POST | `/api/tickets` | Customer | Create ticket |
| GET | `/api/tickets/:id` | Authenticated | Ticket details |
| PATCH | `/api/tickets/:id` | Agent/Admin | Update ticket |
| POST | `/api/tickets/:id/comments` | Ticket participant | Add reply |
| GET | `/api/dashboard/stats` | Agent/Admin | Dashboard counts |
| GET | `/api/users/agents` | Agent/Admin | List agents |
| GET | `/api/users` | Admin | List users |
| PATCH | `/api/users/:id/role` | Admin | Change user role |

## Testing
```bash
cd server
npm test
```
The included tests cover health and public registration validation. Also manually verify:
1. Register a customer and sign in.
2. Create a ticket and confirm it appears in My Tickets.
3. Promote a second account to `agent` or `admin` in MongoDB.
4. Sign in as agent/admin, assign/update a ticket and reply.
5. Sign back in as customer and verify the conversation and status.

## Code0 AI development experience

## AI Development Experience (Code0)

Code0 was selected as an AI coding assistant to support development activities such as code review, backend validation, error handling, frontend improvements, and test-case suggestions.

The development workflow involved reviewing AI-generated suggestions, checking proposed code changes, and verifying application functionality.

For detailed activity documentation, refer to [CODE0_USAGE_TEMPLATE.md](CODE0_USAGE_TEMPLATE.md).


## Known limitations
- No email notifications, file attachments, SLA timers or password reset flow.
- Comments are embedded in ticket documents to keep each ticket conversation together.
- This is an assessment/demo application. Before production use, add rate limiting, audit logging, refresh-token/session strategy, stronger operational monitoring and security review.


## Application Screenshots

### Customer Dashboard
![Customer Dashboard](screenshots/CUSTOMER%20WEBPAGE.png)

### Create Ticket
![Create Ticket](screenshots/CREATE%20TICKET%20CUSTOMER.png)

### Agent Dashboard
![Agent Dashboard](screenshots/AGENT%20DASHBOARD.png)

### Admin Dashboard
![Admin Dashboard](screenshots/ADMIN%20DASHBOARD.png)

### Admin User Management
![Admin User Management](screenshots/ADMIN%20FUNCTIONALITY.png)
