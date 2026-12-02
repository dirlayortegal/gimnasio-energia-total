// Conexión SQLite: usa better-sqlite3 si está instalado; si no, node:sqlite (Node >= 22).
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dir = path.dirname(fileURLToPath(import.meta.url));
const DATOS = path.resolve(__dir, "..", "datos");
export const DB_PATH = process.env.GYM_DB || path.join(DATOS, "gimnasio.db");

export async function abrirDb(ruta = DB_PATH) {
  let db;
  try {
    const { default: Better } = await import("better-sqlite3");
    db = new Better(ruta);
  } catch {
    const { DatabaseSync } = await import("node:sqlite");
    db = new DatabaseSync(ruta);
  }
  db.exec(fs.readFileSync(path.join(DATOS, "schema.sql"), "utf8"));
  if (db.prepare("SELECT COUNT(*) n FROM socios").get().n === 0) cargarCsv(db);
  return db;
}

function cargarCsv(db) {
  const lineas = fs.readFileSync(path.join(DATOS, "datos_prueba.csv"), "utf8").trim().split(/\r?\n/).slice(1);
  const ins = db.prepare("INSERT INTO socios VALUES (?,?,?,?,?,?,?)");
  const pago = db.prepare("INSERT INTO pagos (documento,plan,monto,descuento_pct,fecha,tipo) VALUES (?,?,?,0,?,'inscripcion')");
  const PRECIOS = { mensual: 80000, trimestral: 210000, anual: 750000 };
  for (const l of lineas) {
    const c = l.split(",");
    ins.run(...c);
    pago.run(c[0], c[2], PRECIOS[c[2]], c[3]);
  }
}

if (process.argv.includes("--init")) {
  const db = await abrirDb();
  console.log("Base lista en", DB_PATH, "- socios:", db.prepare("SELECT COUNT(*) n FROM socios").get().n);
}
