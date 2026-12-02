// CLI para n8n (nodo Execute Command): node cli.js <herramienta> [args...]  -> imprime JSON
import { abrirDb } from "./db.js";
import { crearServicio } from "./logic.js";
const [, , fn, ...args] = process.argv;
const svc = crearServicio(await abrirDb());
if (!svc[fn]) { console.error("Herramienta desconocida: " + fn); process.exit(1); }
console.log(JSON.stringify(svc[fn](...args.map((a) => (/^\d{1,3}$/.test(a) ? Number(a) : a)))));
