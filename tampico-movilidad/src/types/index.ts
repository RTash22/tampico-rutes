// Types for Tampico Movilidad Inteligente

export interface Coordinates {
  latitude: number;
  longitude: number;
}

export interface Route {
  id: string;
  name: string;
  shortName: string;
  color: string;
  stops: Stop[];
  path: Coordinates[];
  estimatedDuration: number; // minutes
  distance: number; // km
  isActive: boolean;
}

export interface Stop {
  id: string;
  name: string;
  coordinates: Coordinates;
  routeIds: string[];
  estimatedWaitTime?: number; // minutes
}

export interface TransportUnit {
  id: string;
  routeId: string;
  routeName: string;
  driverName: string;
  coordinates: Coordinates;
  heading: number;
  speed: number;
  passengers: number;
  capacity: number;
  status: 'active' | 'idle' | 'maintenance' | 'out_of_service';
  eta?: number; // minutes to next stop
  nextStop?: string;
  lastUpdated: Date;
}

export interface TripSearch {
  origin: Coordinates;
  originName: string;
  destination: Coordinates;
  destinationName: string;
}

export interface TripResult {
  id: string;
  routes: TripRoute[];
  totalDuration: number; // minutes
  totalDistance: number; // km
  walkingDistance: number; // meters
  transfers: number;
  departureTime: Date;
  arrivalTime: Date;
  isBest: boolean;
}

export interface TripRoute {
  routeId: string;
  routeName: string;
  routeColor: string;
  boardingStop: Stop;
  alightingStop: Stop;
  duration: number;
  waitTime: number;
  type: 'bus' | 'walking';
}

export interface Alert {
  id: string;
  type: 'delay' | 'detour' | 'suspension' | 'info';
  title: string;
  message: string;
  routeId?: string;
  severity: 'low' | 'medium' | 'high';
  createdAt: Date;
  expiresAt?: Date;
}

export interface Trip {
  id: string;
  date: Date;
  origin: string;
  destination: string;
  route: string;
  duration: number;
  distance: number;
}

export interface FavoriteRoute {
  id: string;
  origin: string;
  destination: string;
  originCoords: Coordinates;
  destinationCoords: Coordinates;
  label?: string;
}

export interface User {
  id: string;
  name: string;
  email: string;
  avatar?: string;
  favoriteRoutes: FavoriteRoute[];
  tripHistory: Trip[];
}
