-- Actualizacion v1.1.0: agrega la fecha de ingreso sin borrar los datos existentes.
USE resigest;
ALTER TABLE residente
    ADD COLUMN IF NOT EXISTS fecha_ingreso DATE NOT NULL DEFAULT '2026-01-15' AFTER estado;
