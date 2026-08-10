# SmartHangar Capstone Demo Guide

## One-sentence problem statement

Aircraft maintainers often need to find and update aircraft status, discrepancies, inspections, servicing, component time, and maintenance history across multiple workflows. SmartHangar demonstrates an aircraft-centered interface that keeps those related records together.

## Demo story

1. Sign in as `maintainer / demo123`.
2. Start at Fleet Dashboard and explain FMC / PMC / NMC visibility.
3. Open aircraft 07-7182.
4. Show engine time, inspections, time-change items, servicing, and modifications.
5. Open the Discrepancies tab and enter a Red X discrepancy.
6. Return to Overview and show that the aircraft is now NMC.
7. Show Shift Turnover and explain how the same open discrepancy appears without duplicate entry.
8. Open Servicing and add a fuel, oil, or LOX record.
9. Close the Red X with a corrective action.
10. Show the aircraft status recalculation and History timeline.
11. Use global search to find the tail number, discrepancy, or modification.

## Talking points

### Why aircraft-centered?
The user normally knows which aircraft they are working. SmartHangar starts there and brings related records into one place instead of requiring the user to remember a screen or transaction location.

### Why one servicing table?
Fuel, LOX, oil, and other servicing actions have the same basic data: aircraft, type, quantity, unit, technician, date, and notes. One reusable table keeps the database and code simpler.

### Why one discrepancy record?
The discrepancy is entered once. Dashboard, aircraft details, turnover, search, and history all read from the same record. This demonstrates the goal of reducing duplicate entry.

### What is deliberately simplified?
This capstone does not reproduce every enterprise maintenance-system function. It focuses on the maintenance picture a maintainer or supervisor needs for a practical demo.

## Future work

- Password hashing and real authorization
- CAC / SSO
- Offline synchronization
- Supply and parts status
- Technical-order integration
- Electronic signatures
- More detailed maintenance-status rules
- Printable status reports
- Analytics and recurring-discrepancy trends
