/**
 * Seed Supabase — Importa routes.json completo (con paths y stops)
 *
 * Uso:
 *   1. Crea un archivo .env en la raíz con:
 *        SUPABASE_URL=https://tu-proyecto.supabase.co
 *        SUPABASE_SERVICE_KEY=eyJ...  (service_role key, NO la anon key)
 *
 *   2. Ejecuta:
 *        npx tsx scripts/seed_supabase.ts
 */

import { createClient } from '@supabase/supabase-js';
import * as fs from 'fs';
import * as path from 'path';

// ── Config ──────────────────────────────────────────────────────────────────

const SUPABASE_URL = process.env.SUPABASE_URL || '';
const SUPABASE_SERVICE_KEY = process.env.SUPABASE_SERVICE_KEY || '';

if (!SUPABASE_URL || !SUPABASE_SERVICE_KEY) {
  console.error('❌ Falta SUPABASE_URL o SUPABASE_SERVICE_KEY en las variables de entorno.');
  console.error('   Crea un archivo .env o exporta las variables antes de ejecutar.');
  process.exit(1);
}

const supabase = createClient(SUPABASE_URL, SUPABASE_SERVICE_KEY);

// ── Load routes.json ────────────────────────────────────────────────────────

interface RouteJSON {
  id: string;
  name: string;
  shortName: string;
  color: string;
  estimatedDuration: number;
  distance: number;
  busCount: number;
  isActive: boolean;
  stops: { id: string; name: string; lat: number; lng: number; order: number }[];
  forwardPath: [number, number][];
  returnPath: [number, number][];
}

async function seed() {
  const routesPath = path.join(__dirname, '..', 'src', 'data', 'routes.json');
  const raw = fs.readFileSync(routesPath, 'utf-8');
  const routes: RouteJSON[] = JSON.parse(raw);

  console.log(`📦 Cargando ${routes.length} rutas a Supabase...\n`);

  for (const route of routes) {
    // 1. Upsert ruta
    const { error: routeError } = await supabase.from('routes').upsert({
      id: route.id,
      name: route.name,
      short_name: route.shortName,
      color: route.color,
      estimated_duration: route.estimatedDuration,
      distance: route.distance,
      bus_count: route.busCount,
      is_active: route.isActive,
      forward_path: route.forwardPath,
      return_path: route.returnPath,
    });

    if (routeError) {
      console.error(`❌ Error en ruta ${route.id}:`, routeError.message);
      continue;
    }
    console.log(`✅ Ruta: ${route.name} (${route.id})`);

    // 2. Upsert paradas
    for (const stop of route.stops) {
      const { error: stopError } = await supabase.from('stops').upsert({
        id: stop.id,
        route_id: route.id,
        name: stop.name,
        lat: stop.lat,
        lng: stop.lng,
        stop_order: stop.order,
      });

      if (stopError) {
        console.error(`  ❌ Error en parada ${stop.id}:`, stopError.message);
      }
    }
    console.log(`   📍 ${route.stops.length} paradas insertadas`);

    // 3. Crear buses iniciales para la ruta
    for (let i = 0; i < route.busCount; i++) {
      const busId = `bus-${route.id}-${i}`;
      const startPoint = route.forwardPath[0] || [22.2331, -97.8611];

      const { error: busError } = await supabase.from('buses').upsert({
        id: busId,
        route_id: route.id,
        driver_name: `Op. ${route.shortName}-${i + 1}`,
        lat: startPoint[0],
        lng: startPoint[1],
        heading: 0,
        speed: 0,
        passengers: Math.floor(Math.random() * 20) + 5,
        capacity: 45,
        status: 'active',
        direction: i % 2 === 0 ? 'forward' : 'return',
        next_stop: route.stops[0]?.name || 'Terminal',
        eta: Math.floor(Math.random() * 10) + 1,
        progress: 0,
      });

      if (busError) {
        console.error(`  ❌ Error en bus ${busId}:`, busError.message);
      }
    }
    console.log(`   🚌 ${route.busCount} buses creados\n`);
  }

  // 4. Insertar alertas de ejemplo
  const alerts = [
    {
      type: 'delay',
      title: 'Retraso en Ruta ÁGU',
      message: 'Debido a obras viales en Av. Hidalgo, se presentan retrasos de 10 minutos.',
      route_id: 'aguila-madero',
      severity: 'medium',
    },
    {
      type: 'info',
      title: 'Nuevo horario Ruta AER',
      message: 'A partir de mañana, la Ruta Aeropuerto extenderá su horario hasta las 23:00 hrs.',
      route_id: 'aeropuerto',
      severity: 'low',
    },
    {
      type: 'detour',
      title: 'Desvío temporal Ruta UNI',
      message: 'Por evento en Plaza de la Libertad, la Ruta UNI tomará un desvío por Av. Universidad.',
      route_id: 'cascajal-uni',
      severity: 'high',
    },
  ];

  const { error: alertError } = await supabase.from('alerts').insert(alerts);
  if (alertError) {
    console.error('❌ Error insertando alertas:', alertError.message);
  } else {
    console.log('🔔 3 alertas insertadas');
  }

  console.log('\n🎉 ¡Seed completado!');
}

seed().catch(console.error);
