# Matriz de exposición de datos

| Dato | Base de datos | Herramientas MCP | n8n | Notas |
|---|---|---|---|---|
| Documento, nombre, plan | Sí | Sí | Sí | Necesarios para operar |
| Fechas de membresía y asistencia | Sí | Sí | Sí | |
| Teléfono | Sí | **No** | Sí (solo envío de mensajes) | Mínimo privilegio |
| Datos de pago (tarjeta, cuenta) | **No existen** | **No** | **No** | Se cobra en recepción |
| Monto y tipo de pago | Sí (tabla `pagos`) | Solo agregados en `indicadores` | No | |
| Política de descuentos | Código | Solo lectura | No | Máx. 10 % en anual |

## Controles
- Validación de entradas con `zod` (documento 6–12 dígitos, plan en lista cerrada, fecha AAAA-MM-DD).
- Consultas SQL parametrizadas (sin concatenar entradas).
- Reglas críticas (vigencia, cupo, descuento) en código, no en el prompt.
