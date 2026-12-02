# Herramientas MCP

| Herramienta | Qué hace | Validación |
|---|---|---|
| `buscar_socio(consulta)` | Ficha del socio y su plan | No devuelve teléfono |
| `estado_membresia(documento)` | Vigente o vencida y días restantes | Documento 6–12 dígitos |
| `registrar_asistencia(documento)` | Registra el ingreso si está vigente | Rechaza vencidas y ofrece renovar |
| `renovar_membresia(documento, plan, descuento_pct?)` | Renueva y calcula vencimiento | Descuento limitado en código: máx. 10 % y solo anual |
| `socios_por_vencer(dias)` | Socios que vencen en los próximos días | dias entre 0 y 60 |
| `socios_inactivos(dias=14)` | Socios sin asistir más de N días | dias entre 1 y 365 |
| `reservar_clase(documento, clase, fecha)` | Reserva o lista de espera | Exige membresía vigente |
| `politica_descuentos()` | Política vigente (solo lectura) | — |
| `indicadores()` | Renovación, activos/inactivos, franjas, ingresos | — |
