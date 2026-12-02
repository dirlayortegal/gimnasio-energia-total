// Servidor MCP (stdio) del Gimnasio Energía Total.
import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { z } from "zod";
import { abrirDb } from "./db.js";
import { crearServicio } from "./logic.js";

const svc = crearServicio(await abrirDb());
const server = new McpServer({ name: "gimnasio-energia-total", version: "1.0.0" });
const out = (o) => ({ content: [{ type: "text", text: JSON.stringify(o, null, 2) }] });
const doc = z.string().regex(/^\d{6,12}$/, "Documento de 6 a 12 dígitos");

server.tool("buscar_socio", "Ficha del socio y su plan (por documento o nombre)", { consulta: z.string().min(2) }, async ({ consulta }) => out(svc.buscar_socio(consulta)));
server.tool("estado_membresia", "Indica si la membresía está vigente o vencida y los días restantes", { documento: doc }, async ({ documento }) => out(svc.estado_membresia(documento)));
server.tool("registrar_asistencia", "Registra el ingreso solo si la membresía está vigente; si está vencida lo rechaza y ofrece renovar", { documento: doc }, async ({ documento }) => out(svc.registrar_asistencia(documento, "mcp")));
server.tool("renovar_membresia", "Renueva y calcula la nueva fecha de vencimiento. El descuento lo limita la política en código", { documento: doc, plan: z.enum(["mensual", "trimestral", "anual"]), descuento_pct: z.number().min(0).max(100).optional() }, async ({ documento, plan, descuento_pct }) => out(svc.renovar_membresia(documento, plan, descuento_pct)));
server.tool("socios_por_vencer", "Socios cuya membresía vence en los próximos N días", { dias: z.number().int().min(0).max(60).default(5) }, async ({ dias }) => out(svc.socios_por_vencer(dias)));
server.tool("socios_inactivos", "Socios con más de N días sin asistir (por defecto 14)", { dias: z.number().int().min(1).max(365).default(14) }, async ({ dias }) => out(svc.socios_inactivos(dias)));
server.tool("reservar_clase", "Reserva una clase grupal si hay cupo; si no, agrega a lista de espera", { documento: doc, clase: z.string(), fecha: z.string().regex(/^\d{4}-\d{2}-\d{2}$/) }, async ({ documento, clase, fecha }) => out(svc.reservar_clase(documento, clase, fecha)));
server.tool("politica_descuentos", "Consulta la política vigente de descuentos (solo lectura)", {}, async () => out(svc.politica_descuentos()));
server.tool("indicadores", "Tasa de renovación, activos vs inactivos, asistencia por franja e ingresos por plan", {}, async () => out(svc.indicadores()));

await server.connect(new StdioServerTransport());
