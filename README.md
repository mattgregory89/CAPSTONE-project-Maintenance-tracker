SmartHangar

SmartHangar is my senior capstone project for the Computer Science program at Wilmington University. I built it around aircraft maintenance because that is a field I already know, and I wanted my final project to solve a problem that made sense to me instead of building a random demo app.

The basic idea is to keep most of the information a maintainer needs about an aircraft in one place. You can look at the fleet, open an aircraft, track discrepancies, inspections, time-change items, engines, servicing, modifications, maintenance history, and shift turnover.

What I used

React and Vite for the front end

Node.js and Express for the API

SQLite for the database

CSS for the styling

I kept the stack fairly simple on purpose. This is a capstone project, so I wanted to be able to understand and explain what each part of the system was doing.

Main features

Some of the main things SmartHangar can do are:

Log in with a demo account

View the fleet and current aircraft status

Open individual aircraft records

Add and track maintenance discrepancies

Use Red X, Red Dash, and informational symbols

Add corrective actions and close discrepancies

Change an aircraft to NMC when an open Red X is added

Return the aircraft to FMC when the last Red X is closed

Track inspections and hours remaining

Track time-change items

View engine hours, cycles, positions, and serial numbers

Add servicing records

Track modifications

View maintenance history

View shift-turnover information

Search the fleet

Demo accounts

Maintainer:

Username: maintainer

Password: demo123

Supervisor:

Username: supervisor

Password: demo123

These accounts are only for the classroom demo. The passwords are intentionally simple and this login setup is not meant to represent production security.

How to run it

From the main project folder, install the dependencies:

npm run install-all

Then open two terminals.

In the first terminal, start the server:

npm run dev --prefix server

In the second terminal, start the React client:

npm run dev --prefix client

Vite will show the address for the site, normally localhost:5173. The API runs locally on port 3001.

A good way to test the project

I normally log in as the maintainer, open an aircraft, and create a Red X discrepancy. The aircraft should change to NMC. From there I can check the discrepancy in Shift Turnover, add a corrective action, close it, and verify that the aircraft goes back to FMC if there are no other open Red X discrepancies.

After that, the History page is a good place to confirm that the maintenance activity was saved. The other tabs can be used to look at inspections, time-change items, engines, servicing, and modifications.

Project folders

smarthangar-capstone/
├── client/          React front end
├── server/          Express API and SQLite database setup
├── API_ROUTES.md
├── DATABASE_DESIGN.md
├── CAPSTONE_DEMO_GUIDE.md
└── README.md

Things I would add later

If I kept developing SmartHangar, I would want to improve authentication and permissions, add notifications for inspections and time-change items, improve mobile support, add parts/supply tracking, and eventually move the database to something better suited for a larger deployment.

There are also a lot of possibilities for maintenance analytics, but I would want reliable historical data and much more testing before using anything predictive for real maintenance decisions.

Important note

SmartHangar is an educational project. The aircraft and maintenance information included with it is demonstration data, and the application is not meant to replace an approved aircraft maintenance system or official maintenance documentation.
