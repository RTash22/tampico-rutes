import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  TextInput,
  Platform,
  StatusBar,
  KeyboardAvoidingView,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Colors, Fonts, Spacing, Radius, Shadows } from '../constants/theme';

const SUGGESTIONS = [
  { icon: 'home-outline' as const, label: 'Casa', sub: 'Col. Altamira' },
  { icon: 'briefcase-outline' as const, label: 'Trabajo', sub: 'Centro Histórico' },
  { icon: 'school-outline' as const, label: 'Universidad', sub: 'UAT Campus' },
  { icon: 'cart-outline' as const, label: 'Plaza Crystal', sub: 'Av. Hidalgo 1500' },
  { icon: 'airplane-outline' as const, label: 'Aeropuerto', sub: 'Aeropuerto Intl. Tampico' },
];

const RECENT = [
  { label: 'Playa Miramar', sub: 'Blvd. Costero' },
  { label: 'Hospital Civil', sub: 'Av. Universidad' },
];

export default function TripSearchScreen({ navigation }: any) {
  const [origin, setOrigin] = useState('Mi ubicación actual');
  const [destination, setDestination] = useState('');
  const [focusedField, setFocusedField] = useState<'origin' | 'destination'>('destination');

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <StatusBar barStyle="dark-content" />
      
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity style={styles.backBtn} onPress={() => navigation.goBack()}>
          <Ionicons name="arrow-back" size={22} color={Colors.textPrimary} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Planifica tu viaje</Text>
        <View style={{ width: 40 }} />
      </View>

      {/* Search Inputs */}
      <View style={styles.searchCard}>
        {/* Origin */}
        <View style={styles.inputRow}>
          <View style={styles.inputDotContainer}>
            <View style={[styles.inputDot, { backgroundColor: Colors.success }]} />
            <View style={styles.inputDotLine} />
          </View>
          <View style={[
            styles.inputField,
            focusedField === 'origin' && styles.inputFieldFocused,
          ]}>
            <Ionicons name="navigate" size={16} color={Colors.success} />
            <TextInput
              style={styles.input}
              value={origin}
              onChangeText={setOrigin}
              placeholder="Punto de origen"
              placeholderTextColor={Colors.textTertiary}
              onFocus={() => setFocusedField('origin')}
            />
            {origin.length > 0 && (
              <TouchableOpacity onPress={() => setOrigin('')}>
                <Ionicons name="close-circle" size={18} color={Colors.textTertiary} />
              </TouchableOpacity>
            )}
          </View>
        </View>

        {/* Destination */}
        <View style={styles.inputRow}>
          <View style={styles.inputDotContainer}>
            <View style={[styles.inputDot, { backgroundColor: Colors.danger }]} />
          </View>
          <View style={[
            styles.inputField,
            focusedField === 'destination' && styles.inputFieldFocused,
          ]}>
            <Ionicons name="location" size={16} color={Colors.danger} />
            <TextInput
              style={styles.input}
              value={destination}
              onChangeText={setDestination}
              placeholder="¿A dónde quieres ir?"
              placeholderTextColor={Colors.textTertiary}
              onFocus={() => setFocusedField('destination')}
              autoFocus
            />
            {destination.length > 0 && (
              <TouchableOpacity onPress={() => setDestination('')}>
                <Ionicons name="close-circle" size={18} color={Colors.textTertiary} />
              </TouchableOpacity>
            )}
          </View>
        </View>

        {/* Swap button */}
        <TouchableOpacity
          style={styles.swapBtn}
          onPress={() => {
            const temp = origin;
            setOrigin(destination);
            setDestination(temp);
          }}
        >
          <Ionicons name="swap-vertical" size={18} color={Colors.primary} />
        </TouchableOpacity>
      </View>

      {/* Search Button */}
      <TouchableOpacity
        style={[
          styles.searchBtn,
          (!origin || !destination) && styles.searchBtnDisabled,
        ]}
        onPress={() => {
          if (origin && destination) {
            navigation.navigate('TripResults', { origin, destination });
          }
        }}
        disabled={!origin || !destination}
      >
        <Ionicons name="search" size={20} color={Colors.white} />
        <Text style={styles.searchBtnText}>Buscar ruta óptima</Text>
      </TouchableOpacity>

      {/* Suggestions */}
      <View style={styles.suggestionsSection}>
        <Text style={styles.suggestionsTitle}>Lugares frecuentes</Text>
        {SUGGESTIONS.map((item) => (
          <TouchableOpacity
            key={item.label}
            style={styles.suggestionItem}
            onPress={() => {
              if (focusedField === 'destination') {
                setDestination(item.label);
              } else {
                setOrigin(item.label);
              }
            }}
          >
            <View style={styles.suggestionIcon}>
              <Ionicons name={item.icon} size={18} color={Colors.primary} />
            </View>
            <View style={styles.suggestionInfo}>
              <Text style={styles.suggestionLabel}>{item.label}</Text>
              <Text style={styles.suggestionSub}>{item.sub}</Text>
            </View>
          </TouchableOpacity>
        ))}
      </View>

      {/* Recent searches */}
      <View style={styles.suggestionsSection}>
        <Text style={styles.suggestionsTitle}>Búsquedas recientes</Text>
        {RECENT.map((item) => (
          <TouchableOpacity
            key={item.label}
            style={styles.suggestionItem}
            onPress={() => {
              if (focusedField === 'destination') {
                setDestination(item.label);
              } else {
                setOrigin(item.label);
              }
            }}
          >
            <View style={[styles.suggestionIcon, { backgroundColor: Colors.surfaceElevated }]}>
              <Ionicons name="time-outline" size={18} color={Colors.textTertiary} />
            </View>
            <View style={styles.suggestionInfo}>
              <Text style={styles.suggestionLabel}>{item.label}</Text>
              <Text style={styles.suggestionSub}>{item.sub}</Text>
            </View>
          </TouchableOpacity>
        ))}
      </View>
    </KeyboardAvoidingView>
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
    marginBottom: Spacing.xl,
  },
  backBtn: {
    width: 40,
    height: 40,
    borderRadius: Radius.md,
    backgroundColor: Colors.surfaceElevated,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitle: {
    flex: 1,
    fontSize: Fonts.sizes.lg,
    fontWeight: '700',
    color: Colors.textPrimary,
    textAlign: 'center',
  },

  // Search Card
  searchCard: {
    backgroundColor: Colors.white,
    marginHorizontal: Spacing.xl,
    borderRadius: Radius.xl,
    padding: Spacing.lg,
    ...Shadows.md,
    position: 'relative',
  },
  inputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: Spacing.sm,
  },
  inputDotContainer: {
    width: 24,
    alignItems: 'center',
  },
  inputDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
  },
  inputDotLine: {
    width: 2,
    height: 24,
    backgroundColor: Colors.border,
    marginTop: 4,
  },
  inputField: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.surfaceElevated,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.md,
    borderRadius: Radius.md,
    gap: Spacing.sm,
    borderWidth: 1.5,
    borderColor: 'transparent',
  },
  inputFieldFocused: {
    borderColor: Colors.primary + '40',
    backgroundColor: Colors.primaryGhost,
  },
  input: {
    flex: 1,
    fontSize: Fonts.sizes.md,
    color: Colors.textPrimary,
    padding: 0,
  },
  swapBtn: {
    position: 'absolute',
    right: Spacing.lg,
    top: '50%',
    marginTop: -16,
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: Colors.primaryGhost,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: Colors.white,
    zIndex: 10,
  },

  // Search Button
  searchBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Colors.primary,
    marginHorizontal: Spacing.xl,
    marginTop: Spacing.lg,
    paddingVertical: Spacing.lg,
    borderRadius: Radius.lg,
    gap: Spacing.sm,
    ...Shadows.colored(Colors.primary),
  },
  searchBtnDisabled: {
    backgroundColor: Colors.textTertiary,
    shadowOpacity: 0,
  },
  searchBtnText: {
    fontSize: Fonts.sizes.md,
    fontWeight: '700',
    color: Colors.white,
  },

  // Suggestions
  suggestionsSection: {
    paddingHorizontal: Spacing.xl,
    marginTop: Spacing.xxl,
  },
  suggestionsTitle: {
    fontSize: Fonts.sizes.sm,
    fontWeight: '700',
    color: Colors.textSecondary,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginBottom: Spacing.md,
  },
  suggestionItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: Spacing.md,
  },
  suggestionIcon: {
    width: 36,
    height: 36,
    borderRadius: Radius.sm,
    backgroundColor: Colors.primaryGhost,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: Spacing.md,
  },
  suggestionInfo: {
    flex: 1,
  },
  suggestionLabel: {
    fontSize: Fonts.sizes.md,
    fontWeight: '500',
    color: Colors.textPrimary,
  },
  suggestionSub: {
    fontSize: Fonts.sizes.xs,
    color: Colors.textTertiary,
    marginTop: 1,
  },
});
