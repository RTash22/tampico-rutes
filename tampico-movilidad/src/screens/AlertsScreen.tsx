import React, { useState } from 'react';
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
import { MOCK_ALERTS } from '../services/mockData';
import { Alert } from '../types';

export default function AlertsScreen() {
  const [filter, setFilter] = useState<'all' | 'delay' | 'detour' | 'info'>('all');

  const alerts = filter === 'all'
    ? MOCK_ALERTS
    : MOCK_ALERTS.filter(a => a.type === filter);

  const alertConfig = {
    delay: {
      icon: 'time' as const,
      color: Colors.warning,
      bg: 'rgba(255, 209, 102, 0.12)',
      label: 'Retraso',
    },
    detour: {
      icon: 'swap-horizontal' as const,
      color: Colors.danger,
      bg: 'rgba(239, 71, 111, 0.12)',
      label: 'Desvío',
    },
    suspension: {
      icon: 'close-circle' as const,
      color: Colors.dangerDark,
      bg: 'rgba(239, 71, 111, 0.12)',
      label: 'Suspensión',
    },
    info: {
      icon: 'information-circle' as const,
      color: Colors.info,
      bg: 'rgba(17, 138, 178, 0.12)',
      label: 'Información',
    },
  };

  const formatTimeAgo = (date: Date) => {
    const diff = Date.now() - date.getTime();
    const minutes = Math.floor(diff / 60000);
    if (minutes < 60) return `Hace ${minutes} min`;
    const hours = Math.floor(minutes / 60);
    return `Hace ${hours}h`;
  };

  const severityColors = {
    low: Colors.info,
    medium: Colors.warning,
    high: Colors.danger,
  };

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" />
      
      {/* Header */}
      <LinearGradient
        colors={Colors.gradientPrimary as unknown as string[]}
        style={styles.header}
      >
        <View style={styles.headerContent}>
          <View style={styles.headerTopRow}>
            <View>
              <Text style={styles.headerTitle}>Alertas</Text>
              <Text style={styles.headerSubtitle}>
                {MOCK_ALERTS.length} alertas activas
              </Text>
            </View>
            <TouchableOpacity style={styles.clearBtn}>
              <Ionicons name="checkmark-done" size={18} color={Colors.white} />
              <Text style={styles.clearText}>Marcar leídas</Text>
            </TouchableOpacity>
          </View>
        </View>
      </LinearGradient>

      {/* Filter Chips */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.filterScroll}
        style={styles.filterContainer}
      >
        {[
          { key: 'all' as const, label: 'Todas', icon: 'list' as const },
          { key: 'delay' as const, label: 'Retrasos', icon: 'time' as const },
          { key: 'detour' as const, label: 'Desvíos', icon: 'swap-horizontal' as const },
          { key: 'info' as const, label: 'Info', icon: 'information-circle' as const },
        ].map(item => (
          <TouchableOpacity
            key={item.key}
            style={[
              styles.filterChip,
              filter === item.key && styles.filterChipActive,
            ]}
            onPress={() => setFilter(item.key)}
          >
            <Ionicons
              name={item.icon}
              size={16}
              color={filter === item.key ? Colors.white : Colors.textSecondary}
            />
            <Text style={[
              styles.filterChipText,
              filter === item.key && styles.filterChipTextActive,
            ]}>
              {item.label}
            </Text>
          </TouchableOpacity>
        ))}
      </ScrollView>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        {alerts.length === 0 ? (
          <View style={styles.emptyState}>
            <Ionicons name="checkmark-circle-outline" size={64} color={Colors.success} />
            <Text style={styles.emptyTitle}>Sin alertas</Text>
            <Text style={styles.emptySubtitle}>No hay alertas de este tipo</Text>
          </View>
        ) : (
          alerts.map((alert) => {
            const config = alertConfig[alert.type];
            return (
              <TouchableOpacity key={alert.id} style={styles.alertCard} activeOpacity={0.7}>
                <View style={[styles.severityStrip, { backgroundColor: severityColors[alert.severity] }]} />
                <View style={styles.alertBody}>
                  <View style={styles.alertTopRow}>
                    <View style={[styles.alertIconContainer, { backgroundColor: config.bg }]}>
                      <Ionicons name={config.icon} size={22} color={config.color} />
                    </View>
                    <View style={styles.alertMeta}>
                      <View style={[styles.typeBadge, { backgroundColor: config.bg }]}>
                        <Text style={[styles.typeBadgeText, { color: config.color }]}>
                          {config.label}
                        </Text>
                      </View>
                      <Text style={styles.alertTime}>{formatTimeAgo(alert.createdAt)}</Text>
                    </View>
                  </View>
                  <Text style={styles.alertTitle}>{alert.title}</Text>
                  <Text style={styles.alertMessage}>{alert.message}</Text>
                  {alert.routeId && (
                    <View style={styles.routeTag}>
                      <Ionicons name="bus-outline" size={12} color={Colors.primary} />
                      <Text style={styles.routeTagText}>
                        Ruta {alert.routeId.replace('r', '')}
                      </Text>
                    </View>
                  )}
                </View>
              </TouchableOpacity>
            );
          })
        )}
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
  headerContent: {},
  headerTopRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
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
  clearBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.2)',
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    borderRadius: Radius.full,
    gap: 6,
  },
  clearText: {
    fontSize: Fonts.sizes.xs,
    fontWeight: '600',
    color: Colors.white,
  },

  // Filters
  filterContainer: {
    marginTop: -14,
  },
  filterScroll: {
    paddingHorizontal: Spacing.xl,
    gap: Spacing.sm,
  },
  filterChip: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.white,
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.sm,
    borderRadius: Radius.full,
    gap: 6,
    ...Shadows.sm,
  },
  filterChipActive: {
    backgroundColor: Colors.primary,
  },
  filterChipText: {
    fontSize: Fonts.sizes.sm,
    fontWeight: '600',
    color: Colors.textSecondary,
  },
  filterChipTextActive: {
    color: Colors.white,
  },

  scrollContent: {
    paddingHorizontal: Spacing.xl,
    paddingTop: Spacing.xl,
  },

  // Alert Card
  alertCard: {
    flexDirection: 'row',
    backgroundColor: Colors.white,
    borderRadius: Radius.lg,
    marginBottom: Spacing.md,
    overflow: 'hidden',
    ...Shadows.sm,
  },
  severityStrip: {
    width: 4,
  },
  alertBody: {
    flex: 1,
    padding: Spacing.lg,
  },
  alertTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: Spacing.md,
  },
  alertIconContainer: {
    width: 44,
    height: 44,
    borderRadius: Radius.md,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: Spacing.md,
  },
  alertMeta: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  typeBadge: {
    paddingHorizontal: Spacing.sm,
    paddingVertical: 2,
    borderRadius: Radius.sm,
  },
  typeBadgeText: {
    fontSize: Fonts.sizes.xs,
    fontWeight: '700',
  },
  alertTime: {
    fontSize: Fonts.sizes.xs,
    color: Colors.textTertiary,
  },
  alertTitle: {
    fontSize: Fonts.sizes.md,
    fontWeight: '700',
    color: Colors.textPrimary,
    marginBottom: Spacing.xs,
  },
  alertMessage: {
    fontSize: Fonts.sizes.sm,
    color: Colors.textSecondary,
    lineHeight: 20,
    marginBottom: Spacing.md,
  },
  routeTag: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.primaryGhost,
    paddingHorizontal: Spacing.sm,
    paddingVertical: 4,
    borderRadius: Radius.sm,
    gap: 4,
    alignSelf: 'flex-start',
  },
  routeTagText: {
    fontSize: Fonts.sizes.xs,
    fontWeight: '600',
    color: Colors.primary,
  },

  // Empty State
  emptyState: {
    alignItems: 'center',
    paddingTop: Spacing.massive,
  },
  emptyTitle: {
    fontSize: Fonts.sizes.xl,
    fontWeight: '700',
    color: Colors.textPrimary,
    marginTop: Spacing.lg,
  },
  emptySubtitle: {
    fontSize: Fonts.sizes.md,
    color: Colors.textSecondary,
    marginTop: Spacing.sm,
  },
});
