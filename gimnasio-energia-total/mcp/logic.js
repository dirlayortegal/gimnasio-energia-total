// Lógica de negocio. Las reglas y políticas viven AQUÍ (código), no en el prompt del agente.
export const PLANES = {
  mensual: { dias: 30, precio: 80000 },
  trimestral: { dias: 90, precio: 210000 },
  anual: { dias: 365, precio: 750000 },
};
export const POLITICA = { descuento_max_pct: 10, aplica_solo_a: "anual" };
export const DIAS_INACTIVIDAD = 14;

const hoy = () => process.env.FECHA_HOY || new Date().toISOString().slice(0, 10);
const suma = (f, n) => { const d = new Date(f + "T12:00:00Z"); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); };
const diff = (a, b) => Math.round((new Date(a + "T12:00:00Z") - new Date(b + "T12:00:00Z")) / 864e5);

// Datos públicos de un socio: NO se expone teléfono ni nada de pagos por MCP.
const publico = (s) => s && ({ documento: s.documento, nombre: s.nombre, plan: s.plan, fecha_inicio: s.fecha_inicio, fecha_vencimiento: s.fecha_vencimiento, ultima_asistencia: s.ultima_asistencia });

export function crearServicio(db) {
  const getSocio = (doc) => db.prepare("SELECT * FROM socios WHERE documento = ?").get(String(doc).trim());

  function buscar_socio(q) {
    q = String(q).trim();
    const r = db.prepare("SELECT * FROM socios WHERE documento = ? OR nombre LIKE ? LIMIT 10").all(q, `%${q}%`);
    return { encontrados: r.length, socios: r.map(publico) };
  }

  function estado_membresia(doc) {
    const s = getSocio(doc);
    if (!s) return { encontrado: false, mensaje: "No existe un socio con ese documento." };
    const dias = diff(s.fecha_vencimiento, hoy());
    return { encontrado: true, nombre: s.nombre, plan: s.plan, vigente: dias >= 0, dias_restantes: dias, fecha_vencimiento: s.fecha_vencimiento };
  }

  function registrar_asistencia(doc, canal = "mcp") {
    const e = estado_membresia(doc);
    if (!e.encontrado) return { ok: false, mensaje: e.mensaje };
    if (!e.vigente) return { ok: false, rechazado: true, mensaje: `Ingreso rechazado: la membresía de ${e.nombre} venció hace ${-e.dias_restantes} día(s).`, oferta: "Puede renovar ahora con renovar_membresia." , precios: PLANES };
    db.prepare("INSERT INTO asistencias (documento,fecha,hora,canal) VALUES (?,?,?,?)").run(doc, hoy(), new Date().getHours(), canal);
    db.prepare("UPDATE socios SET ultima_asistencia = ? WHERE documento = ?").run(hoy(), doc);
    return { ok: true, mensaje: `Bienvenido/a ${e.nombre}. Le quedan ${e.dias_restantes} día(s).` };
  }

  function politica_descuentos() { return { ...POLITICA, nota: "Cualquier descuento fuera de esta política no puede ofrecerse." }; }

  function renovar_membresia(doc, plan, descuento_pct = 0) {
    const s = getSocio(doc);
    if (!s) return { ok: false, mensaje: "No existe un socio con ese documento." };
    if (!PLANES[plan]) return { ok: false, mensaje: "Plan inválido. Use mensual, trimestral o anual." };
    const pedido = Number(descuento_pct) || 0;
    const max = plan === POLITICA.aplica_solo_a ? POLITICA.descuento_max_pct : 0;
    const aplicado = Math.max(0, Math.min(pedido, max));
    const monto = PLANES[plan].precio * (1 - aplicado / 100);
    const base = s.fecha_vencimiento > hoy() ? s.fecha_vencimiento : hoy();
    const nueva = suma(base, PLANES[plan].dias);
    db.prepare("UPDATE socios SET plan = ?, fecha_vencimiento = ? WHERE documento = ?").run(plan, nueva, doc);
    db.prepare("INSERT INTO pagos (documento,plan,monto,descuento_pct,fecha,tipo) VALUES (?,?,?,?,?,'renovacion')").run(doc, plan, monto, aplicado, hoy());
    return { ok: true, nueva_fecha_vencimiento: nueva, descuento_solicitado_pct: pedido, descuento_aplicado_pct: aplicado, monto_a_pagar: monto,
      aviso: pedido > aplicado ? `Política: máximo ${POLITICA.descuento_max_pct}% y solo en plan anual. Se aplicó ${aplicado}%.` : undefined };
  }

  function socios_por_vencer(dias = 5) {
    const r = db.prepare("SELECT * FROM socios WHERE fecha_vencimiento BETWEEN ? AND ? ORDER BY fecha_vencimiento").all(hoy(), suma(hoy(), dias));
    return { total: r.length, socios: r.map((s) => ({ ...publico(s), dias_restantes: diff(s.fecha_vencimiento, hoy()) })) };
  }

  function socios_inactivos(dias = DIAS_INACTIVIDAD) {
    const r = db.prepare("SELECT * FROM socios WHERE ultima_asistencia < ? ORDER BY ultima_asistencia").all(suma(hoy(), -dias));
    return { umbral_dias: dias, total: r.length, socios: r.map((s) => ({ ...publico(s), dias_sin_asistir: diff(hoy(), s.ultima_asistencia) })) };
  }

  function reservar_clase(doc, clase, fecha) {
    const e = estado_membresia(doc);
    if (!e.encontrado) return { ok: false, mensaje: e.mensaje };
    if (!e.vigente) return { ok: false, mensaje: "Membresía vencida: renueve para reservar." };
    const c = db.prepare("SELECT * FROM clases WHERE nombre LIKE ?").get(clase);
    if (!c) return { ok: false, mensaje: "Clase no encontrada." };
    if (db.prepare("SELECT 1 FROM reservas WHERE documento=? AND clase_id=? AND fecha=?").get(doc, c.id, fecha)) return { ok: false, mensaje: "El socio ya tiene reserva o está en espera." };
    const n = db.prepare("SELECT COUNT(*) n FROM reservas WHERE clase_id=? AND fecha=? AND estado='confirmada'").get(c.id, fecha).n;
    const estado = n < c.cupo ? "confirmada" : "espera";
    db.prepare("INSERT INTO reservas (documento,clase_id,fecha,estado) VALUES (?,?,?,?)").run(doc, c.id, fecha, estado);
    if (estado === "confirmada") return { ok: true, estado, numero_reserva: n + 1, cupo: c.cupo, mensaje: `Reserva #${n + 1} confirmada en ${c.nombre}.` };
    const pos = db.prepare("SELECT COUNT(*) n FROM reservas WHERE clase_id=? AND fecha=? AND estado='espera'").get(c.id, fecha).n;
    return { ok: true, estado, posicion_espera: pos, cupo: c.cupo, mensaje: `Cupo lleno (${c.cupo}). Quedó en lista de espera, posición ${pos}.` };
  }

  function indicadores() {
    const ren = db.prepare("SELECT COUNT(*) n FROM pagos WHERE tipo='renovacion'").get().n;
    const ven = db.prepare("SELECT COUNT(*) n FROM socios WHERE fecha_vencimiento < ?").get(hoy()).n;
    const tot = db.prepare("SELECT COUNT(*) n FROM socios").get().n;
    const ina = socios_inactivos().total;
    return { tasa_renovacion_pct: ren + ven ? Math.round((100 * ren) / (ren + ven)) : 0, socios_activos: tot - ina, socios_inactivos: ina,
      ingresos_por_plan: db.prepare("SELECT plan, SUM(monto) ingresos FROM pagos GROUP BY plan").all(),
      asistencia_por_franja: db.prepare("SELECT CASE WHEN hora<12 THEN 'manana' WHEN hora<18 THEN 'tarde' ELSE 'noche' END franja, COUNT(*) ingresos FROM asistencias GROUP BY franja").all() };
  }

  return { buscar_socio, estado_membresia, registrar_asistencia, renovar_membresia, socios_por_vencer, socios_inactivos, reservar_clase, politica_descuentos, indicadores };
}
