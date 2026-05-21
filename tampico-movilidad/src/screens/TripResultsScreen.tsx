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
import { generateTripResults } from '../services/mockData';

export default function TripResultsScreen({ route, navigation }: any) {
  const origin = route?.params?.origin || 'Mi ubicación';
  const destination = route?.params?.destination || 'Destino';
  const results = generateTripResults();

  const formatTime = (date: Date) => {
    return date.toLocaleTimeString('es-MX', { hour: '2-digit', minute: '2-digit' });
  };

  return (
    <View style={styles.container}>
      <StatusBar barStyle="dark-content" />
      
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity style={styles.backBtn} onPress={() => navigation.goBack()}>
          <Ionicons name="arrow-back" size={22} color={Colors.textPrimary} />
        </TouchableOpacity>
        <View style={styles.headerInfo}>
          <Text style={styles.headerFrom} numberOfLines={1}>{origin}</Text>
          <Ionicons name="arrow-forward" size={14} color={Colors.textTertiary} />
          <Text style={styles.headerTo} numberOfLines={1}>{destination}</Text>
        </View>
        <TouchableOpacity style={styles.backBtn}>
          <Ionicons name="options-outline" size={20} color={Colors.textPrimary} />
        </TouchableOpacity>
      </View>

      {/* Results count */}
      <View style={styles.resultsHeader}>
        <Text style={styles.resultsCount}>{results.length} rutas encontradas</Text>
        <Text style={styles.resultsSorted}>Ordenado por tiempo</Text>
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        {results.map((trip) => (
          <TouchableOpacity key={trip.id} style={styles.resultCard} activeOpacity={0.7}>
            {/* Best badge */}
            {trip.isBest && (
              <LinearGradient
                colors={Colors.gradientSuccess as unknown as string[]}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 0 }}
                style={styles.bestBadge}
              >
                <Ionicons name="flash" size={12} color={Colors.white} />
                <Text style={styles.bestText}>Mejor opción</Text>
              </LinearGradient>
            )}

            <View style={styles.resultBody}>
              {/* Time row */}
              <View style={styles.timeRow}>
                <View style={styles.timeBlock}>
                  <Text style={styles.timeValue}>{formatTime(trip.departureTime)}</Text>
                  <Text style={styles.timeLabel}>Salida</Text>
                </View>
                <View style={styles.timeLine}>
                  <View style={styles.timeDot} />
                  <View style={styles.timeLineBar}>
                    {trip.routes.map((r, i) => (
                      <View
                        key={i}
                        style={[
                          styles.routeSegment,
                          {
                            backgroundColor: r.routeColor,
                            flex: r.duration,
                          },
                        ]}
                      />
                    ))}
                  </View>
                  <View style={styles.timeDot} />
                </View>
                <View style={[styles.timeBlock, { alignItems: 'flex-end' }]}>
                  <Text style={styles.timeValue}>{formatTime(trip.arrivalTime)}</Text>
                  <Text style={styles.timeLabel}>Llegada</Text>
                </View>
              </View>

              {/* Duration badge */}
              <View style={styles.durationRow}>
                <View style={styles.durationBadge}>
                  <Ionicons name="time-outline" size={14} color={Colors.primary} />
                  <Text style={styles.durationText}>{trip.totalDuration} min</Text>
                </View>
                <View style={styles.durationBadge}>
                  <Ionicons name="resize-outline" size={14} color={Colors.textTertiary} />
                  <Text style={styles.durationTextLight}>{trip.totalDistance} km</Text>
                </View>
                {trip.transfers > 0 && (
                  <View style={styles.durationBadge}>
                    <Ionicons name="git-branch-outline" size={14} color={Colors.accent} />
                    <Text style={styles.durationTextLight}>
                      {trip.transfers} transbordo{trip.transfers > 1 ? 's' : ''}
                    </Text>
                  </View>
                )}
                <View style={styles.durationBadge}>
                  <Ionicons name="walk-outline" size={14} color={Colors.textTertiary} />
                  <Text style={styles.durationTextLight}>{trip.walkingDistance}m</Text>
                </View>
              </View>

              {/* Route details */}
              <View style={styles.routeDetails}>
                {trip.routes.map((r, i) => (
                  <View key={i} style={styles.routeDetailItem}>
                    <View style={[styles.routeDetailBadge, { backgroundColor: r.routeColor + '15' }]}>
                      <Ionicons name="bus" size={14} color={r.routeColor} />
                      <Text style={[styles.routeDetailName, { color: r.routeColor }]}>
                        {r.routeName}
                      </Text>
                    </View>
                    <Text style={styles.routeDetailInfo}>
                      {r.boardingStop.name} → {r.alightingStop.name}
                    </Text>
                    <Text style={styles.routeDetailWait}>
                      Espera: {r.waitTime} min · Viaje: {r.duration} min
                    </Text>
                  </View>
                ))}
              </View>

              {/* Action */}
              <TouchableOpacity style={styles.selectBtn}>
                <Text style={styles.selectBtnText}>Seleccionar ruta</Text>
                <Ionicons name="arrow-forward" size={16} color={Colors.primary} />
              </TouchableOpacity>
            </View>
          </TouchableOpacity>
        ))}
        <View style={{ height: 40 }} />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
    paddingTop: Platform.OS === 'ios' ? 50 : 30,
  },

  // Header
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: Spacing.xl,
    marginBottom: Spacing.md,
  },
  backBtn: {
    width: 40,
    height: 40,
    borderRadius: Radius.md,
    backgroundColor: Colors.surfaceElevated,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerInfo: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.sm,
    paddingHorizontal: Spacing.md,
  },
  headerFrom: {
    fontSize: Fonts.sizes.sm,
    fontWeight: '600',
    color: Colors.textPrimary,
    maxWidth: '40%',
  },
  headerTo: {
    fontSize: Fonts.sizes.sm,
    fontWeight: '600',
    color: Colors.primary,
    maxWidth: '40%',
  },

  // Results Header
  resultsHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: Spacing.xl,
    marginBottom: Spacing.lg,
  },
  resultsCount: {
    fontSize: Fonts.sizes.md,
    fontWeight: '700',
    color: Colors.textPrimary,
  },
  resultsSorted: {
    fontSize: Fonts.sizes.xs,
    color: Colors.textTertiary,
  },

  scrollContent: {
    paddingHorizontal: Spacing.xl,
  },

  // Result Card
  resultCard: {
    backgroundColor: Colors.white,
    borderRadius: Radius.xl,
    marginBottom: Spacing.lg,
    overflow: 'hidden',
    ...Shadows.md,
  },
  bestBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: Spacing.sm,
    gap: 6,
  },
  bestText: {
    fontSize: Fonts.sizes.xs,
    fontWeight: '700',
    color: Colors.white,
  },
  resultBody: {
    padding: Spacing.lg,
  },

  // Time
  timeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: Spacing.lg,
  },
  timeBlock: {
    width: 60,
  },
  timeValue: {
    fontSize: Fonts.sizes.lg,
    fontWeight: '800',
    color: Colors.textPrimary,
  },
  timeLabel: {
    fontSize: Fonts.sizes.xs,
    color: Colors.textTertiary,
  },
  timeLine: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: Spacing.sm,
  },
  timeDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: Colors.textTertiary,
  },
  timeLineBar: {
    flex: 1,
    height: 4,
    flexDirection: 'row',
    borderRadius: 2,
    overflow: 'hidden',
    marginHorizontal: 4,
    gap: 2,
  },
  routeSegment: {
    height: '100%',
    borderRadius: 2,
  },

  // Duration
  durationRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.sm,
    marginBottom: Spacing.lg,
  },
  durationBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: Colors.surfaceElevated,
    paddingHorizontal: Spacing.sm,
    paddingVertical: 4,
    borderRadius: Radius.sm,
  },
  durationText: {
    fontSize: Fonts.sizes.xs,
    fontWeight: '700',
    color: Colors.primary,
  },
  durationTextLight: {
    fontSize: Fonts.sizes.xs,
    fontWeight: '600',
    color: Colors.textSecondary,
  },

  // Route Details
  routeDetails: {
    marginBottom: Spacing.lg,
  },
  routeDetailItem: {
    marginBottom: Spacing.md,
  },
  routeDetailBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: Spacing.sm,
    paddingVertical: 4,
    borderRadius: Radius.sm,
    alignSelf: 'flex-start',
    marginBottom: 4,
  },
  routeDetailName: {
    fontSize: Fonts.sizes.sm,
    fontWeight: '700',
  },
  routeDetailInfo: {
    fontSize: Fonts.sizes.sm,
    color: Colors.textPrimary,
    marginLeft: Spacing.sm,
  },
  routeDetailWait: {
    fontSize: Fonts.sizes.xs,
    color: Colors.textTertiary,
    marginLeft: Spacing.sm,
    marginTop: 2,
  },

  // Select
  selectBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1.5,
    borderColor: Colors.primary,
    paddingVertical: Spacing.md,
    borderRadius: Radius.lg,
    gap: Spacing.sm,
  },
  selectBtnText: {
    fontSize: Fonts.sizes.md,
    fontWeight: '700',
    color: Colors.primary,
  },
});
