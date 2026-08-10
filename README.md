# SmartHangar Aircraft Maintenance Tracker

SmartHangar is a student-friendly aircraft maintenance management capstone inspired by common military aircraft maintenance workflows. It keeps the aircraft at the center of the experience and combines status, discrepancies, inspections, time-change items, engines, servicing, modifications, maintenance history, and shift-turnover information in one web application.

## Capstone goal

The project demonstrates how a simpler aircraft-centered interface can reduce navigation and duplicate data entry while keeping the core maintenance-tracking functions expected from a maintenance information system.

## Technology

- React + Vite front end
- Node.js + Express API
- SQLite database
- Plain CSS

The code intentionally avoids a complicated architecture so it is easier to explain, modify, and demonstrate as a student project.

## Features included

- Demo login
- Fleet dashboard with FMC / PMC / NMC counts
- Aircraft detail page
- Aircraft status, location, total hours, cycles, crew chief
- Open discrepancy tracking
- Red X / Red Dash / Informational symbols
- Corrective actions and discrepancy closure
- Automatic NMC status when an open Red X is created
- Automatic return to FMC when the last open Red X is closed
- Inspections and hours remaining
- Time-change items with due-hours calculations
- Engine positions, serial numbers, hours, and cycles
- Servicing records for fuel, oil, LOX, hydraulic fluid, or any other type
- Aircraft modifications
- Combined aircraft maintenance timeline
- Shift-turnover summary
- Global fleet search

## Demo login

Username: `maintainer`
Password: `demo123`

Supervisor account:

Username: `supervisor`
Password: `demo123`

> The passwords are stored in plain text **only for this capstone demonstration**. A production application should use password hashing, real sessions/tokens, HTTPS, and role-based authorization.

## Run the project

### 1. Install client and server dependencies

From the project root:

```bash
npm run install-all
```

### 2. Start the API in Terminal 1

```bash
npm run dev --prefix server
```

### 3. Start React in Terminal 2

```bash
npm run dev --prefix client
```

Open the URL shown by Vite, normally:

`http://localhost:5173`

The API runs on:

`http://localhost:3001`

## Good capstone demo flow

1. Log in as `maintainer`.
2. Show the fleet dashboard.
3. Open aircraft `07-7182`.
4. Add a fuel servicing record.
5. Open a Red X discrepancy such as `RH MLG hydraulic line leaking`.
6. Show that the aircraft changes to NMC.
7. Open Shift Turnover to show the active discrepancy.
8. Add a corrective action and close the discrepancy.
9. Show that the aircraft returns to FMC when no Red X discrepancies remain.
10. Open History and show the complete timeline.
11. Show time-change items and upcoming inspections.
12. Show engine time and modification records.

## Database tables

- users
- aircraft
- discrepancies
- maintenance_actions
- inspections
- time_change_items
- engines
- servicing_records
- modifications

## Project structure

```text
smarthangar-capstone/
├── client/
│   ├── src/
│   │   ├── components/
│   │   ├── pages/
│   │   ├── api.js
│   │   ├── App.jsx
│   │   └── styles.css
│   └── package.json
├── server/
│   ├── database.js
│   ├── schema.sql
│   ├── seed.sql
│   ├── server.js
│   └── package.json
└── README.md
```

## Future enhancements

These are intentionally outside the MVP and work well as presentation talking points:

- Hashed passwords and role permissions
- CAC/SSO authentication
- True offline mode and later synchronization
- Parts and supply integration
- Technical-order links
- Inspection work packages
- Electronic signatures
- Additional maintenance symbols/status logic
- API integration with enterprise maintenance systems
- Predictive maintenance analytics
- Notifications for approaching time-change limits
- Printable aircraft status report / PDF

## Important scope statement

SmartHangar is an educational capstone and is not intended to replace an approved maintenance information system or official aircraft forms. The seeded data is fictional demonstration data.
