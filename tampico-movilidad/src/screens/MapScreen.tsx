import React, { useState, useEffect, useRef, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Dimensions,
  TouchableOpacity,
  Platform,
  StatusBar,
  ScrollView,
  ActivityIndicator,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { Colors, Fonts, Spacing, Radius, Shadows } from '../constants/theme';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

const API_BASE = Platform.select({
  web: 'http://localhost:3001',
  default: 'http://10.0.2.2:3001', // Android emulator
});

// ── Types from API ─────────────────────────────────────────────────────────────

interface BusData {
  id: string;
  routeId: string;
  routeName: string;
  routeShortName: string;
  routeColor: string;
  driverName: string;
  lat: number;
  lng: number;
  heading: number;
  speed: number;
  passengers: number;
  capacity: number;
  status: string;
  direction: string;
  nextStop: string;
  eta: number;
  progress: number;
}

interface RouteData {
  id: string;
  name: string;
  shortName: string;
  color: string;
  estimatedDuration: number;
  distance: number;
  busCount: number;
  stops: { id: string; name: string; lat: number; lng: number; order: number }[];
  forwardPath: [number, number][];
  returnPath: [number, number][];
}

// ── Leaflet Map Component (Web only) ───────────────────────────────────────────

function LeafletMap({
  buses,
  routes,
  selectedRoute,
}: {
  buses: BusData[];
  routes: RouteData[];
  selectedRoute: string | null;
}) {
  const mapRef = useRef<HTMLDivElement>(null);
  const mapInstance = useRef<any>(null);
  const busMarkersRef = useRef<Map<string, any>>(new Map());
  const routeLayersRef = useRef<any[]>([]);

  // Initialize Leaflet map
  useEffect(() => {
    if (Platform.OS !== 'web' || !mapRef.current) return;

    // Load Leaflet CSS
    if (!document.getElementById('leaflet-css')) {
      const link = document.createElement('link');
      link.id = 'leaflet-css';
      link.rel = 'stylesheet';
      link.href = 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.css';
      document.head.appendChild(link);
    }

    // Load Leaflet JS
    const loadLeaflet = (): Promise<any> => {
      if ((window as any).L) return Promise.resolve((window as any).L);
      return new Promise((resolve) => {
        if (document.getElementById('leaflet-js')) {
          const check = setInterval(() => {
            if ((window as any).L) {
              clearInterval(check);
              resolve((window as any).L);
            }
          }, 100);
          return;
        }
        const script = document.createElement('script');
        script.id = 'leaflet-js';
        script.src = 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.js';
        script.onload = () => {
          const check = setInterval(() => {
            if ((window as any).L) {
              clearInterval(check);
              resolve((window as any).L);
            }
          }, 50);
        };
        document.head.appendChild(script);
      });
    };

    loadLeaflet().then((L) => {
      if (mapInstance.current) return;

      const map = L.map(mapRef.current, {
        center: [22.2331, -97.8611],
        zoom: 13,
        zoomControl: false,
      });

      // Dark-style tiles
      L.tileLayer('https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png', {
        attribution: '&copy; <a href="https://carto.com/">CARTO</a>',
        maxZoom: 19,
      }).addTo(map);

      // Zoom control in bottom-right
      L.control.zoom({ position: 'bottomright' }).addTo(map);

      mapInstance.current = map;
    });

    return () => {
      if (mapInstance.current) {
        mapInstance.current.remove();
        mapInstance.current = null;
      }
    };
  }, []);

  // Draw route polylines
  useEffect(() => {
    const L = (window as any).L;
    if (!L || !mapInstance.current || routes.length === 0) return;

    // Remove old layers
    routeLayersRef.current.forEach(layer => mapInstance.current.removeLayer(layer));
    routeLayersRef.current = [];

    const filteredRoutes = selectedRoute
      ? routes.filter(r => r.id === selectedRoute)
      : routes;

    filteredRoutes.forEach(route => {
      // Forward path
      if (route.forwardPath?.length > 0) {
        const fLine = L.polyline(route.forwardPath, {
          color: route.color,
          weight: selectedRoute === route.id ? 5 : 3,
          opacity: selectedRoute ? 0.9 : 0.6,
          dashArray: undefined,
        }).addTo(mapInstance.current);
        routeLayersRef.current.push(fLine);
      }

      // Return path (dashed)
      if (route.returnPath?.length > 0) {
        const rLine = L.polyline(route.returnPath, {
          color: route.color,
          weight: selectedRoute === route.id ? 4 : 2,
          opacity: selectedRoute ? 0.5 : 0.3,
          dashArray: '8, 8',
        }).addTo(mapInstance.current);
        routeLayersRef.current.push(rLine);
      }

      // Stop markers
      route.stops?.forEach(stop => {
        const isTerminal = stop.order === 0 || stop.order === route.stops.length - 1;
        const circle = L.circleMarker([stop.lat, stop.lng], {
          radius: isTerminal ? 6 : 3,
          fillColor: route.color,
          color: '#fff',
          weight: isTerminal ? 2 : 1,
          fillOpacity: 0.9,
        }).addTo(mapInstance.current);
        circle.bindTooltip(stop.name, { direction: 'top', offset: [0, -8] });
        routeLayersRef.current.push(circle);
      });
    });

    // Fit bounds
    if (filteredRoutes.length > 0 && selectedRoute) {
      const route = filteredRoutes[0];
      if (route.forwardPath?.length > 0) {
        mapInstance.current.fitBounds(L.latLngBounds(route.forwardPath), { padding: [40, 40] });
      }
    }
  }, [routes, selectedRoute]);

  // Update bus markers
  useEffect(() => {
    const L = (window as any).L;
    if (!L || !mapInstance.current) return;

    const filteredBuses = selectedRoute
      ? buses.filter(b => b.routeId === selectedRoute)
      : buses;

    // Remove stale markers
    const activeIds = new Set(filteredBuses.map(b => b.id));
    busMarkersRef.current.forEach((marker, id) => {
      if (!activeIds.has(id)) {
        mapInstance.current.removeLayer(marker);
        busMarkersRef.current.delete(id);
      }
    });

    // Update/create markers
    filteredBuses.forEach(bus => {
      const existing = busMarkersRef.current.get(bus.id);
      if (existing) {
        existing.setLatLng([bus.lat, bus.lng]);
        existing.setPopupContent(makePopup(bus));
      } else {
        const icon = L.divIcon({
          html: `<div style="
            width: 28px; height: 28px; border-radius: 50%;
            background: ${bus.routeColor}; border: 2.5px solid #fff;
            display: flex; align-items: center; justify-content: center;
            box-shadow: 0 2px 8px ${bus.routeColor}88;
            font-size: 12px; color: white; font-weight: bold;
            transform: rotate(${bus.heading}deg);
          ">🚌</div>`,
          className: '',
          iconSize: [28, 28],
          iconAnchor: [14, 14],
        });

        const marker = L.marker([bus.lat, bus.lng], { icon })
          .addTo(mapInstance.current)
          .bindPopup(makePopup(bus));
        busMarkersRef.current.set(bus.id, marker);
      }
    });
  }, [buses, selectedRoute]);

  const makePopup = (bus: BusData) => `
    <div style="font-family: system-ui; min-width: 160px;">
      <div style="font-weight: 700; color: ${bus.routeColor}; margin-bottom: 4px;">
        🚌 ${bus.driverName}
      </div>
      <div style="font-size: 12px; color: #666;">
        ${bus.routeName}<br/>
        📍 Próx: ${bus.nextStop}<br/>
        ⏱ ETA: ${bus.eta} min<br/>
        👥 ${bus.passengers}/${bus.capacity} pasajeros<br/>
        🏎 ${bus.speed} km/h · ${bus.direction === 'forward' ? '→ Ida' : '← Vuelta'}
      </div>
    </div>
  `;

  if (Platform.OS !== 'web') {
    return (
      <View style={{ flex: 1, backgroundColor: '#1a1a2e', alignItems: 'center', justifyContent: 'center' }}>
        <Text style={{ color: '#fff', fontSize: 16 }}>Mapa disponible en la versión web</Text>
      </View>
    );
  }

  return <div ref={mapRef} style={{ flex: 1, width: '100%', height: '100%' }} />;
}

// ── Main Screen ────────────────────────────────────────────────────────────────

export default function MapScreen() {
  const [buses, setBuses] = useState<BusData[]>([]);
  const [routes, setRoutes] = useState<RouteData[]>([]);
  const [selectedRoute, setSelectedRoute] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Fetch routes (once)
  useEffect(() => {
    fetch(`${API_BASE}/api/routes`)
      .then(r => r.json())
      .then(data => {
        setRoutes(data.routes || []);
        setLoading(false);
      })
      .catch(e => {
        setError('No se pudo conectar al servidor');
        setLoading(false);
      });
  }, []);

  // Poll buses every 2 seconds
  useEffect(() => {
    const fetchBuses = () => {
      fetch(`${API_BASE}/api/buses`)
        .then(r => r.json())
        .then(data => setBuses(data.buses || []))
        .catch(() => {});
    };
    fetchBuses();
    const interval = setInterval(fetchBuses, 2000);
    return () => clearInterval(interval);
  }, []);

  const filteredBuses = selectedRoute
    ? buses.filter(b => b.routeId === selectedRoute)
    : buses;
  const activeBuses = filteredBuses.filter(b => b.status !== 'idle');

  if (loading) {
    return (
      <View style={[styles.container, { alignItems: 'center', justifyContent: 'center' }]}>
        <ActivityIndicator size="large" color={Colors.primary} />
        <Text style={{ color: Colors.textSecondary, marginTop: 12 }}>Cargando mapa...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" />

      {/* Leaflet Map */}
      <LeafletMap buses={buses} routes={routes} selectedRoute={selectedRoute} />

      {/* Top Bar */}
      <View style={styles.topBar}>
        <View style={styles.topBarInner}>
          <Ionicons name="map" size={20} color={Colors.primary} />
          <Text style={styles.topBarTitle}>Mapa en Tiempo Real</Text>
          <View style={styles.liveBadge}>
            <View style={styles.liveDot} />
            <Text style={styles.liveText}>EN VIVO</Text>
          </View>
        </View>
      </View>

      {/* Route Filter Chips */}
      <View style={styles.chipContainer}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chipScroll}>
          <TouchableOpacity
            style={[styles.chip, !selectedRoute && styles.chipActive]}
            onPress={() => setSelectedRoute(null)}
          >
            <Text style={[styles.chipText, !selectedRoute && styles.chipTextActive]}>
              Todas ({routes.length})
            </Text>
          </TouchableOpacity>
          {routes.map(route => (
            <TouchableOpacity
              key={route.id}
              style={[
                styles.chip,
                selectedRoute === route.id && { backgroundColor: route.color, borderColor: route.color },
              ]}
              onPress={() => setSelectedRoute(selectedRoute === route.id ? null : route.id)}
            >
              <View
                style={[
                  styles.chipDot,
                  { backgroundColor: selectedRoute === route.id ? '#fff' : route.color },
                ]}
              />
              <Text
                style={[
                  styles.chipText,
                  selectedRoute === route.id && { color: '#fff' },
                ]}
              >
                {route.shortName}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
      </View>

      {/* Bottom Panel */}
      <View style={styles.bottomPanel}>
        <View style={styles.panelHandle} />
        <View style={styles.panelHeader}>
          <Text style={styles.panelTitle}>
            {selectedRoute
              ? routes.find(r => r.id === selectedRoute)?.name || 'Ruta'
              : `Flotilla completa`}
          </Text>
          <Text style={styles.panelSubtitle}>
            {activeBuses.length} unidades · Polling cada 2s
          </Text>
        </View>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.panelCards}
        >
          {filteredBuses.slice(0, 8).map(bus => (
            <View key={bus.id} style={styles.unitCard}>
              <View style={[styles.unitColorTop, { backgroundColor: bus.routeColor }]} />
              <View style={styles.unitCardContent}>
                <View style={styles.unitRow}>
                  <View style={[styles.unitBadge, { backgroundColor: bus.routeColor + '20' }]}>
                    <Text style={{ fontSize: 12 }}>🚌</Text>
                  </View>
                  <View style={[
                    styles.unitStatus,
                    { backgroundColor: bus.status === 'active' ? Colors.success + '20' : Colors.warning + '20' },
                  ]}>
                    <View style={[
                      styles.unitStatusDot,
                      { backgroundColor: bus.status === 'active' ? Colors.success : Colors.warning },
                    ]} />
                  </View>
                </View>
                <Text style={styles.unitName} numberOfLines={1}>{bus.driverName}</Text>
                <Text style={styles.unitRoute} numberOfLines={1}>{bus.routeShortName}</Text>
                <View style={styles.unitInfo}>
                  <Text style={styles.unitInfoText}>
                    👥 {bus.passengers}/{bus.capacity}
                  </Text>
                </View>
                <View style={styles.unitInfo}>
                  <Text style={styles.unitInfoText}>
                    🏎 {bus.speed} km/h
                  </Text>
                </View>
                <View style={styles.unitInfo}>
                  <Text style={styles.unitInfoText}>
                    {bus.direction === 'forward' ? '→' : '←'} {bus.nextStop}
                  </Text>
                </View>
                <View style={styles.unitETA}>
                  <Text style={styles.unitETAText}>{bus.eta} min</Text>
                </View>
              </View>
            </View>
          ))}
        </ScrollView>
      </View>

      {error && (
        <View style={styles.errorBanner}>
          <Ionicons name="warning" size={16} color="#fff" />
          <Text style={styles.errorText}>{error}</Text>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#1a1a2e',
  },

  // Top bar
  topBar: {
    position: 'absolute',
    top: Platform.OS === 'ios' ? 50 : 30,
    left: Spacing.lg,
    right: Spacing.lg,
    zIndex: 1000,
  },
  topBarInner: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.95)',
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.md,
    borderRadius: Radius.xl,
    ...Shadows.md,
  },
  topBarTitle: {
    flex: 1,
    fontSize: Fonts.sizes.md,
    fontWeight: '700',
    color: Colors.textPrimary,
    marginLeft: Spacing.sm,
  },
  liveBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.danger + '15',
    paddingHorizontal: Spacing.sm,
    paddingVertical: Spacing.xxs,
    borderRadius: Radius.full,
  },
  liveDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: Colors.danger,
    marginRight: 4,
  },
  liveText: {
    fontSize: 10,
    fontWeight: '700',
    color: Colors.danger,
  },

  // Chips
  chipContainer: {
    position: 'absolute',
    top: Platform.OS === 'ios' ? 105 : 85,
    left: 0,
    right: 0,
    zIndex: 1000,
  },
  chipScroll: {
    paddingHorizontal: Spacing.lg,
    gap: Spacing.sm,
  },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.9)',
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    borderRadius: Radius.full,
    borderWidth: 1,
    borderColor: 'rgba(0,0,0,0.1)',
    ...Shadows.sm,
  },
  chipActive: {
    backgroundColor: Colors.primary,
    borderColor: Colors.primary,
  },
  chipDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    marginRight: 6,
  },
  chipText: {
    fontSize: Fonts.sizes.sm,
    fontWeight: '600',
    color: Colors.textPrimary,
  },
  chipTextActive: {
    color: Colors.white,
  },

  // Bottom Panel
  bottomPanel: {
    position: 'absolute',
    bottom: Platform.OS === 'ios' ? 90 : 70,
    left: 0,
    right: 0,
    backgroundColor: 'rgba(255,255,255,0.97)',
    borderTopLeftRadius: Radius.xxl,
    borderTopRightRadius: Radius.xxl,
    paddingTop: Spacing.sm,
    paddingBottom: Spacing.lg,
    ...Shadows.lg,
    zIndex: 1000,
  },
  panelHandle: {
    width: 36,
    height: 4,
    borderRadius: 2,
    backgroundColor: Colors.border,
    alignSelf: 'center',
    marginBottom: Spacing.md,
  },
  panelHeader: {
    paddingHorizontal: Spacing.xl,
    marginBottom: Spacing.md,
  },
  panelTitle: {
    fontSize: Fonts.sizes.lg,
    fontWeight: '700',
    color: Colors.textPrimary,
  },
  panelSubtitle: {
    fontSize: Fonts.sizes.sm,
    color: Colors.textSecondary,
    marginTop: 2,
  },
  panelCards: {
    paddingHorizontal: Spacing.xl,
    gap: Spacing.md,
  },

  // Unit Card
  unitCard: {
    width: 135,
    backgroundColor: Colors.white,
    borderRadius: Radius.lg,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: Colors.borderLight,
  },
  unitColorTop: {
    height: 3,
  },
  unitCardContent: {
    padding: Spacing.sm,
  },
  unitRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 4,
  },
  unitBadge: {
    width: 26,
    height: 26,
    borderRadius: Radius.sm,
    alignItems: 'center',
    justifyContent: 'center',
  },
  unitStatus: {
    width: 16,
    height: 16,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  unitStatusDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  unitName: {
    fontSize: 12,
    fontWeight: '600',
    color: Colors.textPrimary,
  },
  unitRoute: {
    fontSize: 10,
    fontWeight: '700',
    color: Colors.textTertiary,
    marginBottom: 4,
  },
  unitInfo: {
    marginTop: 1,
  },
  unitInfoText: {
    fontSize: 10,
    color: Colors.textTertiary,
  },
  unitETA: {
    marginTop: 4,
    backgroundColor: Colors.primaryGhost,
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: Radius.sm,
    alignSelf: 'flex-start',
  },
  unitETAText: {
    fontSize: 10,
    fontWeight: '700',
    color: Colors.primary,
  },

  // Error banner
  errorBanner: {
    position: 'absolute',
    top: Platform.OS === 'ios' ? 140 : 120,
    left: Spacing.xl,
    right: Spacing.xl,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.danger,
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.sm,
    borderRadius: Radius.md,
    gap: 8,
    zIndex: 1001,
  },
  errorText: {
    color: '#fff',
    fontSize: Fonts.sizes.sm,
    fontWeight: '600',
  },
});
