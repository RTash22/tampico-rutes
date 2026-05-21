/**
 * Fleet Simulation Engine — Tampico Movilidad Inteligente
 *
 * Simulates a fleet of buses moving along real road-following routes
 * in an infinite loop (forward → return → forward ...).
 *
 * Each bus moves independently at a variable speed, tracking:
 * - Current position (interpolated along the route path)
 * - Direction (forward/return)
 * - Passengers (random boarding/alighting at stops)
 * - Speed (variable, simulating traffic)
 * - Next stop + ETA
 */

import * as fs from 'fs';
import * as path from 'path';

// ── Types ──────────────────────────────────────────────────────────────────────

interface RouteData {
  id: string;
  name: string;
  shortName: string;
  color: string;
  estimatedDuration: number;
  distance: number;
  busCount: number;
  isActive: boolean;
  stops: StopData[];
  forwardPath: [number, number][]; // [lat, lng]
  returnPath: [number, number][];
}

interface StopData {
  id: string;
  name: string;
  lat: number;
  lng: number;
  order: number;
}

export interface BusState {
  id: string;
  routeId: string;
  routeName: string;
  routeShortName: string;
  routeColor: string;
  driverName: string;
  lat: number;
  lng: number;
  heading: number;
  speed: number; // km/h
  passengers: number;
  capacity: number;
  status: 'active' | 'idle' | 'at_stop';
  direction: 'forward' | 'return';
  nextStop: string;
  eta: number; // minutes to next stop
  progress: number; // 0-1, progress along current path
  lastUpdated: string;
}

export interface SimulationState {
  time: string;
  tickCount: number;
  buses: BusState[];
  routes: RouteData[];
}

// ── Simulation Engine ──────────────────────────────────────────────────────────

class Bus {
  id: string;
  routeId: string;
  routeName: string;
  routeShortName: string;
  routeColor: string;
  driverName: string;
  capacity: number = 45;
  passengers: number;
  speed: number = 0;
  status: 'active' | 'idle' | 'at_stop' = 'active';
  direction: 'forward' | 'return' = 'forward';

  // Path tracking
  private pathIndex: number = 0;
  private subProgress: number = 0; // 0-1 between current and next point
  private forwardPath: [number, number][];
  private returnPath: [number, number][];
  private stops: StopData[];
  private stopDwell: number = 0; // ticks to dwell at stop
  private targetSpeed: number = 30;

  constructor(
    id: string,
    route: RouteData,
    busIndex: number,
  ) {
    this.id = id;
    this.routeId = route.id;
    this.routeName = route.name;
    this.routeShortName = route.shortName;
    this.routeColor = route.color;
    this.driverName = `Op. ${route.shortName}-${busIndex + 1}`;
    this.forwardPath = route.forwardPath;
    this.returnPath = route.returnPath;
    this.stops = route.stops;
    this.passengers = Math.floor(Math.random() * 20) + 5;

    // Spread buses along the route initially
    const totalPoints = this.currentPath.length;
    this.pathIndex = Math.floor((busIndex / route.busCount) * totalPoints * 0.8);
    this.direction = busIndex % 2 === 0 ? 'forward' : 'return';
    this.targetSpeed = 25 + Math.random() * 20;
  }

  get currentPath(): [number, number][] {
    return this.direction === 'forward' ? this.forwardPath : this.returnPath;
  }

  get lat(): number {
    const path = this.currentPath;
    const i = Math.min(this.pathIndex, path.length - 1);
    const j = Math.min(i + 1, path.length - 1);
    return path[i][0] + (path[j][0] - path[i][0]) * this.subProgress;
  }

  get lng(): number {
    const path = this.currentPath;
    const i = Math.min(this.pathIndex, path.length - 1);
    const j = Math.min(i + 1, path.length - 1);
    return path[i][1] + (path[j][1] - path[i][1]) * this.subProgress;
  }

  get heading(): number {
    const path = this.currentPath;
    const i = Math.min(this.pathIndex, path.length - 1);
    const j = Math.min(i + 1, path.length - 1);
    if (i === j) return 0;
    const dLat = path[j][0] - path[i][0];
    const dLng = path[j][1] - path[i][1];
    return (Math.atan2(dLng, dLat) * 180) / Math.PI;
  }

  get progress(): number {
    return (this.pathIndex + this.subProgress) / Math.max(1, this.currentPath.length - 1);
  }

  get nextStop(): string {
    const stopsInDirection = this.direction === 'forward'
      ? this.stops
      : [...this.stops].reverse();
    const progress = this.progress;
    for (const stop of stopsInDirection) {
      const stopProgress = stop.order / (this.stops.length - 1);
      const adjustedProgress = this.direction === 'return' ? 1 - stopProgress : stopProgress;
      if (adjustedProgress > progress) {
        return stop.name;
      }
    }
    return stopsInDirection[stopsInDirection.length - 1]?.name ?? 'Terminal';
  }

  get eta(): number {
    const remainingProgress = 1 - this.progress;
    const remainingMinutes = this.direction === 'forward'
      ? remainingProgress * 35
      : remainingProgress * 35;
    return Math.max(1, Math.round(remainingMinutes));
  }

  tick() {
    // Handle stop dwelling
    if (this.stopDwell > 0) {
      this.stopDwell--;
      this.status = 'at_stop';
      this.speed = 0;

      // Passengers board/alight at stop
      if (this.stopDwell === 0) {
        const alighting = Math.floor(Math.random() * 5);
        const boarding = Math.floor(Math.random() * 8);
        this.passengers = Math.max(0, Math.min(this.capacity, this.passengers - alighting + boarding));
        this.status = 'active';
      }
      return;
    }

    // Variable speed (simulating traffic, stops, etc.)
    const speedVariation = (Math.random() - 0.5) * 8;
    this.targetSpeed = Math.max(10, Math.min(50, this.targetSpeed + speedVariation));
    this.speed = this.targetSpeed + (Math.random() - 0.5) * 5;

    // Move along path — advance more points per tick at higher speed
    const pointsPerTick = Math.max(1, Math.floor(this.speed / 15));
    const path = this.currentPath;

    for (let step = 0; step < pointsPerTick; step++) {
      this.subProgress += 0.3 + Math.random() * 0.4;
      if (this.subProgress >= 1) {
        this.subProgress = 0;
        this.pathIndex++;

        // Check if near a stop (random stop probability)
        if (Math.random() < 0.015 && this.stopDwell === 0) {
          this.stopDwell = 2 + Math.floor(Math.random() * 3); // 2-4 ticks at stop
          break;
        }
      }

      // Check if reached end of path → switch direction
      if (this.pathIndex >= path.length - 1) {
        this.pathIndex = 0;
        this.subProgress = 0;
        this.direction = this.direction === 'forward' ? 'return' : 'forward';

        // Terminal stop — longer dwell
        this.stopDwell = 4 + Math.floor(Math.random() * 4);
        const alighting = Math.floor(this.passengers * 0.7);
        this.passengers = Math.max(0, this.passengers - alighting);
        break;
      }
    }
  }

  toState(): BusState {
    return {
      id: this.id,
      routeId: this.routeId,
      routeName: this.routeName,
      routeShortName: this.routeShortName,
      routeColor: this.routeColor,
      driverName: this.driverName,
      lat: this.lat,
      lng: this.lng,
      heading: this.heading,
      speed: Math.round(this.speed * 10) / 10,
      passengers: this.passengers,
      capacity: this.capacity,
      status: this.status,
      direction: this.direction,
      nextStop: this.nextStop,
      eta: this.eta,
      progress: Math.round(this.progress * 1000) / 1000,
      lastUpdated: new Date().toISOString(),
    };
  }
}

export class FleetSimulator {
  private buses: Bus[] = [];
  private routes: RouteData[] = [];
  private tickCount: number = 0;
  private intervalId?: ReturnType<typeof setInterval>;

  constructor() {
    this.loadRoutes();
    this.initializeBuses();
  }

  private loadRoutes() {
    const routesPath = path.join(__dirname, '..', '..', 'src', 'data', 'routes.json');
    const raw = fs.readFileSync(routesPath, 'utf-8');
    this.routes = JSON.parse(raw);
    console.log(`📦 Loaded ${this.routes.length} routes`);
  }

  private initializeBuses() {
    this.buses = [];
    for (const route of this.routes) {
      for (let i = 0; i < route.busCount; i++) {
        const bus = new Bus(`bus-${route.id}-${i}`, route, i);
        this.buses.push(bus);
      }
    }
    console.log(`🚌 Initialized ${this.buses.length} buses`);
  }

  start(intervalMs: number = 1000) {
    console.log(`▶️  Simulation started (tick every ${intervalMs}ms)`);
    this.intervalId = setInterval(() => this.tick(), intervalMs);
  }

  stop() {
    if (this.intervalId) {
      clearInterval(this.intervalId);
      console.log('⏹  Simulation stopped');
    }
  }

  private tick() {
    this.tickCount++;
    for (const bus of this.buses) {
      bus.tick();
    }
  }

  getState(): SimulationState {
    return {
      time: new Date().toISOString(),
      tickCount: this.tickCount,
      buses: this.buses.map(b => b.toState()),
      routes: this.routes,
    };
  }

  getBuses(): BusState[] {
    return this.buses.map(b => b.toState());
  }

  getRoutes(): RouteData[] {
    return this.routes;
  }

  getBusesByRoute(routeId: string): BusState[] {
    return this.buses
      .filter(b => b.routeId === routeId)
      .map(b => b.toState());
  }
}
