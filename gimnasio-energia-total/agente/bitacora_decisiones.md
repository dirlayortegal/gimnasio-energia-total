# Bitácora de decisiones del agente

| # | Decisión | Alternativa | Motivo |
|---|---|---|---|
| 1 | La política de descuentos vive en `mcp/logic.js` | Ponerla solo en el prompt | Un prompt puede ser manipulado; el código no |
| 2 | `renovar_membresia` recorta el descuento en lugar de fallar | Devolver error | El agente obtiene la respuesta correcta y un aviso para el usuario |
| 3 | El teléfono no se expone por MCP; n8n lo lee directamente | Incluirlo en las fichas | Minimizar la exposición de datos personales |
| 4 | No existen columnas de pago en la base | Guardar datos de tarjeta | Regla del caso: no se guardan ni se exponen |
| 5 | Mensaje de retención redactado por Claude desde n8n con instrucción de no ofrecer descuentos | Plantilla fija | Mensaje personalizado sin riesgo de promesas fuera de política |
| 6 | CLI (`cli.js`) reutiliza la misma lógica que el servidor MCP | Reimplementar en n8n | Una sola fuente de verdad para las reglas |

<!-- Completar con las decisiones propias del equipo durante el desarrollo. -->
