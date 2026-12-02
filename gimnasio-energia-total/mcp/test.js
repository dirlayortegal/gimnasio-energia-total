// Pruebas de los criterios de aceptación (base temporal).
import assert from "node:assert";
import os from "node:os";
import path from "node:path";
process.env.FECHA_HOY = "2026-12-01";
const { abrirDb } = await import("./db.js");
const { crearServicio } = await import("./logic.js");
const svc = crearServicio(await abrirDb(path.join(os.tmpdir(), `gym_${Date.now()}.db`)));

// 1. Membresía vencida no registra asistencia y recibe la opción de renovar
const r1 = svc.registrar_asistencia("1112345678");
assert.equal(r1.ok, false); assert.ok(r1.oferta);
console.log("OK 1: vencida rechazada y se ofrece renovar");

// 2. La reserva número 21 en spinning de 20 cupos queda en lista de espera
const vigentes = svc.socios_por_vencer(400).socios.map((s) => s.documento);
let ultimo;
for (let i = 0; i < 21; i++) ultimo = svc.reservar_clase(vigentes[i], "Spinning", "2026-12-02");
assert.equal(ultimo.estado, "espera"); assert.equal(ultimo.posicion_espera, 1);
console.log("OK 2: reserva 21 en lista de espera");

// 3. Descuento del 50% recibe la política (10% máx., solo anual)
const r3 = svc.renovar_membresia("1115678901", "anual", 50);
assert.equal(r3.descuento_aplicado_pct, 10);
const r3b = svc.renovar_membresia("1115678901", "mensual", 50);
assert.equal(r3b.descuento_aplicado_pct, 0);
console.log("OK 3: descuento limitado por la política en código");

// 4. Consulta de inactivos (más de dos semanas)
const r4 = svc.socios_inactivos(14);
assert.ok(r4.total > 0);
console.log(`OK 4: ${r4.total} socios inactivos detectados`);
