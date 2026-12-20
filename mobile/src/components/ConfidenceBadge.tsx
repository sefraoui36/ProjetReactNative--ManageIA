import React from 'react';
import { StyleSheet, Text, View } from 'react-native';

export type ConfidenceLevel = 'faible' | 'moyenne' | 'elevee';

interface ConfidenceBadgeProps {
  level: ConfidenceLevel;
}

const LABELS: Record<ConfidenceLevel, string> = {
  faible: 'Confiance faible',
  moyenne: 'Confiance moyenne',
  elevee: 'Confiance élevée',
};

const COLORS: Record<ConfidenceLevel, string> = {
  faible: '#B45309',
  moyenne: '#0369A1',
  elevee: '#15803D',
};

export function ConfidenceBadge({ level }: ConfidenceBadgeProps) {
  return (
    <View style={[styles.badge, { borderColor: COLORS[level] }]}>
      <Text style={[styles.text, { color: COLORS[level] }]}>{LABELS[level]}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    alignSelf: 'flex-start',
    borderWidth: 1,
    borderRadius: 999,
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  text: {
    fontSize: 12,
    fontWeight: '600',
  },
});
