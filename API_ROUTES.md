# SmartHangar API Routes

| Method | Route | Purpose |
|---|---|---|
| POST | `/api/login` | Demo authentication |
| GET | `/api/dashboard` | Fleet status and attention items |
| GET | `/api/aircraft` | All aircraft |
| GET | `/api/aircraft/:id` | Complete aircraft maintenance view |
| PATCH | `/api/aircraft/:id/status` | Manual status update |
| POST | `/api/aircraft/:id/discrepancies` | Open discrepancy |
| POST | `/api/discrepancies/:id/actions` | Add maintenance action |
| PATCH | `/api/discrepancies/:id/close` | Close discrepancy |
| POST | `/api/aircraft/:id/servicing` | Add servicing record |
| GET | `/api/aircraft/:id/timeline` | Combined aircraft history |
| GET | `/api/aircraft/:id/turnover` | Shift-turnover view |
| GET | `/api/search?q=...` | Search aircraft, discrepancies, modifications |
