// init_db.js
const Database = require('better-sqlite3');
const db = new Database('database.db');

function run() {
  // Empleados
  db.prepare(`CREATE TABLE IF NOT EXISTS empleados (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    nombre TEXT NOT NULL,
    dni TEXT,
    puesto TEXT,
    fecha_ingreso TEXT,
    salario_base REAL
  )`).run();

  // Contratos
  db.prepare(`CREATE TABLE IF NOT EXISTS contratos (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    empleado_id INTEGER,
    tipo TEXT,
    fecha_inicio TEXT,
    fecha_fin TEXT,
    detalles TEXT,
    FOREIGN KEY(empleado_id) REFERENCES empleados(id)
  )`).run();

  // Nomina (pagos)
  db.prepare(`CREATE TABLE IF NOT EXISTS nomina (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    empleado_id INTEGER,
    periodo TEXT,
    salario_bruto REAL,
    deducciones REAL,
    salario_neto REAL,
    fecha_pago TEXT,
    FOREIGN KEY(empleado_id) REFERENCES empleados(id)
  )`).run();

  // Vacaciones
  db.prepare(`CREATE TABLE IF NOT EXISTS vacaciones (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    empleado_id INTEGER,
    fecha_inicio TEXT,
    fecha_fin TEXT,
    dias INTEGER,
    estado TEXT DEFAULT 'Solicitada',
    FOREIGN KEY(empleado_id) REFERENCES empleados(id)
  )`).run();

  // Datos de ejemplo si tabla empleados vacía
  const count = db.prepare('SELECT count(*) as c FROM empleados').get().c;
  if (count === 0) {
    const e = db.prepare('INSERT INTO empleados (nombre,dni,puesto,fecha_ingreso,salario_base) VALUES (?,?,?,?,?)');
    e.run('Ana Pérez','12345678','Administradora','2021-03-15',4000);
    e.run('Carlos López','87654321','Desarrollador','2022-07-01',5000);

    const c = db.prepare('INSERT INTO contratos (empleado_id,tipo,fecha_inicio,fecha_fin,detalles) VALUES (?,?,?,?,?)');
    c.run(1,'Indefinido','2021-03-15',null,'Contrato indefinido');
    c.run(2,'Plazo fijo','2022-07-01','2024-07-01','Contrato 2 años');

    const n = db.prepare('INSERT INTO nomina (empleado_id,periodo,salario_bruto,deducciones,salario_neto,fecha_pago) VALUES (?,?,?,?,?,?)');
    n.run(1,'2025-10','4000',400,3600,'2025-10-30');
    n.run(2,'2025-10','5000',500,4500,'2025-10-30');

    const v = db.prepare('INSERT INTO vacaciones (empleado_id,fecha_inicio,fecha_fin,dias,estado) VALUES (?,?,?,?,?)');
    v.run(1,'2025-12-20','2025-12-30',10,'Aprobada');
  }

  console.log('✅ database.db creada/actualizada con tablas y datos de ejemplo.');
}

run();
