import React from 'react';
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

export default function RouteDetailScreen({ route, navigation }: any) {
  const routeId = route?.params?.routeId || 'r1';
  const routeData = MOCK_ROUTES.find(r => r.id === routeId) || MOCK_ROUTES[0];
  const units = generateUnits().filter(u => u.routeId === routeId);
  const activeUnits = units.filter(u => u.status === 'active');

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" />
      
      {/* Header */}
      <LinearGradient
        colors={[routeData.color, routeData.color + 'DD']}
        style={styles.header}
      >
        <View style={styles.headerTop}>
          <TouchableOpacity style={styles.backBtn} onPress={() => navigation.goBack()}>
            <Ionicons name="arrow-back" size={22} color={Colors.white} />
          </TouchableOpacity>
          <TouchableOpacity style={styles.backBtn}>
            <Ionicons name="heart-outline" size={22} color={Colors.white} />
          </TouchableOpacity>
        </View>
        <View style={styles.headerInfo}>
          <View style={styles.routeBadge}>
            <Text style={styles.routeBadgeText}>{routeData.shortName}</Text>
          </View>
          <Text style={styles.routeName}>{routeData.name}</Text>
          <View style={styles.headerStats}>
            <View style={styles.headerStat}>
              <Ionicons name="time-outline" size={16} color="rgba(255,255,255,0.8)" />
              <Text style={styles.headerStatText}>{routeData.estimatedDuration} min</Text>
            </View>
            <View style={styles.headerStat}>
              <Ionicons name="resize-outline" size={16} color="rgba(255,255,255,0.8)" />
              <Text style={styles.headerStatText}>{routeData.distance} km</Text>
            </View>
            <View style={styles.headerStat}>
              <Ionicons name="bus-outline" size={16} color="rgba(255,255,255,0.8)" />
              <Text style={styles.headerStatText}>{activeUnits.length} activas</Text>
            </View>
          </View>
        </View>
      </LinearGradient>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        {/* ETA Card */}
        <View style={styles.etaCard}>
          <View style={styles.etaIcon}>
            <Ionicons name="timer-outline" size={24} color={Colors.primary} />
          </View>
          <View style={styles.etaInfo}>
            <Text style={styles.etaLabel}>Próxima unidad</Text>
            <Text style={styles.etaValue}>
              {units[0]?.eta || 5} minutos
            </Text>
          </View>
          <View style={styles.etaBadge}>
            <Text style={styles.etaBadgeText}>ETA</Text>
          </View>
        </View>

        {/* Stops Timeline */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Paradas ({routeData.stops.length})</Text>
          {routeData.stops.map((stop, index) => {
            const isFirst = index === 0;
            const isLast = index === routeData.stops.length - 1;
            const hasUnit = units.some(u => u.nextStop === stop.name);

            return (
              <View key={stop.id} style={styles.stopItem}>
                {/* Timeline line */}
                <View style={styles.timeline}>
                  {!isFirst && (
                    <View style={[styles.timelineLine, { backgroundColor: routeData.color + '30' }]} />
                  )}
                  <View
                    style={[
                      styles.timelineDot,
                      {
                        backgroundColor: isFirst || isLast ? routeData.color : Colors.white,
                        borderColor: routeData.color,
                      },
                    ]}
                  >
                    {hasUnit && (
                      <View style={[styles.busIndicator, { backgroundColor: routeData.color }]}>
                        <Ionicons name="bus" size={8} color={Colors.white} />
                      </View>
                    )}
                  </View>
                  {!isLast && (
                    <View style={[styles.timelineLineBottom, { backgroundColor: routeData.color + '30' }]} />
                  )}
                </View>
                {/* Stop info */}
                <View style={styles.stopInfo}>
                  <Text style={[styles.stopName, (isFirst || isLast) && styles.stopNameBold]}>
                    {stop.name}
                  </Text>
                  {stop.estimatedWaitTime && (
                    <Text style={styles.stopWait}>
                      Espera aprox: {stop.estimatedWaitTime} min
                    </Text>
                  )}
                </View>
                {hasUnit && (
                  <View style={[styles.nearTag, { backgroundColor: routeData.color + '15' }]}>
                    <Text style={[styles.nearTagText, { color: routeData.color }]}>Unidad cerca</Text>
                  </View>
                )}
              </View>
            );
          })}
        </View>

        {/* Active Units */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Unidades Activas ({activeUnits.length})</Text>
          {activeUnits.map(unit => (
            <View key={unit.id} style={styles.unitItem}>
              <View style={[styles.unitIcon, { backgroundColor: routeData.color + '15' }]}>
                <Ionicons name="bus" size={18} color={routeData.color} />
              </View>
              <View style={styles.unitInfo}>
                <Text style={styles.unitName}>{unit.driverName}</Text>
                <Text style={styles.unitDetail}>
                  {unit.passengers}/{unit.capacity} pasajeros · {Math.round(unit.speed)} km/h
                </Text>
              </View>
              <View style={styles.unitEta}>
                <Text style={styles.unitEtaValue}>{unit.eta}</Text>
                <Text style={styles.unitEtaLabel}>min</Text>
              </View>
            </View>
          ))}
        </View>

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
    paddingTop: Platform.OS === 'ios' ? 50 : 30,
    paddingBottom: Spacing.xxl,
    paddingHorizontal: Spacing.xl,
    borderBottomLeftRadius: Radius.xxl,
    borderBottomRightRadius: Radius.xxl,
  },
  headerTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: Spacing.lg,
  },
  backBtn: {
    width: 40,
    height: 40,
    borderRadius: Radius.md,
    backgroundColor: 'rgba(255,255,255,0.2)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerInfo: {},
  routeBadge: {
    backgroundColor: 'rgba(255,255,255,0.25)',
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.xs,
    borderRadius: Radius.sm,
    alignSelf: 'flex-start',
    marginBottom: Spacing.sm,
  },
  routeBadgeText: {
    fontSize: Fonts.sizes.sm,
    fontWeight: '800',
    color: Colors.white,
  },
  routeName: {
    fontSize: Fonts.sizes.xl,
    fontWeight: '700',
    color: Colors.white,
    marginBottom: Spacing.md,
  },
  headerStats: {
    flexDirection: 'row',
    gap: Spacing.xl,
  },
  headerStat: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  headerStatText: {
    fontSize: Fonts.sizes.sm,
    color: 'rgba(255,255,255,0.8)',
    fontWeight: '600',
  },
  scrollContent: {
    paddingHorizontal: Spacing.xl,
    paddingTop: Spacing.xl,
  },

  // ETA Card
  etaCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.white,
    padding: Spacing.lg,
    borderRadius: Radius.lg,
    ...Shadows.md,
    marginBottom: Spacing.xxl,
  },
  etaIcon: {
    width: 48,
    height: 48,
    borderRadius: Radius.md,
    backgroundColor: Colors.primaryGhost,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: Spacing.md,
  },
  etaInfo: {
    flex: 1,
  },
  etaLabel: {
    fontSize: Fonts.sizes.sm,
    color: Colors.textSecondary,
  },
  etaValue: {
    fontSize: Fonts.sizes.xl,
    fontWeight: '800',
    color: Colors.textPrimary,
  },
  etaBadge: {
    backgroundColor: Colors.primary,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.xs,
    borderRadius: Radius.full,
  },
  etaBadgeText: {
    fontSize: Fonts.sizes.xs,
    fontWeight: '700',
    color: Colors.white,
  },

  // Section
  section: {
    marginBottom: Spacing.xxl,
  },
  sectionTitle: {
    fontSize: Fonts.sizes.lg,
    fontWeight: '700',
    color: Colors.textPrimary,
    marginBottom: Spacing.lg,
  },

  // Stops
  stopItem: {
    flexDirection: 'row',
    alignItems: 'center',
    minHeight: 52,
  },
  timeline: {
    width: 40,
    alignItems: 'center',
    position: 'relative',
  },
  timelineDot: {
    width: 14,
    height: 14,
    borderRadius: 7,
    borderWidth: 2,
    zIndex: 1,
  },
  timelineLine: {
    position: 'absolute',
    top: 0,
    width: 2,
    height: '50%',
  },
  timelineLineBottom: {
    position: 'absolute',
    bottom: 0,
    width: 2,
    height: '50%',
  },
  busIndicator: {
    position: 'absolute',
    top: -8,
    right: -12,
    width: 16,
    height: 16,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stopInfo: {
    flex: 1,
    paddingVertical: Spacing.sm,
  },
  stopName: {
    fontSize: Fonts.sizes.md,
    color: Colors.textPrimary,
  },
  stopNameBold: {
    fontWeight: '700',
  },
  stopWait: {
    fontSize: Fonts.sizes.xs,
    color: Colors.textTertiary,
    marginTop: 2,
  },
  nearTag: {
    paddingHorizontal: Spacing.sm,
    paddingVertical: 2,
    borderRadius: Radius.sm,
  },
  nearTagText: {
    fontSize: 10,
    fontWeight: '700',
  },

  // Units
  unitItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.white,
    padding: Spacing.lg,
    borderRadius: Radius.lg,
    marginBottom: Spacing.sm,
    ...Shadows.sm,
  },
  unitIcon: {
    width: 44,
    height: 44,
    borderRadius: Radius.md,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: Spacing.md,
  },
  unitInfo: {
    flex: 1,
  },
  unitName: {
    fontSize: Fonts.sizes.md,
    fontWeight: '600',
    color: Colors.textPrimary,
  },
  unitDetail: {
    fontSize: Fonts.sizes.sm,
    color: Colors.textSecondary,
    marginTop: 2,
  },
  unitEta: {
    alignItems: 'center',
  },
  unitEtaValue: {
    fontSize: Fonts.sizes.xl,
    fontWeight: '800',
    color: Colors.primary,
  },
  unitEtaLabel: {
    fontSize: Fonts.sizes.xs,
    color: Colors.textTertiary,
  },
});
