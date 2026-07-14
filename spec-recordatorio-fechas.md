# Spec — Dashboard de fechas importantes

## Objetivo

Aplicación web de una sola página (HTML/CSS/JS), sin backend, desplegada en Vercel. El usuario registra fechas importantes (cumpleaños, citas, pagos) y las visualiza organizadas por proximidad y categoría. Evidencia de aprendizaje del curso de IA: proceso de diseño y construcción asistido por IA, documentado aparte.

## Datos de cada fecha

| Campo | Tipo | Obligatorio | Notas |
|---|---|---|---|
| Nombre | texto | sí | ej. "Cumpleaños mamá" |
| Fecha | date | sí | día y mes; año opcional (para recurrentes como cumpleaños) |
| Categoría | selección | sí | Cumpleaños / Cita / Pago / Otro |
| Recurrente | booleano | no | si se repite cada año (por defecto sí para cumpleaños) |
| Nota | texto corto | no | campo libre, opcional |

## Comportamiento del dashboard

- Vista principal: tarjetas o filas ordenadas por proximidad (la fecha más cercana primero).
- Fechas pasadas (no recurrentes) se mueven a una sección aparte o se ocultan; las recurrentes ya vencidas este año recalculan automáticamente al próximo ciclo.
- Cada categoría tiene un color o ícono distintivo para lectura rápida.
- Indicador visual de urgencia: por ejemplo, "faltan 3 días" con color distinto si falta menos de una semana.
- Formulario simple para agregar/editar/eliminar una fecha, sin recargar la página.

## Persistencia

- `localStorage` del navegador. No hay cuenta de usuario ni sincronización entre dispositivos.
- Si `localStorage` está vacío (primera visita), mostrar estado vacío con invitación a agregar la primera fecha — no un dashboard en blanco sin contexto.
- Si el usuario borra caché/datos del navegador, pierde la información. Esto no se resuelve en esta versión.

## Fuera de alcance (v1)

- Notificaciones push o alertas fuera del navegador.
- Cuentas de usuario, login o multi-dispositivo.
- Backend o base de datos.
- Exportar/importar datos.

## Criterio de terminado

- Se puede agregar, editar y eliminar una fecha sin recargar la página.
- Las fechas se ordenan correctamente por proximidad, incluyendo recurrentes ya vencidas este año.
- El sitio carga y funciona en el link de Vercel sin errores de consola.
- Estado vacío y estado con datos ambos se ven intencionados, no rotos.
