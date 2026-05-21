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
import { MOCK_TRIP_HISTORY, MOCK_FAVORITES } from '../services/mockData';

export default function ProfileScreen() {
  const menuItems = [
    { icon: 'star-outline' as const, label: 'Rutas Favoritas', count: MOCK_FAVORITES.length, color: Colors.accent },
    { icon: 'time-outline' as const, label: 'Historial de Viajes', count: MOCK_TRIP_HISTORY.length, color: Colors.primary },
    { icon: 'notifications-outline' as const, label: 'Notificaciones', color: Colors.info },
    { icon: 'settings-outline' as const, label: 'Configuración', color: Colors.textSecondary },
    { icon: 'help-circle-outline' as const, label: 'Ayuda y Soporte', color: Colors.success },
    { icon: 'information-circle-outline' as const, label: 'Acerca de', color: Colors.textTertiary },
  ];

  const formatDate = (date: Date) => {
    return date.toLocaleDateString('es-MX', { day: 'numeric', month: 'short' });
  };

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" />
      
      {/* Header */}
      <LinearGradient
        colors={Colors.gradientHero as unknown as string[]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={styles.header}
      >
        <View style={styles.avatarContainer}>
          <LinearGradient
            colors={['rgba(255,255,255,0.3)', 'rgba(255,255,255,0.1)']}
            style={styles.avatar}
          >
            <Ionicons name="person" size={40} color={Colors.white} />
          </LinearGradient>
          <TouchableOpacity style={styles.editAvatarBtn}>
            <Ionicons name="camera" size={14} color={Colors.white} />
          </TouchableOpacity>
        </View>
        <Text style={styles.userName}>Usuario</Text>
        <Text style={styles.userEmail}>usuario@tampico.mx</Text>
        
        {/* Quick stats */}
        <View style={styles.profileStats}>
          <View style={styles.profileStat}>
            <Text style={styles.profileStatValue}>{MOCK_TRIP_HISTORY.length}</Text>
            <Text style={styles.profileStatLabel}>Viajes</Text>
          </View>
          <View style={styles.profileStatDivider} />
          <View style={styles.profileStat}>
            <Text style={styles.profileStatValue}>{MOCK_FAVORITES.length}</Text>
            <Text style={styles.profileStatLabel}>Favoritos</Text>
          </View>
          <View style={styles.profileStatDivider} />
          <View style={styles.profileStat}>
            <Text style={styles.profileStatValue}>
              {MOCK_TRIP_HISTORY.reduce((s, t) => s + t.distance, 0).toFixed(1)}
            </Text>
            <Text style={styles.profileStatLabel}>km total</Text>
          </View>
        </View>
      </LinearGradient>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        {/* Menu Items */}
        <View style={styles.menuCard}>
          {menuItems.map((item, index) => (
            <TouchableOpacity key={item.label} style={styles.menuItem} activeOpacity={0.6}>
              <View style={[styles.menuIcon, { backgroundColor: item.color + '12' }]}>
                <Ionicons name={item.icon} size={20} color={item.color} />
              </View>
              <Text style={styles.menuLabel}>{item.label}</Text>
              {item.count !== undefined && (
                <View style={styles.menuCount}>
                  <Text style={styles.menuCountText}>{item.count}</Text>
                </View>
              )}
              <Ionicons name="chevron-forward" size={18} color={Colors.textTertiary} />
              {index < menuItems.length - 1 && <View style={styles.menuDivider} />}
            </TouchableOpacity>
          ))}
        </View>

        {/* Recent Trips */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Últimos Viajes</Text>
          {MOCK_TRIP_HISTORY.map(trip => (
            <View key={trip.id} style={styles.tripCard}>
              <View style={styles.tripIcon}>
                <Ionicons name="navigate" size={18} color={Colors.primary} />
              </View>
              <View style={styles.tripInfo}>
                <Text style={styles.tripRoute}>
                  {trip.origin} → {trip.destination}
                </Text>
                <Text style={styles.tripMeta}>
                  {trip.route} · {trip.duration} min · {trip.distance} km
                </Text>
              </View>
              <Text style={styles.tripDate}>{formatDate(trip.date)}</Text>
            </View>
          ))}
        </View>

        {/* Logout */}
        <TouchableOpacity style={styles.logoutBtn} activeOpacity={0.7}>
          <Ionicons name="log-out-outline" size={20} color={Colors.danger} />
          <Text style={styles.logoutText}>Cerrar Sesión</Text>
        </TouchableOpacity>

        <Text style={styles.version}>Tampico Movilidad v1.0.0</Text>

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
    paddingBottom: Spacing.xxl,
    paddingHorizontal: Spacing.xl,
    alignItems: 'center',
    borderBottomLeftRadius: Radius.xxl,
    borderBottomRightRadius: Radius.xxl,
  },
  avatarContainer: {
    position: 'relative',
    marginBottom: Spacing.md,
  },
  avatar: {
    width: 80,
    height: 80,
    borderRadius: 40,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 3,
    borderColor: 'rgba(255,255,255,0.3)',
  },
  editAvatarBtn: {
    position: 'absolute',
    bottom: 0,
    right: -4,
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: Colors.accent,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: Colors.white,
  },
  userName: {
    fontSize: Fonts.sizes.xl,
    fontWeight: '700',
    color: Colors.white,
  },
  userEmail: {
    fontSize: Fonts.sizes.sm,
    color: 'rgba(255,255,255,0.7)',
    marginTop: 2,
  },
  profileStats: {
    flexDirection: 'row',
    backgroundColor: 'rgba(255,255,255,0.15)',
    borderRadius: Radius.lg,
    paddingVertical: Spacing.lg,
    paddingHorizontal: Spacing.xxl,
    marginTop: Spacing.xl,
    gap: Spacing.xl,
  },
  profileStat: {
    flex: 1,
    alignItems: 'center',
  },
  profileStatValue: {
    fontSize: Fonts.sizes.xl,
    fontWeight: '800',
    color: Colors.white,
  },
  profileStatLabel: {
    fontSize: Fonts.sizes.xs,
    color: 'rgba(255,255,255,0.7)',
    marginTop: 2,
  },
  profileStatDivider: {
    width: 1,
    backgroundColor: 'rgba(255,255,255,0.2)',
  },

  scrollContent: {
    paddingHorizontal: Spacing.xl,
    paddingTop: Spacing.xl,
  },

  // Menu
  menuCard: {
    backgroundColor: Colors.white,
    borderRadius: Radius.xl,
    ...Shadows.sm,
    marginBottom: Spacing.xxl,
  },
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.lg,
    position: 'relative',
  },
  menuIcon: {
    width: 40,
    height: 40,
    borderRadius: Radius.md,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: Spacing.md,
  },
  menuLabel: {
    flex: 1,
    fontSize: Fonts.sizes.md,
    fontWeight: '500',
    color: Colors.textPrimary,
  },
  menuCount: {
    backgroundColor: Colors.primaryGhost,
    paddingHorizontal: Spacing.sm,
    paddingVertical: 2,
    borderRadius: Radius.full,
    marginRight: Spacing.sm,
  },
  menuCountText: {
    fontSize: Fonts.sizes.xs,
    fontWeight: '700',
    color: Colors.primary,
  },
  menuDivider: {
    position: 'absolute',
    bottom: 0,
    left: 72,
    right: Spacing.lg,
    height: 1,
    backgroundColor: Colors.borderLight,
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

  // Trips
  tripCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.white,
    padding: Spacing.lg,
    borderRadius: Radius.lg,
    marginBottom: Spacing.sm,
    ...Shadows.sm,
  },
  tripIcon: {
    width: 40,
    height: 40,
    borderRadius: Radius.md,
    backgroundColor: Colors.primaryGhost,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: Spacing.md,
  },
  tripInfo: {
    flex: 1,
  },
  tripRoute: {
    fontSize: Fonts.sizes.md,
    fontWeight: '600',
    color: Colors.textPrimary,
  },
  tripMeta: {
    fontSize: Fonts.sizes.xs,
    color: Colors.textTertiary,
    marginTop: 2,
  },
  tripDate: {
    fontSize: Fonts.sizes.xs,
    color: Colors.textTertiary,
    fontWeight: '600',
  },

  // Logout
  logoutBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Colors.danger + '08',
    paddingVertical: Spacing.lg,
    borderRadius: Radius.lg,
    gap: Spacing.sm,
    marginBottom: Spacing.lg,
  },
  logoutText: {
    fontSize: Fonts.sizes.md,
    fontWeight: '600',
    color: Colors.danger,
  },

  version: {
    textAlign: 'center',
    fontSize: Fonts.sizes.xs,
    color: Colors.textTertiary,
  },
});
