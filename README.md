# Champo

[Open Champo](https://champo-web-2026.onrender.com/) · [Browse tournaments](https://champo-web-2026.onrender.com/tournaments)

Champo helps players find local sports tournaments in India and lets organizers publish events and manage registrations. Visitors can search by tournament name, filter by sport or state, and view event details before creating an account.

## Choose a role

| Role | What you can do |
| --- | --- |
| Guest | Browse all tournaments and view dates, locations, organizers, and registration counts. |
| [Participant](https://champo-web-2026.onrender.com/login/participant) | Register once per tournament and enter events hosted by different organizers. |
| [Organizer](https://champo-web-2026.onrender.com/login/organizer) | Create events, upload images, edit or delete your own tournaments, and view their player lists. |

Guests who select **Register** return to the event after signing in as a participant. They can then confirm registration. Organizer accounts cannot register as players, even for another organizer’s event. To use both roles, create separate accounts with different email addresses.

## Run locally

Use Node.js 22.12+ or 24, npm, and a running MongoDB instance or MongoDB Atlas database. The React frontend and Express API have separate dependency lockfiles.

### 1. Clone and install

```sh
git clone https://github.com/saibhargav2473/CHAMPO.git
cd CHAMPO
npm ci --prefix backend
npm ci --prefix frontend
```

### 2. Configure the API

Create `.env` in the repository root, alongside `backend/` and `frontend/`. The [environment loader](backend/config/env.js) reads this file for both the server and integration tests.

```dotenv
PORT=5000
MONGODB_URI=mongodb://127.0.0.1:27017/champo
JWT_SECRET=replace_with_a_random_secret
```

Generate a secret with the following command and paste its output into `JWT_SECRET`.

```sh
node -e "console.log(require('node:crypto').randomBytes(32).toString('hex'))"
```

For Atlas, replace `MONGODB_URI` with your connection string, including the database name. Keep `.env` private. Git ignores it by default.

### 3. Start both services

In one terminal, start the API from the backend directory so uploaded images are written to `backend/uploads/`.

```sh
cd backend
node server.js
```

Wait for **MongoDB connected**. In a second terminal, start Vite from the repository root.

```sh
npm run dev --prefix frontend
```

Open [localhost:5173](http://localhost:5173). To check the API directly, open [the tournament list](http://localhost:5000/api/tournaments). An empty array is expected for a new database.

### 4. Try the registration flow

1. Create an organizer account and publish a tournament from **My tournaments**.
2. Sign out, browse the directory as a guest, and select **Register** on that event.
3. Create a participant account with a different email address and confirm registration.
4. Sign back in as the organizer and open **Details & roster** to check the player list.

Signup checks email format and uniqueness. It does not verify inbox ownership or send password reset emails.

## Tests and production build

Run these commands from the repository root.

```sh
npm run lint --prefix frontend
npm run build --prefix frontend
node backend/auth.integration.cjs
node backend/tournaments.integration.cjs
```

The integration tests start their own local API servers. Each suite creates a uniquely named temporary database on the MongoDB server configured in `.env` and drops it during cleanup. Use a development database account with permission to create and drop those test databases.

- [Authentication tests](backend/auth.integration.cjs) cover signup, email validation, duplicate accounts, role-specific login, and sessions.
- [Tournament tests](backend/tournaments.integration.cjs) cover event visibility, ownership, private rosters, and duplicate registrations, including simultaneous requests.

The frontend build is written to `frontend/dist/`. [The API client](frontend/src/api.js) uses `http://localhost:5000/api` during development and `https://champo-backend.onrender.com/api` for production builds, including local previews. Update that file if you change the API host or port.

## Project layout

| Path | Purpose |
| --- | --- |
| [backend/server.js](backend/server.js) | Express entry point and uploaded image serving |
| [backend/routes](backend/routes) | Signup, sign-in, tournaments, and registration |
| [backend/models](backend/models) | Mongoose schemas for users and tournaments |
| [backend/middleware](backend/middleware) | Session and role checks |
| [frontend/src/pages](frontend/src/pages) | Homepage, account forms, dashboards, and event details |
| [frontend/src/components](frontend/src/components) | Shared navigation, cards, dialogs, and notifications |
| [frontend/public](frontend/public) | Posters, logo, and fonts |
