import express from 'express';
import { initializeDatabase, all, get, run } from './database.js';

const app = express();
const PORT = 3001;

app.use(express.json());

function nowSql() {
  return new Date().toISOString().slice(0, 19).replace('T', ' ');
}

async function refreshAircraftStatus(aircraftId) {
  const redX = await get(
    `SELECT COUNT(*) AS count
     FROM discrepancies
     WHERE aircraft_id = ? AND status = 'OPEN' AND symbol = 'RED X'`,
    [aircraftId]
  );

  if (redX.count > 0) {
    await run(`UPDATE aircraft SET status='NMC', last_updated=? WHERE id=?`, [nowSql(), aircraftId]);
  } else {
    const aircraft = await get(`SELECT status FROM aircraft WHERE id=?`, [aircraftId]);
    if (aircraft?.status === 'NMC') {
      await run(`UPDATE aircraft SET status='FMC', last_updated=? WHERE id=?`, [nowSql(), aircraftId]);
    }
  }
}

app.get('/api/health', (req, res) => res.json({ status: 'SmartHangar API running' }));

app.post('/api/login', async (req, res) => {
  const { username, password } = req.body;
  const user = await get(
    `SELECT id, username, full_name, role FROM users WHERE username=? AND password=?`,
    [username, password]
  );

  if (!user) return res.status(401).json({ message: 'Invalid username or password' });
  res.json(user);
});

app.get('/api/dashboard', async (req, res) => {
  const aircraft = await all(`SELECT * FROM aircraft ORDER BY tail_number`);
  const openDiscrepancies = await all(`
    SELECT d.*, a.tail_number
    FROM discrepancies d
    JOIN aircraft a ON a.id=d.aircraft_id
    WHERE d.status='OPEN'
    ORDER BY CASE d.symbol WHEN 'RED X' THEN 1 WHEN 'RED DASH' THEN 2 ELSE 3 END, d.reported_date DESC
  `);

  const dueInspections = await all(`
    SELECT i.*, a.tail_number, a.total_hours,
           CASE WHEN i.due_hours IS NULL THEN NULL ELSE ROUND(i.due_hours - a.total_hours, 1) END AS hours_remaining
    FROM inspections i
    JOIN aircraft a ON a.id=i.aircraft_id
    WHERE i.status != 'COMPLETE'
    ORDER BY COALESCE(i.due_hours - a.total_hours, 999999), i.due_date
  `);

  const counts = aircraft.reduce((acc, ac) => {
    acc[ac.status] = (acc[ac.status] || 0) + 1;
    return acc;
  }, { FMC: 0, PMC: 0, NMC: 0 });

  res.json({ aircraft, openDiscrepancies, dueInspections, counts });
});

app.get('/api/aircraft', async (req, res) => {
  res.json(await all(`SELECT * FROM aircraft ORDER BY tail_number`));
});

app.get('/api/aircraft/:id', async (req, res) => {
  const aircraft = await get(`SELECT * FROM aircraft WHERE id=?`, [req.params.id]);
  if (!aircraft) return res.status(404).json({ message: 'Aircraft not found' });

  const discrepancies = await all(`SELECT * FROM discrepancies WHERE aircraft_id=? ORDER BY reported_date DESC`, [req.params.id]);
  const inspections = await all(`
    SELECT *, CASE WHEN due_hours IS NULL THEN NULL ELSE ROUND(due_hours - ?, 1) END AS hours_remaining
    FROM inspections WHERE aircraft_id=? ORDER BY due_hours, due_date`,
    [aircraft.total_hours, req.params.id]
  );
  const timeChanges = await all(`
    SELECT *, CASE WHEN due_hours IS NULL THEN NULL ELSE ROUND(due_hours - ?, 1) END AS hours_remaining
    FROM time_change_items WHERE aircraft_id=? ORDER BY due_hours, due_date`,
    [aircraft.total_hours, req.params.id]
  );
  const engines = await all(`SELECT * FROM engines WHERE aircraft_id=? ORDER BY position`, [req.params.id]);
  const servicing = await all(`SELECT * FROM servicing_records WHERE aircraft_id=? ORDER BY service_date DESC`, [req.params.id]);
  const modifications = await all(`SELECT * FROM modifications WHERE aircraft_id=? ORDER BY id DESC`, [req.params.id]);

  res.json({ aircraft, discrepancies, inspections, timeChanges, engines, servicing, modifications });
});

app.patch('/api/aircraft/:id/status', async (req, res) => {
  const { status } = req.body;
  if (!['FMC', 'PMC', 'NMC'].includes(status)) return res.status(400).json({ message: 'Invalid status' });
  await run(`UPDATE aircraft SET status=?, last_updated=? WHERE id=?`, [status, nowSql(), req.params.id]);
  res.json(await get(`SELECT * FROM aircraft WHERE id=?`, [req.params.id]));
});

app.post('/api/aircraft/:id/discrepancies', async (req, res) => {
  const { description, symbol, assignedShop, reportedBy } = req.body;
  if (!description || !symbol) return res.status(400).json({ message: 'Description and symbol are required' });

  const count = await get(`SELECT COUNT(*) AS count FROM discrepancies WHERE aircraft_id=?`, [req.params.id]);
  const number = `MX-${String(Number(req.params.id) * 100 + count.count + 1).padStart(3, '0')}`;

  const result = await run(`
    INSERT INTO discrepancies
    (aircraft_id, discrepancy_number, description, symbol, status, reported_by, reported_date, assigned_shop)
    VALUES (?, ?, ?, ?, 'OPEN', ?, ?, ?)`,
    [req.params.id, number, description, symbol, reportedBy || 'Demo Maintainer', nowSql(), assignedShop || 'CREW CHIEF']
  );

  await refreshAircraftStatus(req.params.id);
  res.status(201).json(await get(`SELECT * FROM discrepancies WHERE id=?`, [result.id]));
});

app.post('/api/discrepancies/:id/actions', async (req, res) => {
  const { actionText, performedBy } = req.body;
  if (!actionText) return res.status(400).json({ message: 'Action text is required' });

  const result = await run(`
    INSERT INTO maintenance_actions (discrepancy_id, action_text, performed_by, action_date)
    VALUES (?, ?, ?, ?)`,
    [req.params.id, actionText, performedBy || 'Demo Maintainer', nowSql()]
  );
  res.status(201).json(await get(`SELECT * FROM maintenance_actions WHERE id=?`, [result.id]));
});

app.patch('/api/discrepancies/:id/close', async (req, res) => {
  const discrepancy = await get(`SELECT * FROM discrepancies WHERE id=?`, [req.params.id]);
  if (!discrepancy) return res.status(404).json({ message: 'Discrepancy not found' });

  const { correctiveAction, closedBy } = req.body;
  if (correctiveAction) {
    await run(`INSERT INTO maintenance_actions (discrepancy_id, action_text, performed_by, action_date) VALUES (?, ?, ?, ?)`,
      [req.params.id, correctiveAction, closedBy || 'Demo Maintainer', nowSql()]);
  }

  await run(`UPDATE discrepancies SET status='CLOSED', closed_by=?, closed_date=? WHERE id=?`,
    [closedBy || 'Demo Maintainer', nowSql(), req.params.id]);

  await refreshAircraftStatus(discrepancy.aircraft_id);
  res.json(await get(`SELECT * FROM discrepancies WHERE id=?`, [req.params.id]));
});

app.get('/api/discrepancies/:id/actions', async (req, res) => {
  res.json(await all(`SELECT * FROM maintenance_actions WHERE discrepancy_id=? ORDER BY action_date DESC`, [req.params.id]));
});

app.post('/api/aircraft/:id/servicing', async (req, res) => {
  const { type, quantity, unit, servicedBy, notes } = req.body;
  if (!type || quantity === undefined || !unit) return res.status(400).json({ message: 'Type, quantity, and unit are required' });

  const result = await run(`
    INSERT INTO servicing_records (aircraft_id, type, quantity, unit, serviced_by, service_date, notes)
    VALUES (?, ?, ?, ?, ?, ?, ?)`,
    [req.params.id, type.toUpperCase(), Number(quantity), unit.toUpperCase(), servicedBy || 'Demo Maintainer', nowSql(), notes || '']
  );
  res.status(201).json(await get(`SELECT * FROM servicing_records WHERE id=?`, [result.id]));
});

app.get('/api/aircraft/:id/timeline', async (req, res) => {
  const rows = await all(`
    SELECT reported_date AS event_date, 'DISCREPANCY OPENED' AS event_type,
           discrepancy_number || ': ' || description AS description
    FROM discrepancies WHERE aircraft_id=?
    UNION ALL
    SELECT d.closed_date AS event_date, 'DISCREPANCY CLOSED' AS event_type,
           d.discrepancy_number || ': ' || d.description AS description
    FROM discrepancies d WHERE d.aircraft_id=? AND d.closed_date IS NOT NULL
    UNION ALL
    SELECT m.action_date AS event_date, 'MAINTENANCE ACTION' AS event_type,
           d.discrepancy_number || ': ' || m.action_text AS description
    FROM maintenance_actions m
    JOIN discrepancies d ON d.id=m.discrepancy_id
    WHERE d.aircraft_id=?
    UNION ALL
    SELECT service_date AS event_date, 'SERVICING' AS event_type,
           type || ': ' || quantity || ' ' || unit AS description
    FROM servicing_records WHERE aircraft_id=?
    UNION ALL
    SELECT completed_date AS event_date, 'MODIFICATION COMPLETE' AS event_type,
           mod_number || ': ' || title AS description
    FROM modifications WHERE aircraft_id=? AND completed_date IS NOT NULL
    ORDER BY event_date DESC
  `, [req.params.id, req.params.id, req.params.id, req.params.id, req.params.id]);
  res.json(rows);
});

app.get('/api/aircraft/:id/turnover', async (req, res) => {
  const aircraft = await get(`SELECT * FROM aircraft WHERE id=?`, [req.params.id]);
  const open = await all(`SELECT * FROM discrepancies WHERE aircraft_id=? AND status='OPEN' ORDER BY reported_date`, [req.params.id]);
  const latestServicing = await all(`
    SELECT s1.* FROM servicing_records s1
    WHERE s1.aircraft_id=? AND s1.service_date=(
      SELECT MAX(s2.service_date) FROM servicing_records s2
      WHERE s2.aircraft_id=s1.aircraft_id AND s2.type=s1.type
    ) ORDER BY s1.type`, [req.params.id]);
  res.json({ aircraft, openDiscrepancies: open, latestServicing });
});

app.get('/api/search', async (req, res) => {
  const q = `%${(req.query.q || '').trim()}%`;
  if (q === '%%') return res.json({ aircraft: [], discrepancies: [], modifications: [] });

  const aircraft = await all(`SELECT * FROM aircraft WHERE tail_number LIKE ? OR model LIKE ? OR status LIKE ? OR location LIKE ?`, [q, q, q, q]);
  const discrepancies = await all(`
    SELECT d.*, a.tail_number FROM discrepancies d JOIN aircraft a ON a.id=d.aircraft_id
    WHERE d.discrepancy_number LIKE ? OR d.description LIKE ? OR d.symbol LIKE ? OR d.assigned_shop LIKE ?`, [q, q, q, q]);
  const modifications = await all(`
    SELECT m.*, a.tail_number FROM modifications m JOIN aircraft a ON a.id=m.aircraft_id
    WHERE m.mod_number LIKE ? OR m.title LIKE ? OR m.description LIKE ?`, [q, q, q]);

  res.json({ aircraft, discrepancies, modifications });
});

initializeDatabase()
  .then(() => app.listen(PORT, () => console.log(`SmartHangar API running on http://localhost:${PORT}`)))
  .catch(error => {
    console.error('Database initialization failed:', error);
    process.exit(1);
  });
