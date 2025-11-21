// server.js
const express = require('express');
const bodyParser = require('body-parser');
const Database = require('better-sqlite3');
const cors = require('cors');
const db = new Database('database.db');

const app = express();
app.use(cors());
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));

// servir frontend
app.use('/', express.static('public'));

// ---------- API Empleados ----------
app.get('/api/empleados', (req,res) => {
  const rows = db.prepare('SELECT * FROM empleados ORDER BY id DESC').all();
  res.json(rows);
});
app.get('/api/empleados/:id', (req,res) => {
  const row = db.prepare('SELECT * FROM empleados WHERE id=?').get(req.params.id);
  res.json(row);
});
app.post('/api/empleados', (req,res) => {
  const { nombre, dni, puesto, fecha_ingreso, salario_base } = req.body;
  const info = db.prepare('INSERT INTO empleados (nombre,dni,puesto,fecha_ingreso,salario_base) VALUES (?,?,?,?,?)')
    .run(nombre,dni,puesto,fecha_ingreso,parseFloat(salario_base));
  res.json({ success: true, id: info.lastInsertRowid });
});
app.put('/api/empleados/:id', (req,res) => {
  const { nombre, dni, puesto, fecha_ingreso, salario_base } = req.body;
  db.prepare('UPDATE empleados SET nombre=?,dni=?,puesto=?,fecha_ingreso=?,salario_base=? WHERE id=?')
    .run(nombre,dni,puesto,fecha_ingreso,parseFloat(salario_base), req.params.id);
  res.json({ success: true });
});
app.delete('/api/empleados/:id', (req,res) => {
  db.prepare('DELETE FROM empleados WHERE id=?').run(req.params.id);
  res.json({ success: true });
});

// ---------- API Contratos ----------
app.get('/api/contratos', (req,res) => {
  const rows = db.prepare(`SELECT co.*, e.nombre as empleado FROM contratos co
    LEFT JOIN empleados e ON co.empleado_id=e.id ORDER BY co.id DESC`).all();
  res.json(rows);
});
app.post('/api/contratos', (req,res) => {
  const { empleado_id, tipo, fecha_inicio, fecha_fin, detalles } = req.body;
  const info = db.prepare('INSERT INTO contratos (empleado_id,tipo,fecha_inicio,fecha_fin,detalles) VALUES (?,?,?,?,?)')
    .run(empleado_id,tipo,fecha_inicio,fecha_fin,detalles);
  res.json({ success: true, id: info.lastInsertRowid });
});
app.put('/api/contratos/:id', (req,res) => {
  const { tipo, fecha_inicio, fecha_fin, detalles } = req.body;
  db.prepare('UPDATE contratos SET tipo=?,fecha_inicio=?,fecha_fin=?,detalles=? WHERE id=?')
    .run(tipo,fecha_inicio,fecha_fin,detalles, req.params.id);
  res.json({ success: true });
});
app.delete('/api/contratos/:id', (req,res) => {
  db.prepare('DELETE FROM contratos WHERE id=?').run(req.params.id);
  res.json({ success: true });
});

// ---------- API Nómina ----------
app.get('/api/nomina', (req,res) => {
  const rows = db.prepare(`SELECT n.*, e.nombre as empleado FROM nomina n
    LEFT JOIN empleados e ON n.empleado_id=e.id ORDER BY n.fecha_pago DESC`).all();
  res.json(rows);
});
app.post('/api/nomina', (req,res) => {
  const { empleado_id, periodo, salario_bruto, deducciones, salario_neto, fecha_pago } = req.body;
  const info = db.prepare('INSERT INTO nomina (empleado_id,periodo,salario_bruto,deducciones,salario_neto,fecha_pago) VALUES (?,?,?,?,?,?)')
    .run(empleado_id,periodo,parseFloat(salario_bruto),parseFloat(deducciones),parseFloat(salario_neto),fecha_pago);
  res.json({ success: true, id: info.lastInsertRowid });
});
app.delete('/api/nomina/:id', (req,res) => {
  db.prepare('DELETE FROM nomina WHERE id=?').run(req.params.id);
  res.json({ success: true });
});

// ---------- API Vacaciones ----------
app.get('/api/vacaciones', (req,res) => {
  const rows = db.prepare(`SELECT v.*, e.nombre as empleado FROM vacaciones v
    LEFT JOIN empleados e ON v.empleado_id=e.id ORDER BY v.id DESC`).all();
  res.json(rows);
});
app.post('/api/vacaciones', (req,res) => {
  const { empleado_id, fecha_inicio, fecha_fin, dias } = req.body;
  const info = db.prepare('INSERT INTO vacaciones (empleado_id,fecha_inicio,fecha_fin,dias,estado) VALUES (?,?,?,?,?)')
    .run(empleado_id,fecha_inicio,fecha_fin,parseInt(dias),'Solicitada');
  res.json({ success: true, id: info.lastInsertRowid });
});
app.put('/api/vacaciones/:id', (req,res) => {
  const { estado } = req.body;
  db.prepare('UPDATE vacaciones SET estado=? WHERE id=?').run(estado, req.params.id);
  res.json({ success: true });
});
app.delete('/api/vacaciones/:id', (req,res) => {
  db.prepare('DELETE FROM vacaciones WHERE id=?').run(req.params.id);
  res.json({ success: true });
});

// Start
const PORT = process.env.PORT || 3000;
app.listen(PORT, ()=> console.log(`Servidor RH en http://localhost:${PORT}`));
