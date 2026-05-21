import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Animated,
  Dimensions,
  Platform,
  StatusBar,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { Colors, Fonts, Spacing, Radius, Shadows } from '../constants/theme';
import { MOCK_ALERTS, MOCK_FAVORITES } from '../services/mockData';

const API_BASE = Platform.select({
  web: 'http://localhost:3001',
  default: 'http://10.0.2.2:3001',
});

const { width: SCREEN_WIDTH } = Dimensions.get('window');

export default function HomeScreen({ navigation }: any) {
  const [stats, setStats] = useState<any>(null);
  const [currentTime, setCurrentTime] = useState(new Date());
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(30)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 600,
        useNativeDriver: true,
      }),
      Animated.timing(slideAnim, {
        toValue: 0,
        duration: 600,
        useNativeDriver: true,
      }),
    ]).start();

    const fetchStats = () => {
      fetch(`${API_BASE}/api/stats`)
        .then(r => r.json())
        .then(data => setStats(data))
        .catch(() => {});
      setCurrentTime(new Date());
    };
    fetchStats();
    const interval = setInterval(fetchStats, 5000);

    return () => clearInterval(interval);
  }, []);

  const activeUnits = stats?.activeBuses ?? 0;
  const totalPassengers = stats?.totalPassengers ?? 0;
  const totalRoutes = stats?.totalRoutes ?? 0;
  const routeStats = stats?.routeStats ?? [];

  const getGreeting = () => {
    const hour = currentTime.getHours();
    if (hour < 12) return 'Buenos días';
    if (hour < 18) return 'Buenas tardes';
    return 'Buenas noches';
  };

  const formatTime = (date: Date) => {
    return date.toLocaleTimeString('es-MX', { hour: '2-digit', minute: '2-digit' });
  };

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" />
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        {/* Hero Header */}
        <LinearGradient
          colors={Colors.gradientHero as unknown as string[]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.heroHeader}
        >
          <View style={styles.heroOverlay} />
          <Animated.View
            style={[
              styles.heroContent,
              { opacity: fadeAnim, transform: [{ translateY: slideAnim }] },
            ]}
          >
            <View style={styles.heroTopRow}>
              <View>
                <Text style={styles.greeting}>{getGreeting()} 👋</Text>
                <Text style={styles.heroTitle}>Tampico Movilidad</Text>
                <Text style={styles.heroSubtitle}>Inteligente en Tiempo Real</Text>
              </View>
              <TouchableOpacity style={styles.notifButton}>
                <Ionicons name="notifications-outline" size={22} color={Colors.white} />
                <View style={styles.notifBadge}>
                  <Text style={styles.notifBadgeText}>{MOCK_ALERTS.length}</Text>
                </View>
              </TouchableOpacity>
            </View>

            <Text style={styles.timeText}>
              {formatTime(currentTime)} · {currentTime.toLocaleDateString('es-MX', {
                weekday: 'long',
                day: 'numeric',
                month: 'long',
              })}
            </Text>
          </Animated.View>
        </LinearGradient>

        {/* Search Bar */}
        <TouchableOpacity
          style={styles.searchBar}
          onPress={() => navigation.navigate('TripSearch')}
          activeOpacity={0.8}
        >
          <View style={styles.searchIcon}>
            <Ionicons name="search" size={20} color={Colors.primary} />
          </View>
          <Text style={styles.searchPlaceholder}>¿A dónde quieres ir?</Text>
          <View style={styles.searchDivider} />
          <Ionicons name="navigate" size={18} color={Colors.accent} />
        </TouchableOpacity>

        {/* Quick Stats */}
        <View style={styles.statsRow}>
          <View style={[styles.statCard, { backgroundColor: Colors.primaryGhost }]}>
            <View style={[styles.statIcon, { backgroundColor: Colors.primary }]}>
              <Ionicons name="bus" size={18} color={Colors.white} />
            </View>
            <Text style={styles.statValue}>{activeUnits}</Text>
            <Text style={styles.statLabel}>Unidades activas</Text>
          </View>
          <View style={[styles.statCard, { backgroundColor: 'rgba(6, 214, 160, 0.08)' }]}>
            <View style={[styles.statIcon, { backgroundColor: Colors.success }]}>
              <Ionicons name="people" size={18} color={Colors.white} />
            </View>
            <Text style={styles.statValue}>{totalPassengers}</Text>
            <Text style={styles.statLabel}>Pasajeros ahora</Text>
          </View>
          <View style={[styles.statCard, { backgroundColor: 'rgba(255, 159, 28, 0.08)' }]}>
            <View style={[styles.statIcon, { backgroundColor: Colors.accent }]}>
              <Ionicons name="git-branch-outline" size={18} color={Colors.white} />
            </View>
            <Text style={styles.statValue}>{totalRoutes}</Text>
            <Text style={styles.statLabel}>Rutas</Text>
          </View>
        </View>

        {/* Favorites Section */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Rutas Frecuentes</Text>
            <TouchableOpacity>
              <Text style={styles.seeAll}>Ver todas</Text>
            </TouchableOpacity>
          </View>
          {MOCK_FAVORITES.map((fav) => (
            <TouchableOpacity
              key={fav.id}
              style={styles.favoriteCard}
              onPress={() => navigation.navigate('TripResults')}
              activeOpacity={0.7}
            >
              <View style={styles.favIcon}>
                <Ionicons name="star" size={18} color={Colors.accent} />
              </View>
              <View style={styles.favInfo}>
                <Text style={styles.favLabel}>{fav.label}</Text>
                <Text style={styles.favRoute}>
                  {fav.origin} → {fav.destination}
                </Text>
              </View>
              <View style={styles.favArrow}>
                <Ionicons name="chevron-forward" size={18} color={Colors.textTertiary} />
              </View>
            </TouchableOpacity>
          ))}
        </View>

        {/* Active Routes (from API) */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Rutas Activas</Text>
            <TouchableOpacity onPress={() => navigation.navigate('Rutas')}>
              <Text style={styles.seeAll}>Ver mapa</Text>
            </TouchableOpacity>
          </View>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.routesScroll}
          >
            {routeStats.map((rs: any) => (
              <TouchableOpacity
                key={rs.routeId}
                style={styles.routeCard}
                activeOpacity={0.8}
              >
                <View style={[styles.routeColorBar, { backgroundColor: rs.color }]} />
                <View style={styles.routeCardContent}>
                  <View style={styles.routeNameRow}>
                    <View style={[styles.routeBadge, { backgroundColor: rs.color + '20' }]}>
                      <Text style={[styles.routeBadgeText, { color: rs.color }]}>
                        {rs.routeShortName}
                      </Text>
                    </View>
                    <View style={styles.routeActiveTag}>
                      <View style={styles.activeDot} />
                      <Text style={styles.activeText}>Activa</Text>
                    </View>
                  </View>
                  <Text style={styles.routeCardName} numberOfLines={1}>
                    {rs.routeName}
                  </Text>
                  <View style={styles.routeStats}>
                    <View style={styles.routeStat}>
                      <Ionicons name="bus-outline" size={13} color={Colors.textTertiary} />
                      <Text style={styles.routeStatText}>{rs.activeBuses} unidades</Text>
                    </View>
                    <View style={styles.routeStat}>
                      <Ionicons name="people-outline" size={13} color={Colors.textTertiary} />
                      <Text style={styles.routeStatText}>{rs.passengers} pax</Text>
                    </View>
                  </View>
                </View>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>

        {/* Recent Alerts */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Alertas Recientes</Text>
            <TouchableOpacity onPress={() => navigation.navigate('Alertas')}>
              <Text style={styles.seeAll}>Ver todas</Text>
            </TouchableOpacity>
          </View>
          {MOCK_ALERTS.slice(0, 2).map((alert) => {
            const alertColors = {
              delay: { bg: 'rgba(255, 209, 102, 0.1)', icon: Colors.warning, iconName: 'time' as const },
              detour: { bg: 'rgba(239, 71, 111, 0.1)', icon: Colors.danger, iconName: 'swap-horizontal' as const },
              suspension: { bg: 'rgba(239, 71, 111, 0.1)', icon: Colors.danger, iconName: 'close-circle' as const },
              info: { bg: 'rgba(0, 180, 216, 0.1)', icon: Colors.info, iconName: 'information-circle' as const },
            };
            const ac = alertColors[alert.type];
            return (
              <View key={alert.id} style={[styles.alertCard, { backgroundColor: ac.bg }]}>
                <View style={[styles.alertIcon, { backgroundColor: ac.icon + '20' }]}>
                  <Ionicons name={ac.iconName} size={20} color={ac.icon} />
                </View>
                <View style={styles.alertInfo}>
                  <Text style={styles.alertTitle}>{alert.title}</Text>
                  <Text style={styles.alertMessage} numberOfLines={2}>
                    {alert.message}
                  </Text>
                </View>
              </View>
            );
          })}
        </View>

        {/* Bottom spacer for tab bar */}
        <View style={{ height: 100 }} />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  scrollContent: {
    paddingBottom: Spacing.xl,
  },

  // Hero
  heroHeader: {
    paddingTop: Platform.OS === 'ios' ? 60 : 40,
    paddingBottom: 40,
    paddingHorizontal: Spacing.xl,
    borderBottomLeftRadius: Radius.xxl,
    borderBottomRightRadius: Radius.xxl,
  },
  heroOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0,0,0,0.05)',
    borderBottomLeftRadius: Radius.xxl,
    borderBottomRightRadius: Radius.xxl,
  },
  heroContent: {
    zIndex: 1,
  },
  heroTopRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  greeting: {
    fontSize: Fonts.sizes.md,
    color: 'rgba(255,255,255,0.8)',
    marginBottom: Spacing.xs,
  },
  heroTitle: {
    fontSize: Fonts.sizes.xxxl,
    fontWeight: '800',
    color: Colors.white,
    letterSpacing: -0.5,
  },
  heroSubtitle: {
    fontSize: Fonts.sizes.lg,
    fontWeight: '500',
    color: 'rgba(255,255,255,0.75)',
    marginTop: Spacing.xxs,
  },
  timeText: {
    fontSize: Fonts.sizes.sm,
    color: 'rgba(255,255,255,0.6)',
    marginTop: Spacing.lg,
  },
  notifButton: {
    width: 44,
    height: 44,
    borderRadius: Radius.md,
    backgroundColor: 'rgba(255,255,255,0.15)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  notifBadge: {
    position: 'absolute',
    top: -2,
    right: -2,
    backgroundColor: Colors.danger,
    width: 18,
    height: 18,
    borderRadius: 9,
    alignItems: 'center',
    justifyContent: 'center',
  },
  notifBadgeText: {
    color: Colors.white,
    fontSize: 10,
    fontWeight: '700',
  },

  // Search Bar
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.white,
    marginHorizontal: Spacing.xl,
    marginTop: -24,
    padding: Spacing.lg,
    borderRadius: Radius.xl,
    ...Shadows.lg,
  },
  searchIcon: {
    width: 40,
    height: 40,
    borderRadius: Radius.md,
    backgroundColor: Colors.primaryGhost,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: Spacing.md,
  },
  searchPlaceholder: {
    flex: 1,
    fontSize: Fonts.sizes.md,
    color: Colors.textTertiary,
  },
  searchDivider: {
    width: 1,
    height: 24,
    backgroundColor: Colors.border,
    marginHorizontal: Spacing.md,
  },

  // Stats
  statsRow: {
    flexDirection: 'row',
    paddingHorizontal: Spacing.xl,
    marginTop: Spacing.xl,
    gap: Spacing.sm,
  },
  statCard: {
    flex: 1,
    paddingVertical: Spacing.lg,
    paddingHorizontal: Spacing.md,
    borderRadius: Radius.lg,
    alignItems: 'center',
  },
  statIcon: {
    width: 36,
    height: 36,
    borderRadius: Radius.md,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing.sm,
  },
  statValue: {
    fontSize: Fonts.sizes.xl,
    fontWeight: '800',
    color: Colors.textPrimary,
  },
  statLabel: {
    fontSize: Fonts.sizes.xs,
    color: Colors.textSecondary,
    marginTop: Spacing.xxs,
    textAlign: 'center',
  },

  // Section
  section: {
    marginTop: Spacing.xxl,
    paddingHorizontal: Spacing.xl,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Spacing.lg,
  },
  sectionTitle: {
    fontSize: Fonts.sizes.lg,
    fontWeight: '700',
    color: Colors.textPrimary,
  },
  seeAll: {
    fontSize: Fonts.sizes.sm,
    fontWeight: '600',
    color: Colors.primary,
  },

  // Favorites
  favoriteCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.white,
    padding: Spacing.lg,
    borderRadius: Radius.lg,
    marginBottom: Spacing.sm,
    ...Shadows.sm,
  },
  favIcon: {
    width: 40,
    height: 40,
    borderRadius: Radius.md,
    backgroundColor: 'rgba(255,159,28,0.1)',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: Spacing.md,
  },
  favInfo: {
    flex: 1,
  },
  favLabel: {
    fontSize: Fonts.sizes.md,
    fontWeight: '600',
    color: Colors.textPrimary,
  },
  favRoute: {
    fontSize: Fonts.sizes.sm,
    color: Colors.textSecondary,
    marginTop: 2,
  },
  favArrow: {
    width: 32,
    height: 32,
    borderRadius: Radius.sm,
    backgroundColor: Colors.surfaceElevated,
    alignItems: 'center',
    justifyContent: 'center',
  },

  // Route Cards
  routesScroll: {
    paddingRight: Spacing.xl,
  },
  routeCard: {
    width: SCREEN_WIDTH * 0.42,
    backgroundColor: Colors.white,
    borderRadius: Radius.lg,
    marginRight: Spacing.md,
    overflow: 'hidden',
    ...Shadows.sm,
  },
  routeColorBar: {
    height: 4,
  },
  routeCardContent: {
    padding: Spacing.lg,
  },
  routeNameRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Spacing.sm,
  },
  routeBadge: {
    paddingHorizontal: Spacing.sm,
    paddingVertical: Spacing.xxs,
    borderRadius: Radius.sm,
  },
  routeBadgeText: {
    fontSize: Fonts.sizes.xs,
    fontWeight: '700',
  },
  routeActiveTag: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  activeDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: Colors.success,
    marginRight: 4,
  },
  activeText: {
    fontSize: 10,
    color: Colors.success,
    fontWeight: '600',
  },
  routeCardName: {
    fontSize: Fonts.sizes.sm,
    fontWeight: '600',
    color: Colors.textPrimary,
    marginBottom: Spacing.sm,
  },
  routeStats: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  routeStat: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  routeStatText: {
    fontSize: Fonts.sizes.xs,
    color: Colors.textTertiary,
  },

  // Alerts
  alertCard: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: Spacing.lg,
    borderRadius: Radius.lg,
    marginBottom: Spacing.sm,
  },
  alertIcon: {
    width: 40,
    height: 40,
    borderRadius: Radius.md,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: Spacing.md,
  },
  alertInfo: {
    flex: 1,
  },
  alertTitle: {
    fontSize: Fonts.sizes.md,
    fontWeight: '600',
    color: Colors.textPrimary,
  },
  alertMessage: {
    fontSize: Fonts.sizes.sm,
    color: Colors.textSecondary,
    marginTop: 2,
    lineHeight: 18,
  },
});
