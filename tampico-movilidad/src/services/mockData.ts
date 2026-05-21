// Mock data service — simulates backend data for Tampico Movilidad
import { Route, Stop, TransportUnit, TripResult, Alert, Trip, FavoriteRoute, Coordinates } from '../types';

// Tampico center coordinates
const TAMPICO_CENTER: Coordinates = { latitude: 22.2331, longitude: -97.8611 };

// Real routes of Tampico
export const MOCK_ROUTES: Route[] = [
  {
    id: 'r1',
    name: 'Ruta 1 — Centro / Altamira',
    shortName: 'R1',
    color: '#00B4D8',
    stops: [],
    path: [
      { latitude: 22.2331, longitude: -97.8611 },
      { latitude: 22.2350, longitude: -97.8580 },
      { latitude: 22.2380, longitude: -97.8540 },
      { latitude: 22.2410, longitude: -97.8500 },
      { latitude: 22.2450, longitude: -97.8460 },
      { latitude: 22.2490, longitude: -97.8420 },
      { latitude: 22.2530, longitude: -97.8380 },
      { latitude: 22.2575, longitude: -97.8340 },
    ],
    estimatedDuration: 35,
    distance: 8.5,
    isActive: true,
  },
  {
    id: 'r2',
    name: 'Ruta 2 — Centro / Miramar',
    shortName: 'R2',
    color: '#FF9F1C',
    stops: [],
    path: [
      { latitude: 22.2331, longitude: -97.8611 },
      { latitude: 22.2310, longitude: -97.8570 },
      { latitude: 22.2285, longitude: -97.8530 },
      { latitude: 22.2260, longitude: -97.8490 },
      { latitude: 22.2240, longitude: -97.8440 },
      { latitude: 22.2220, longitude: -97.8390 },
    ],
    estimatedDuration: 25,
    distance: 6.2,
    isActive: true,
  },
  {
    id: 'r3',
    name: 'Ruta 3 — Cascajal / Universidad',
    shortName: 'R3',
    color: '#06D6A0',
    stops: [],
    path: [
      { latitude: 22.2280, longitude: -97.8700 },
      { latitude: 22.2300, longitude: -97.8660 },
      { latitude: 22.2331, longitude: -97.8611 },
      { latitude: 22.2360, longitude: -97.8570 },
      { latitude: 22.2400, longitude: -97.8530 },
    ],
    estimatedDuration: 20,
    distance: 5.0,
    isActive: true,
  },
  {
    id: 'r4',
    name: 'Ruta 4 — Morelos / Laguna',
    shortName: 'R4',
    color: '#EF476F',
    stops: [],
    path: [
      { latitude: 22.2400, longitude: -97.8700 },
      { latitude: 22.2370, longitude: -97.8660 },
      { latitude: 22.2340, longitude: -97.8620 },
      { latitude: 22.2310, longitude: -97.8580 },
      { latitude: 22.2280, longitude: -97.8540 },
    ],
    estimatedDuration: 22,
    distance: 5.5,
    isActive: true,
  },
  {
    id: 'r5',
    name: 'Ruta 5 — Aeropuerto / Centro',
    shortName: 'R5',
    color: '#8338EC',
    stops: [],
    path: [
      { latitude: 22.2950, longitude: -97.8650 },
      { latitude: 22.2850, longitude: -97.8630 },
      { latitude: 22.2750, longitude: -97.8620 },
      { latitude: 22.2650, longitude: -97.8615 },
      { latitude: 22.2550, longitude: -97.8612 },
      { latitude: 22.2450, longitude: -97.8611 },
      { latitude: 22.2331, longitude: -97.8611 },
    ],
    estimatedDuration: 40,
    distance: 10.2,
    isActive: true,
  },
];

// Generate stops for each route
MOCK_ROUTES.forEach((route) => {
  route.stops = route.path.map((coord, i) => ({
    id: `${route.id}-s${i}`,
    name: i === 0
      ? `Terminal ${route.shortName}`
      : i === route.path.length - 1
      ? `Destino ${route.shortName}`
      : `Parada ${route.shortName}-${i}`,
    coordinates: coord,
    routeIds: [route.id],
    estimatedWaitTime: Math.floor(Math.random() * 10) + 3,
  }));
});

// Generate mock transport units
let unitCounter = 0;
export const generateUnits = (): TransportUnit[] => {
  unitCounter++;
  const units: TransportUnit[] = [];
  
  MOCK_ROUTES.forEach((route) => {
    const numUnits = route.id === 'r1' ? 4 : route.id === 'r5' ? 3 : 2;
    for (let i = 0; i < numUnits; i++) {
      const pathIndex = (unitCounter + i * 3) % route.path.length;
      const nextIndex = (pathIndex + 1) % route.path.length;
      const progress = (unitCounter % 20) / 20;
      
      const lat = route.path[pathIndex].latitude + 
        (route.path[nextIndex].latitude - route.path[pathIndex].latitude) * progress;
      const lng = route.path[pathIndex].longitude + 
        (route.path[nextIndex].longitude - route.path[pathIndex].longitude) * progress;
      
      units.push({
        id: `u-${route.id}-${i}`,
        routeId: route.id,
        routeName: route.name,
        driverName: `Operador ${route.shortName}-${i + 1}`,
        coordinates: { latitude: lat, longitude: lng },
        heading: Math.atan2(
          route.path[nextIndex].longitude - route.path[pathIndex].longitude,
          route.path[nextIndex].latitude - route.path[pathIndex].latitude,
        ) * (180 / Math.PI),
        speed: 20 + Math.random() * 25,
        passengers: Math.floor(Math.random() * 35) + 5,
        capacity: 45,
        status: Math.random() > 0.1 ? 'active' : 'idle',
        eta: Math.floor(Math.random() * 15) + 1,
        nextStop: route.stops[Math.min(pathIndex + 1, route.stops.length - 1)]?.name,
        lastUpdated: new Date(),
      });
    }
  });
  
  return units;
};

export const MOCK_ALERTS: Alert[] = [
  {
    id: 'a1',
    type: 'delay',
    title: 'Retraso en Ruta 1',
    message: 'Debido a obras viales en Av. Hidalgo, se presentan retrasos de 10 minutos en la Ruta 1.',
    routeId: 'r1',
    severity: 'medium',
    createdAt: new Date(Date.now() - 3600000),
  },
  {
    id: 'a2',
    type: 'info',
    title: 'Nuevo horario Ruta 5',
    message: 'A partir de mañana, la Ruta 5 extenderá su horario hasta las 23:00 hrs.',
    routeId: 'r5',
    severity: 'low',
    createdAt: new Date(Date.now() - 7200000),
  },
  {
    id: 'a3',
    type: 'detour',
    title: 'Desvío temporal Ruta 3',
    message: 'Por evento en Plaza de la Libertad, la Ruta 3 tomará un desvío por Av. Universidad.',
    routeId: 'r3',
    severity: 'high',
    createdAt: new Date(Date.now() - 1800000),
  },
];

export const MOCK_TRIP_HISTORY: Trip[] = [
  {
    id: 't1',
    date: new Date(Date.now() - 86400000),
    origin: 'Centro Histórico',
    destination: 'Plaza Crystal',
    route: 'Ruta 1',
    duration: 25,
    distance: 5.3,
  },
  {
    id: 't2',
    date: new Date(Date.now() - 172800000),
    origin: 'Universidad',
    destination: 'Playa Miramar',
    route: 'Ruta 2',
    duration: 35,
    distance: 8.1,
  },
  {
    id: 't3',
    date: new Date(Date.now() - 259200000),
    origin: 'Cascajal',
    destination: 'Centro',
    route: 'Ruta 3',
    duration: 18,
    distance: 4.2,
  },
];

export const MOCK_FAVORITES: FavoriteRoute[] = [
  {
    id: 'f1',
    origin: 'Casa',
    destination: 'Trabajo',
    originCoords: { latitude: 22.2350, longitude: -97.8580 },
    destinationCoords: { latitude: 22.2450, longitude: -97.8460 },
    label: 'Casa → Trabajo',
  },
  {
    id: 'f2',
    origin: 'Centro',
    destination: 'Universidad',
    originCoords: { latitude: 22.2331, longitude: -97.8611 },
    destinationCoords: { latitude: 22.2400, longitude: -97.8530 },
    label: 'Centro → Universidad',
  },
];

export const generateTripResults = (): TripResult[] => {
  const now = new Date();
  return [
    {
      id: 'tr1',
      routes: [
        {
          routeId: 'r1',
          routeName: 'Ruta 1',
          routeColor: '#00B4D8',
          boardingStop: MOCK_ROUTES[0].stops[0],
          alightingStop: MOCK_ROUTES[0].stops[3],
          duration: 15,
          waitTime: 4,
          type: 'bus',
        },
      ],
      totalDuration: 19,
      totalDistance: 4.2,
      walkingDistance: 200,
      transfers: 0,
      departureTime: new Date(now.getTime() + 4 * 60000),
      arrivalTime: new Date(now.getTime() + 23 * 60000),
      isBest: true,
    },
    {
      id: 'tr2',
      routes: [
        {
          routeId: 'r3',
          routeName: 'Ruta 3',
          routeColor: '#06D6A0',
          boardingStop: MOCK_ROUTES[2].stops[0],
          alightingStop: MOCK_ROUTES[2].stops[2],
          duration: 10,
          waitTime: 8,
          type: 'bus',
        },
        {
          routeId: 'r1',
          routeName: 'Ruta 1',
          routeColor: '#00B4D8',
          boardingStop: MOCK_ROUTES[0].stops[2],
          alightingStop: MOCK_ROUTES[0].stops[4],
          duration: 8,
          waitTime: 3,
          type: 'bus',
        },
      ],
      totalDuration: 29,
      totalDistance: 5.8,
      walkingDistance: 350,
      transfers: 1,
      departureTime: new Date(now.getTime() + 8 * 60000),
      arrivalTime: new Date(now.getTime() + 37 * 60000),
      isBest: false,
    },
    {
      id: 'tr3',
      routes: [
        {
          routeId: 'r5',
          routeName: 'Ruta 5',
          routeColor: '#8338EC',
          boardingStop: MOCK_ROUTES[4].stops[0],
          alightingStop: MOCK_ROUTES[4].stops[4],
          duration: 22,
          waitTime: 6,
          type: 'bus',
        },
      ],
      totalDuration: 28,
      totalDistance: 6.5,
      walkingDistance: 500,
      transfers: 0,
      departureTime: new Date(now.getTime() + 6 * 60000),
      arrivalTime: new Date(now.getTime() + 34 * 60000),
      isBest: false,
    },
  ];
};
