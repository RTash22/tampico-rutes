import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Platform,
  StatusBar,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { Colors, Fonts, Spacing, Radius, Shadows } from '../constants/theme';
import { MOCK_ROUTES, generateUnits } from '../services/mockData';

export default function RoutesScreen({ navigation }: any) {
  const [units, setUnits] = useState(generateUnits());
  const [filter, setFilter] = useState<'all' | 'active'>('all');

  useEffect(() => {
    const interval = setInterval(() => {
      setUnits(generateUnits());
    }, 5000);
    return () => clearInterval(interval);
  }, []);

  const routes = filter === 'active'
    ? MOCK_ROUTES.filter(r => r.isActive)
    : MOCK_ROUTES;

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" />
      
      {/* Header */}
      <LinearGradient
        colors={Colors.gradientPrimary as unknown as string[]}
        style={styles.header}
      >
        <View style={styles.headerContent}>
          <Text style={styles.headerTitle}>Rutas</Text>
          <Text style={styles.headerSubtitle}>{MOCK_ROUTES.length} rutas disponibles</Text>
        </View>
      </LinearGradient>

      {/* Filter Tabs */}
      <View style={styles.filterRow}>
        <TouchableOpacity
          style={[styles.filterTab, filter === 'all' && styles.filterTabActive]}
          onPress={() => setFilter('all')}
        >
          <Text style={[styles.filterText, filter === 'all' && styles.filterTextActive]}>
            Todas ({MOCK_ROUTES.length})
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.filterTab, filter === 'active' && styles.filterTabActive]}
          onPress={() => setFilter('active')}
        >
          <View style={styles.filterDot} />
          <Text style={[styles.filterText, filter === 'active' && styles.filterTextActive]}>
            Activas ({MOCK_ROUTES.filter(r => r.isActive).length})
          </Text>
        </TouchableOpacity>
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        {routes.map((route) => {
          const routeUnits = units.filter(u => u.routeId === route.id);
          const activeUnits = routeUnits.filter(u => u.status === 'active');
          const totalPassengers = routeUnits.reduce((sum, u) => sum + u.passengers, 0);
          const avgOccupancy = routeUnits.length > 0
            ? Math.round((totalPassengers / (routeUnits.length * 45)) * 100)
            : 0;

          return (
            <TouchableOpacity
              key={route.id}
              style={styles.routeCard}
              onPress={() => navigation.navigate('RouteDetail', { routeId: route.id })}
              activeOpacity={0.7}
            >
              <View style={[styles.routeColorAccent, { backgroundColor: route.color }]} />
              
              <View style={styles.routeCardBody}>
                {/* Top Row */}
                <View style={styles.routeTopRow}>
                  <View style={[styles.routeShortBadge, { backgroundColor: route.color + '15' }]}>
                    <Text style={[styles.routeShortText, { color: route.color }]}>{route.shortName}</Text>
                  </View>
                  <View style={styles.routeStatusTag}>
                    {route.isActive ? (
                      <>
                        <View style={[styles.statusDot, { backgroundColor: Colors.success }]} />
                        <Text style={[styles.statusText, { color: Colors.success }]}>Activa</Text>
                      </>
                    ) : (
                      <>
                        <View style={[styles.statusDot, { backgroundColor: Colors.textTertiary }]} />
                        <Text style={[styles.statusText, { color: Colors.textTertiary }]}>Inactiva</Text>
                      </>
                    )}
                  </View>
                </View>

                {/* Route Name */}
                <Text style={styles.routeName}>{route.name}</Text>

                {/* Stats Row */}
                <View style={styles.routeStatsRow}>
                  <View style={styles.routeStatItem}>
                    <Ionicons name="bus-outline" size={14} color={Colors.textTertiary} />
                    <Text style={styles.routeStatValue}>{activeUnits.length}</Text>
                    <Text style={styles.routeStatLabel}>unidades</Text>
                  </View>
                  <View style={styles.statDivider} />
                  <View style={styles.routeStatItem}>
                    <Ionicons name="time-outline" size={14} color={Colors.textTertiary} />
                    <Text style={styles.routeStatValue}>{route.estimatedDuration}</Text>
                    <Text style={styles.routeStatLabel}>min</Text>
                  </View>
                  <View style={styles.statDivider} />
                  <View style={styles.routeStatItem}>
                    <Ionicons name="resize-outline" size={14} color={Colors.textTertiary} />
                    <Text style={styles.routeStatValue}>{route.distance}</Text>
                    <Text style={styles.routeStatLabel}>km</Text>
                  </View>
                  <View style={styles.statDivider} />
                  <View style={styles.routeStatItem}>
                    <Ionicons name="people-outline" size={14} color={Colors.textTertiary} />
                    <Text style={styles.routeStatValue}>{avgOccupancy}%</Text>
                    <Text style={styles.routeStatLabel}>ocupación</Text>
                  </View>
                </View>

                {/* Occupancy Bar */}
                <View style={styles.occupancyBar}>
                  <View
                    style={[
                      styles.occupancyFill,
                      {
                        width: `${avgOccupancy}%`,
                        backgroundColor:
                          avgOccupancy > 80 ? Colors.danger
                          : avgOccupancy > 50 ? Colors.warning
                          : Colors.success,
                      },
                    ]}
                  />
                </View>

                {/* Stops count */}
                <View style={styles.stopsRow}>
                  <Ionicons name="location-outline" size={13} color={Colors.textTertiary} />
                  <Text style={styles.stopsText}>{route.stops.length} paradas</Text>
                  <Ionicons name="chevron-forward" size={16} color={Colors.textTertiary} style={styles.chevron} />
                </View>
              </View>
            </TouchableOpacity>
          );
        })}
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
  header: {
    paddingTop: Platform.OS === 'ios' ? 60 : 40,
    paddingBottom: 30,
    paddingHorizontal: Spacing.xl,
    borderBottomLeftRadius: Radius.xxl,
    borderBottomRightRadius: Radius.xxl,
  },
  headerContent: {
    zIndex: 1,
  },
  headerTitle: {
    fontSize: Fonts.sizes.xxl,
    fontWeight: '800',
    color: Colors.white,
  },
  headerSubtitle: {
    fontSize: Fonts.sizes.md,
    color: 'rgba(255,255,255,0.7)',
    marginTop: Spacing.xs,
  },

  // Filters
  filterRow: {
    flexDirection: 'row',
    marginHorizontal: Spacing.xl,
    marginTop: -16,
    backgroundColor: Colors.white,
    borderRadius: Radius.xl,
    padding: Spacing.xs,
    ...Shadows.md,
  },
  filterTab: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: Spacing.md,
    borderRadius: Radius.lg,
    gap: 6,
  },
  filterTabActive: {
    backgroundColor: Colors.primary,
  },
  filterDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: Colors.success,
  },
  filterText: {
    fontSize: Fonts.sizes.sm,
    fontWeight: '600',
    color: Colors.textSecondary,
  },
  filterTextActive: {
    color: Colors.white,
  },

  // Scroll
  scrollContent: {
    paddingHorizontal: Spacing.xl,
    paddingTop: Spacing.xl,
  },

  // Route Card
  routeCard: {
    flexDirection: 'row',
    backgroundColor: Colors.white,
    borderRadius: Radius.lg,
    marginBottom: Spacing.md,
    overflow: 'hidden',
    ...Shadows.sm,
  },
  routeColorAccent: {
    width: 5,
  },
  routeCardBody: {
    flex: 1,
    padding: Spacing.lg,
  },
  routeTopRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Spacing.sm,
  },
  routeShortBadge: {
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.xs,
    borderRadius: Radius.sm,
  },
  routeShortText: {
    fontSize: Fonts.sizes.sm,
    fontWeight: '800',
  },
  routeStatusTag: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  statusDot: {
    width: 7,
    height: 7,
    borderRadius: 3.5,
  },
  statusText: {
    fontSize: Fonts.sizes.xs,
    fontWeight: '600',
  },
  routeName: {
    fontSize: Fonts.sizes.md,
    fontWeight: '600',
    color: Colors.textPrimary,
    marginBottom: Spacing.md,
  },
  routeStatsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: Spacing.md,
  },
  routeStatItem: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  routeStatValue: {
    fontSize: Fonts.sizes.sm,
    fontWeight: '700',
    color: Colors.textPrimary,
  },
  routeStatLabel: {
    fontSize: Fonts.sizes.xs,
    color: Colors.textTertiary,
  },
  statDivider: {
    width: 1,
    height: 16,
    backgroundColor: Colors.border,
    marginHorizontal: Spacing.xs,
  },
  occupancyBar: {
    height: 4,
    backgroundColor: Colors.surfaceElevated,
    borderRadius: 2,
    marginBottom: Spacing.md,
    overflow: 'hidden',
  },
  occupancyFill: {
    height: '100%',
    borderRadius: 2,
  },
  stopsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  stopsText: {
    flex: 1,
    fontSize: Fonts.sizes.xs,
    color: Colors.textTertiary,
  },
  chevron: {
    marginLeft: 'auto',
  },
});
