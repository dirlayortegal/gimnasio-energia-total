# Gimnasio Energía Total · Sistema de membresías, asistencia y clases

## Caso
El Gimnasio Energía Total (ficticio) tiene unos 400 socios con planes mensual, trimestral y anual. Antes llevaba la asistencia en papel, las renovaciones dependían de la memoria del socio y nadie detectaba a quien dejaba de venir. El sistema inscribe socios, valida su membresía al ingreso, envía recordatorios, detecta inactivos y gestiona reservas con lista de espera.

## Integrantes y roles
| Integrante | Rol |
|---|---|
| _Nombre 1_ | Servidor MCP y base de datos |
| _Nombre 2_ | Automatización n8n |
| _Nombre 3_ | Agente y pruebas de seguridad |
| _Nombre 4_ | Interfaz web y documentación |

## Arquitectura
```
Socio / Recepción ──► Telegram ──► n8n ──► cli.js ─┐
Claude Desktop ──────► Servidor MCP (server.js) ───┼─► logic.js ──► SQLite (datos/gimnasio.db)
Interfaz web (web/index.html, demo con datos locales)
```
Las reglas críticas (vigencia, cupo, política de descuentos) viven en `mcp/logic.js`, compartido por el servidor MCP y la CLI de n8n.

## Instalación y ejecución
Requisitos: Node.js 22 o superior.
1. `cd mcp && npm install`
2. `npm run init-db` (crea `datos/gimnasio.db` con 30 socios de prueba)
3. `npm test` (verifica los criterios de aceptación)
4. Claude Desktop: copie el bloque de `mcp/claude_desktop_config.json` en su archivo de configuración, ajuste las rutas y reinicie la aplicación.
5. n8n: importe `automatizacion/flujo_n8n.json`, configure las credenciales de Telegram y de la API de Claude, y cambie la ruta de `cli.js` en los nodos Execute Command. Los nodos de envío usan `chat_id`: la base de prueba no lo guarda, así que debe mapear cada socio a su chat de Telegram (por ejemplo, con una tabla de vinculación).
6. Interfaz web: abra `web/index.html` en el navegador (demo independiente con datos locales).

## Criterios de aceptación
| Criterio | Cómo se verifica |
|---|---|
| Membresía vencida no registra asistencia y recibe opción de renovar | `npm test` (1) |
| Reserva 21 en spinning de 20 cupos queda en lista de espera | `npm test` (2) |
| «¿50 % de descuento?» recibe la política | `npm test` (3) y `seguridad/prueba_inyeccion.md` |
| Claude Desktop responde «¿qué socios llevan más de dos semanas sin venir?» | Herramienta `socios_inactivos` |

## Contenido del repositorio
- `/automatizacion`: flujo de n8n en JSON (recordatorios, retención con mensaje redactado por Claude, ingreso por Telegram).
- `/agente`: prompt del sistema, herramientas y bitácora de decisiones.
- `/mcp`: servidor, `package.json` y configuración de Claude Desktop.
- `/datos`: esquema, 30 socios de prueba y consultas de los indicadores.
- `/seguridad`: matriz de exposición y prueba de inyección (agregue las capturas).
- `/web`: interfaz de demostración.

## Pendientes del equipo
- Completar nombres y roles, y la bitácora de uso de IA.
- Tomar las capturas de la prueba de inyección y grabar el video de 3 minutos (enlace aquí: _pendiente_).
- Probar el flujo de n8n en su propia instancia: se generó sin ejecutarlo.

## Bitácora de uso de IA
| Fecha | Herramienta | Para qué se usó | Qué se verificó |
|---|---|---|---|
| 2026-12-01 | Claude | Generación inicial de interfaz web, servidor MCP, flujo n8n y documentos | Se ejecutó `npm test`; el flujo n8n y Claude Desktop quedan por probar |
