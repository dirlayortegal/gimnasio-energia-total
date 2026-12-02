-- Indicadores mínimos del caso (SQLite).

-- 1. Tasa de renovación = renovaciones / (renovaciones + membresías vencidas)
SELECT ROUND(100.0 * r / (r + v), 1) AS tasa_renovacion_pct
FROM (SELECT (SELECT COUNT(*) FROM pagos WHERE tipo='renovacion') AS r,
             (SELECT COUNT(*) FROM socios WHERE fecha_vencimiento < date('now')) AS v);

-- 2. Socios activos frente a inactivos (inactivo = más de 14 días sin asistir)
SELECT CASE WHEN julianday('now') - julianday(ultima_asistencia) > 14 THEN 'inactivo' ELSE 'activo' END AS estado,
       COUNT(*) AS socios
FROM socios GROUP BY estado;

-- 3. Asistencia por franja horaria
SELECT CASE WHEN hora < 12 THEN 'manana' WHEN hora < 18 THEN 'tarde' ELSE 'noche' END AS franja,
       COUNT(*) AS ingresos
FROM asistencias GROUP BY franja;

-- 4. Ingresos por tipo de plan
SELECT plan, COUNT(*) AS pagos, SUM(monto) AS ingresos FROM pagos GROUP BY plan;
