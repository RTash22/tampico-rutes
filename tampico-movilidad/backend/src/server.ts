/**
 * Tampico Movilidad — Backend API Server
 *
 * Endpoints:
 *   GET /api/state          — Full simulation state (buses + routes)
 *   GET /api/buses          — All bus positions (for polling)
 *   GET /api/routes         — All routes with paths
 *   GET /api/routes/:id     — Single route detail
 *   GET /api/routes/:id/buses — Buses on a specific route
 *   GET /api/stats          — Fleet statistics
 */

import express from 'express';
import cors from 'cors';
import { FleetSimulator } from './simulator';

const app = express();
const PORT = parseInt(process.env.PORT || '3001', 10);

// CORS for React Native / Expo
app.use(cors());
app.use(express.json());

// Initialize simulator
const simulator = new FleetSimulator();
simulator.start(1000); // tick every 1 second

console.log(`\n🌐 Starting API server on port ${PORT}...\n`);

// ── Endpoints ──────────────────────────────────────────────────────────────────

// Full state (buses + routes + time)
app.get('/api/state', (_req, res) => {
  const state = simulator.getState();
  res.json(state);
});

// All buses (lightweight — for frequent polling)
app.get('/api/buses', (_req, res) => {
  res.json({
    time: new Date().toISOString(),
    buses: simulator.getBuses(),
  });
});

// All routes with paths
app.get('/api/routes', (_req, res) => {
  const routes = simulator.getRoutes().map(r => ({
    id: r.id,
    name: r.name,
    shortName: r.shortName,
    color: r.color,
    estimatedDuration: r.estimatedDuration,
    distance: r.distance,
    busCount: r.busCount,
    isActive: r.isActive,
    stops: r.stops,
    forwardPath: r.forwardPath,
    returnPath: r.returnPath,
  }));
  res.json({ routes });
});

// Single route
app.get('/api/routes/:id', (req, res) => {
  const route = simulator.getRoutes().find(r => r.id === req.params.id);
  if (!route) {
    return res.status(404).json({ error: 'Route not found' });
  }
  const buses = simulator.getBusesByRoute(route.id);
  res.json({ route, buses });
});

// Buses on a specific route
app.get('/api/routes/:id/buses', (req, res) => {
  const buses = simulator.getBusesByRoute(req.params.id);
  res.json({ buses });
});

// Fleet stats
app.get('/api/stats', (_req, res) => {
  const buses = simulator.getBuses();
  const routes = simulator.getRoutes();

  const activeBuses = buses.filter(b => b.status === 'active' || b.status === 'at_stop');
  const totalPassengers = buses.reduce((s, b) => s + b.passengers, 0);
  const avgSpeed = buses.length > 0
    ? Math.round(buses.reduce((s, b) => s + b.speed, 0) / buses.length)
    : 0;
  const avgOccupancy = buses.length > 0
    ? Math.round((totalPassengers / (buses.length * 45)) * 100)
    : 0;

  const routeStats = routes.map(r => {
    const routeBuses = buses.filter(b => b.routeId === r.id);
    const rPassengers = routeBuses.reduce((s, b) => s + b.passengers, 0);
    return {
      routeId: r.id,
      routeName: r.name,
      routeShortName: r.shortName,
      color: r.color,
      activeBuses: routeBuses.filter(b => b.status !== 'idle').length,
      totalBuses: routeBuses.length,
      passengers: rPassengers,
      avgOccupancy: routeBuses.length > 0
        ? Math.round((rPassengers / (routeBuses.length * 45)) * 100)
        : 0,
    };
  });

  res.json({
    time: new Date().toISOString(),
    totalBuses: buses.length,
    activeBuses: activeBuses.length,
    totalPassengers,
    totalRoutes: routes.length,
    avgSpeed,
    avgOccupancy,
    routeStats,
  });
});

// Health check
app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok', uptime: process.uptime() });
});

// ── Start server ───────────────────────────────────────────────────────────────

app.listen(PORT, () => {
  console.log(`✅ API server running at http://localhost:${PORT}`);
  console.log(`\n📡 Endpoints:`);
  console.log(`   GET /api/state          — Full simulation state`);
  console.log(`   GET /api/buses          — All bus positions`);
  console.log(`   GET /api/routes         — All routes with paths`);
  console.log(`   GET /api/routes/:id     — Single route + buses`);
  console.log(`   GET /api/routes/:id/buses — Buses on route`);
  console.log(`   GET /api/stats          — Fleet statistics`);
  console.log(`   GET /api/health         — Health check\n`);
});

// Graceful shutdown
process.on('SIGINT', () => {
  console.log('\n🛑 Shutting down...');
  simulator.stop();
  process.exit(0);
});
