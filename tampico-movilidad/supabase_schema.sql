-- ============================================================================
-- TAMPICO MOVILIDAD INTELIGENTE — Supabase Database Schema
-- ============================================================================
-- Run this SQL in Supabase SQL Editor (Dashboard → SQL Editor → New Query)
-- ============================================================================

-- ── Extensions ─────────────────────────────────────────────────────────────────

CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "postgis";  -- Para coordenadas geográficas


-- ============================================================================
-- 1. RUTAS (routes)
-- ============================================================================

CREATE TABLE IF NOT EXISTS routes (
  id            TEXT PRIMARY KEY,
  name          TEXT NOT NULL,
  short_name    TEXT NOT NULL,
  color         TEXT NOT NULL DEFAULT '#00B4D8',
  estimated_duration INTEGER NOT NULL DEFAULT 30,   -- minutos
  distance      NUMERIC(6,2) NOT NULL DEFAULT 0,    -- km
  bus_count     INTEGER NOT NULL DEFAULT 2,
  is_active     BOOLEAN NOT NULL DEFAULT TRUE,
  forward_path  JSONB NOT NULL DEFAULT '[]'::jsonb,  -- [[lat,lng], ...]
  return_path   JSONB NOT NULL DEFAULT '[]'::jsonb,  -- [[lat,lng], ...]
  created_at    TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at    TIMESTAMPTZ NOT NULL DEFAULT now()
);

COMMENT ON TABLE routes IS 'Rutas de transporte público de Tampico';
COMMENT ON COLUMN routes.forward_path IS 'Array de coordenadas [lat,lng] del recorrido de ida';
COMMENT ON COLUMN routes.return_path IS 'Array de coordenadas [lat,lng] del recorrido de vuelta';


-- ============================================================================
-- 2. PARADAS (stops)
-- ============================================================================

CREATE TABLE IF NOT EXISTS stops (
  id            TEXT PRIMARY KEY,
  route_id      TEXT NOT NULL REFERENCES routes(id) ON DELETE CASCADE,
  name          TEXT NOT NULL,
  lat           NUMERIC(10,7) NOT NULL,
  lng           NUMERIC(10,7) NOT NULL,
  stop_order    INTEGER NOT NULL DEFAULT 0,
  estimated_wait_time INTEGER DEFAULT 5,  -- minutos promedio de espera
  is_active     BOOLEAN NOT NULL DEFAULT TRUE,
  created_at    TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX idx_stops_route_id ON stops(route_id);
CREATE INDEX idx_stops_order ON stops(route_id, stop_order);

COMMENT ON TABLE stops IS 'Paradas de cada ruta con coordenadas y orden';


-- ============================================================================
-- 3. AUTOBUSES / UNIDADES (buses)
-- ============================================================================

CREATE TYPE bus_status AS ENUM ('active', 'idle', 'at_stop', 'maintenance', 'out_of_service');
CREATE TYPE bus_direction AS ENUM ('forward', 'return');

CREATE TABLE IF NOT EXISTS buses (
  id              TEXT PRIMARY KEY,
  route_id        TEXT NOT NULL REFERENCES routes(id) ON DELETE CASCADE,
  driver_name     TEXT NOT NULL DEFAULT '',
  lat             NUMERIC(10,7) NOT NULL DEFAULT 0,
  lng             NUMERIC(10,7) NOT NULL DEFAULT 0,
  heading         NUMERIC(6,2) NOT NULL DEFAULT 0,
  speed           NUMERIC(5,1) NOT NULL DEFAULT 0,       -- km/h
  passengers      INTEGER NOT NULL DEFAULT 0,
  capacity        INTEGER NOT NULL DEFAULT 45,
  status          bus_status NOT NULL DEFAULT 'active',
  direction       bus_direction NOT NULL DEFAULT 'forward',
  next_stop       TEXT DEFAULT '',
  eta             INTEGER DEFAULT 0,                      -- minutos al próximo stop
  progress        NUMERIC(5,3) NOT NULL DEFAULT 0,        -- 0.000 - 1.000
  last_updated    TIMESTAMPTZ NOT NULL DEFAULT now(),
  created_at      TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX idx_buses_route_id ON buses(route_id);
CREATE INDEX idx_buses_status ON buses(status);
CREATE INDEX idx_buses_last_updated ON buses(last_updated);

COMMENT ON TABLE buses IS 'Estado en tiempo real de cada unidad de transporte';


-- ============================================================================
-- 4. ALERTAS (alerts)
-- ============================================================================

CREATE TYPE alert_type AS ENUM ('delay', 'detour', 'suspension', 'info');
CREATE TYPE alert_severity AS ENUM ('low', 'medium', 'high');

CREATE TABLE IF NOT EXISTS alerts (
  id            UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  type          alert_type NOT NULL DEFAULT 'info',
  title         TEXT NOT NULL,
  message       TEXT NOT NULL,
  route_id      TEXT REFERENCES routes(id) ON DELETE SET NULL,
  severity      alert_severity NOT NULL DEFAULT 'low',
  is_active     BOOLEAN NOT NULL DEFAULT TRUE,
  created_at    TIMESTAMPTZ NOT NULL DEFAULT now(),
  expires_at    TIMESTAMPTZ
);

CREATE INDEX idx_alerts_route_id ON alerts(route_id);
CREATE INDEX idx_alerts_active ON alerts(is_active, created_at DESC);

COMMENT ON TABLE alerts IS 'Alertas de servicio (retrasos, desvíos, suspensiones, info)';


-- ============================================================================
-- 5. USUARIOS (users / profiles)
-- ============================================================================
-- Usa auth.users de Supabase para la autenticación.
-- Esta tabla extiende el perfil público.

CREATE TABLE IF NOT EXISTS profiles (
  id            UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  name          TEXT NOT NULL DEFAULT '',
  email         TEXT NOT NULL DEFAULT '',
  avatar_url    TEXT,
  phone         TEXT,
  created_at    TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at    TIMESTAMPTZ NOT NULL DEFAULT now()
);

COMMENT ON TABLE profiles IS 'Perfil público de cada usuario registrado';


-- ============================================================================
-- 6. RUTAS FAVORITAS (favorite_routes)
-- ============================================================================

CREATE TABLE IF NOT EXISTS favorite_routes (
  id                UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id           UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  label             TEXT,
  origin            TEXT NOT NULL,
  destination       TEXT NOT NULL,
  origin_lat        NUMERIC(10,7) NOT NULL,
  origin_lng        NUMERIC(10,7) NOT NULL,
  destination_lat   NUMERIC(10,7) NOT NULL,
  destination_lng   NUMERIC(10,7) NOT NULL,
  created_at        TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX idx_favorites_user_id ON favorite_routes(user_id);

COMMENT ON TABLE favorite_routes IS 'Rutas favoritas guardadas por el usuario';


-- ============================================================================
-- 7. HISTORIAL DE VIAJES (trips)
-- ============================================================================

CREATE TABLE IF NOT EXISTS trips (
  id            UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id       UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  route_id      TEXT REFERENCES routes(id) ON DELETE SET NULL,
  origin        TEXT NOT NULL,
  destination   TEXT NOT NULL,
  origin_lat    NUMERIC(10,7),
  origin_lng    NUMERIC(10,7),
  dest_lat      NUMERIC(10,7),
  dest_lng      NUMERIC(10,7),
  duration      INTEGER,        -- minutos
  distance      NUMERIC(6,2),   -- km
  fare          NUMERIC(6,2),   -- costo en MXN
  rating        INTEGER CHECK (rating >= 1 AND rating <= 5),
  started_at    TIMESTAMPTZ NOT NULL DEFAULT now(),
  ended_at      TIMESTAMPTZ,
  created_at    TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX idx_trips_user_id ON trips(user_id, created_at DESC);
CREATE INDEX idx_trips_route_id ON trips(route_id);

COMMENT ON TABLE trips IS 'Historial de viajes realizados por cada usuario';


-- ============================================================================
-- 8. RESULTADOS DE BÚSQUEDA DE VIAJE (trip_results) — cache opcional
-- ============================================================================

CREATE TABLE IF NOT EXISTS trip_results (
  id                UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id           UUID REFERENCES profiles(id) ON DELETE SET NULL,
  origin_name       TEXT NOT NULL,
  destination_name  TEXT NOT NULL,
  origin_lat        NUMERIC(10,7) NOT NULL,
  origin_lng        NUMERIC(10,7) NOT NULL,
  dest_lat          NUMERIC(10,7) NOT NULL,
  dest_lng          NUMERIC(10,7) NOT NULL,
  total_duration    INTEGER NOT NULL,       -- minutos
  total_distance    NUMERIC(6,2) NOT NULL,  -- km
  walking_distance  INTEGER DEFAULT 0,      -- metros
  transfers         INTEGER DEFAULT 0,
  departure_time    TIMESTAMPTZ NOT NULL,
  arrival_time      TIMESTAMPTZ NOT NULL,
  is_best           BOOLEAN DEFAULT FALSE,
  route_segments    JSONB NOT NULL DEFAULT '[]'::jsonb,  -- Array de segmentos
  created_at        TIMESTAMPTZ NOT NULL DEFAULT now()
);

COMMENT ON TABLE trip_results IS 'Resultados de planificación de viaje (segmentos multi-ruta)';
COMMENT ON COLUMN trip_results.route_segments IS 'JSON: [{route_id, route_name, route_color, boarding_stop, alighting_stop, duration, wait_time, type}]';


-- ============================================================================
-- 9. ESTADÍSTICAS DE FLOTA (fleet_stats) — snapshot periódico
-- ============================================================================

CREATE TABLE IF NOT EXISTS fleet_stats (
  id                UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  total_buses       INTEGER NOT NULL DEFAULT 0,
  active_buses      INTEGER NOT NULL DEFAULT 0,
  total_passengers  INTEGER NOT NULL DEFAULT 0,
  total_routes      INTEGER NOT NULL DEFAULT 0,
  avg_speed         NUMERIC(5,1) DEFAULT 0,
  avg_occupancy     INTEGER DEFAULT 0,      -- porcentaje
  route_stats       JSONB DEFAULT '[]'::jsonb,
  snapshot_at       TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX idx_fleet_stats_snapshot ON fleet_stats(snapshot_at DESC);

COMMENT ON TABLE fleet_stats IS 'Snapshots periódicos de estadísticas de la flota';


-- ============================================================================
-- 10. FUNCIONES AUXILIARES
-- ============================================================================

-- Auto-actualizar updated_at en cualquier tabla
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Triggers para updated_at
CREATE TRIGGER set_routes_updated_at
  BEFORE UPDATE ON routes
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER set_profiles_updated_at
  BEFORE UPDATE ON profiles
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Función para obtener estadísticas en tiempo real
CREATE OR REPLACE FUNCTION get_fleet_stats()
RETURNS JSON AS $$
DECLARE
  result JSON;
BEGIN
  SELECT json_build_object(
    'total_buses', COUNT(*),
    'active_buses', COUNT(*) FILTER (WHERE status IN ('active', 'at_stop')),
    'total_passengers', COALESCE(SUM(passengers), 0),
    'avg_speed', ROUND(COALESCE(AVG(speed), 0)::numeric, 1),
    'avg_occupancy', ROUND(
      CASE WHEN COUNT(*) > 0
        THEN (SUM(passengers)::numeric / (COUNT(*) * 45)) * 100
        ELSE 0
      END
    )
  ) INTO result
  FROM buses;
  RETURN result;
END;
$$ LANGUAGE plpgsql;

-- Función para obtener buses por ruta con info de ruta
CREATE OR REPLACE FUNCTION get_buses_with_route_info()
RETURNS TABLE (
  bus_id TEXT,
  route_id TEXT,
  route_name TEXT,
  route_short_name TEXT,
  route_color TEXT,
  driver_name TEXT,
  lat NUMERIC,
  lng NUMERIC,
  heading NUMERIC,
  speed NUMERIC,
  passengers INTEGER,
  capacity INTEGER,
  status bus_status,
  direction bus_direction,
  next_stop TEXT,
  eta INTEGER,
  progress NUMERIC,
  last_updated TIMESTAMPTZ
) AS $$
BEGIN
  RETURN QUERY
  SELECT
    b.id AS bus_id,
    b.route_id,
    r.name AS route_name,
    r.short_name AS route_short_name,
    r.color AS route_color,
    b.driver_name,
    b.lat,
    b.lng,
    b.heading,
    b.speed,
    b.passengers,
    b.capacity,
    b.status,
    b.direction,
    b.next_stop,
    b.eta,
    b.progress,
    b.last_updated
  FROM buses b
  JOIN routes r ON b.route_id = r.id
  WHERE r.is_active = TRUE
  ORDER BY b.route_id, b.id;
END;
$$ LANGUAGE plpgsql;


-- ============================================================================
-- 11. ROW LEVEL SECURITY (RLS)
-- ============================================================================

-- Habilitar RLS
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE favorite_routes ENABLE ROW LEVEL SECURITY;
ALTER TABLE trips ENABLE ROW LEVEL SECURITY;
ALTER TABLE trip_results ENABLE ROW LEVEL SECURITY;

-- Rutas, paradas, buses, alertas y stats son públicas (lectura)
ALTER TABLE routes ENABLE ROW LEVEL SECURITY;
ALTER TABLE stops ENABLE ROW LEVEL SECURITY;
ALTER TABLE buses ENABLE ROW LEVEL SECURITY;
ALTER TABLE alerts ENABLE ROW LEVEL SECURITY;
ALTER TABLE fleet_stats ENABLE ROW LEVEL SECURITY;

-- ── Políticas públicas (lectura para todos) ────────────────────────────────────

CREATE POLICY "routes_select_all" ON routes
  FOR SELECT USING (true);

CREATE POLICY "stops_select_all" ON stops
  FOR SELECT USING (true);

CREATE POLICY "buses_select_all" ON buses
  FOR SELECT USING (true);

CREATE POLICY "alerts_select_active" ON alerts
  FOR SELECT USING (is_active = true);

CREATE POLICY "fleet_stats_select_all" ON fleet_stats
  FOR SELECT USING (true);

-- ── Políticas de usuario autenticado ───────────────────────────────────────────

-- Profiles: cada usuario solo ve/edita su propio perfil
CREATE POLICY "profiles_select_own" ON profiles
  FOR SELECT USING (auth.uid() = id);

CREATE POLICY "profiles_update_own" ON profiles
  FOR UPDATE USING (auth.uid() = id);

CREATE POLICY "profiles_insert_own" ON profiles
  FOR INSERT WITH CHECK (auth.uid() = id);

-- Favoritos: cada usuario gestiona los suyos
CREATE POLICY "favorites_select_own" ON favorite_routes
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "favorites_insert_own" ON favorite_routes
  FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "favorites_delete_own" ON favorite_routes
  FOR DELETE USING (auth.uid() = user_id);

-- Trips: cada usuario ve/crea sus propios viajes
CREATE POLICY "trips_select_own" ON trips
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "trips_insert_own" ON trips
  FOR INSERT WITH CHECK (auth.uid() = user_id);

-- Trip results: cada usuario ve los suyos
CREATE POLICY "trip_results_select_own" ON trip_results
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "trip_results_insert_own" ON trip_results
  FOR INSERT WITH CHECK (auth.uid() = user_id);

-- ── Políticas para service_role (backend / simulador) ──────────────────────────
-- El service_role key bypass RLS automáticamente en Supabase.
-- Para operaciones de escritura en buses/routes/alerts/stats, usa el service_role key.


-- ============================================================================
-- 12. REALTIME — Habilitar para tablas de tiempo real
-- ============================================================================

-- Publicar cambios en tiempo real para que la app escuche
ALTER PUBLICATION supabase_realtime ADD TABLE buses;
ALTER PUBLICATION supabase_realtime ADD TABLE alerts;
ALTER PUBLICATION supabase_realtime ADD TABLE fleet_stats;


-- ============================================================================
-- 13. DATOS SEMILLA (SEED DATA) — Rutas iniciales de Tampico
-- ============================================================================

-- NOTA: Los paths (forward_path, return_path) se omiten aquí por su tamaño.
-- Debes insertar el contenido del archivo routes.json usando la API o un script.
-- A continuación se insertan las rutas básicas sin paths como ejemplo.

INSERT INTO routes (id, name, short_name, color, estimated_duration, distance, bus_count, is_active)
VALUES
  ('aguila-madero',    'Águila - Cd. Madero',        'ÁGU', '#00B4D8', 35, 2.4,  4, true),
  ('playa-miramar',    'Tampico - Playa Miramar',    'PLY', '#FF9F1C', 40, 8.5,  3, true),
  ('cascajal-uni',     'Cascajal - Universidad',     'UNI', '#06D6A0', 25, 5.0,  3, true),
  ('morelos-laguna',   'Morelos - Laguna del Carpintero', 'MOR', '#EF476F', 22, 5.5, 2, true),
  ('aeropuerto',       'Aeropuerto - Centro',        'AER', '#8338EC', 45, 10.2, 3, true),
  ('altamira-centro',  'Altamira - Centro Tampico',  'ALT', '#FF6B6B', 50, 15.0, 3, true),
  ('madero-playa',     'Cd. Madero - Playa Miramar', 'MDP', '#4ECDC4', 30, 6.8,  2, true),
  ('infonavit-centro', 'Infonavit - Centro',         'INF', '#FFD93D', 20, 4.0,  3, true)
ON CONFLICT (id) DO NOTHING;

-- Alertas de ejemplo
INSERT INTO alerts (type, title, message, route_id, severity)
VALUES
  ('delay',   'Retraso en Ruta ÁGU',       'Debido a obras viales en Av. Hidalgo, se presentan retrasos de 10 minutos.',   'aguila-madero', 'medium'),
  ('info',    'Nuevo horario Ruta AER',     'A partir de mañana, la Ruta Aeropuerto extenderá su horario hasta las 23:00 hrs.', 'aeropuerto', 'low'),
  ('detour',  'Desvío temporal Ruta UNI',   'Por evento en Plaza de la Libertad, la Ruta UNI tomará un desvío por Av. Universidad.', 'cascajal-uni', 'high')
ON CONFLICT DO NOTHING;


-- ============================================================================
-- 14. SCRIPT PARA IMPORTAR PATHS DESDE routes.json
-- ============================================================================
-- Ejecuta esto desde tu backend o usando supabase-js:
--
--   import { createClient } from '@supabase/supabase-js';
--   import routesData from './src/data/routes.json';
--
--   const supabase = createClient(SUPABASE_URL, SUPABASE_SERVICE_KEY);
--
--   for (const route of routesData) {
--     // Upsert ruta con paths
--     await supabase.from('routes').upsert({
--       id: route.id,
--       name: route.name,
--       short_name: route.shortName,
--       color: route.color,
--       estimated_duration: route.estimatedDuration,
--       distance: route.distance,
--       bus_count: route.busCount,
--       is_active: route.isActive,
--       forward_path: route.forwardPath,
--       return_path: route.returnPath,
--     });
--
--     // Insert stops
--     for (const stop of route.stops) {
--       await supabase.from('stops').upsert({
--         id: stop.id,
--         route_id: route.id,
--         name: stop.name,
--         lat: stop.lat,
--         lng: stop.lng,
--         stop_order: stop.order,
--       });
--     }
--   }
--
-- ============================================================================


-- ============================================================================
-- ¡LISTO! Tu esquema de Supabase está configurado.
-- ============================================================================
--
-- Resumen de tablas:
--   ┌─────────────────────┬──────────────────────────────────────┐
--   │ Tabla               │ Descripción                          │
--   ├─────────────────────┼──────────────────────────────────────┤
--   │ routes              │ Rutas con geometrías (paths)         │
--   │ stops               │ Paradas por ruta                     │
--   │ buses               │ Estado en tiempo real de unidades    │
--   │ alerts              │ Alertas de servicio                  │
--   │ profiles            │ Perfiles de usuario (extiende auth)  │
--   │ favorite_routes     │ Rutas favoritas del usuario          │
--   │ trips               │ Historial de viajes                  │
--   │ trip_results        │ Resultados de planificación          │
--   │ fleet_stats         │ Snapshots de estadísticas            │
--   └─────────────────────┴──────────────────────────────────────┘
--
-- Funciones:
--   • get_fleet_stats()           → Estadísticas en tiempo real
--   • get_buses_with_route_info() → Buses con datos de su ruta
--
-- Realtime habilitado en: buses, alerts, fleet_stats
-- ============================================================================
