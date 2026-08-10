# SmartHangar Database Design

```text
users

 aircraft
   |--< discrepancies --< maintenance_actions
   |--< inspections
   |--< time_change_items
   |--< engines
   |--< servicing_records
   |--< modifications
```

## Main relationship

`aircraft.id` is the parent key used by almost every maintenance table. This keeps the application aircraft-centered.

## Tables

### aircraft
Basic identity and current fleet status.

### discrepancies
The write-up itself: number, description, maintenance symbol, status, shop, reporter, and closure information.

### maintenance_actions
Allows a discrepancy to receive one or more action updates without replacing the original discrepancy text.

### inspections
Tracks hour-controlled or calendar-controlled inspection requirements.

### time_change_items
Tracks components that must be replaced or serviced at an hour/date limit.

### engines
Stores engine position, serial number, hours, cycles, and install date.

### servicing_records
A reusable table for FUEL, LOX, ENGINE OIL, HYDRAULIC FLUID, or other servicing types.

### modifications
Tracks modification number, title, status, completion date, and notes.
