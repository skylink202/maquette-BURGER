import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors } from '../theme/colors';

const RatingBar = ({ value, max = 10 }) => {
  const pct = (value / max) * 100;
  const barColor = value >= 7 ? colors.success : value >= 5 ? colors.warning : colors.danger;
  return (
    <View style={styles.ratingBarBg}>
      <View style={[styles.ratingBarFill, { width: `${pct}%`, backgroundColor: barColor }]} />
    </View>
  );
};

const Badge = ({ label, color, bg }) => (
  <View style={[styles.badge, { backgroundColor: bg }]}>
    <Text style={[styles.badgeText, { color }]}>{label}</Text>
  </View>
);

export const PhoneAnalysisCard = ({ data, query }) => {
  const ratingColor = data.rating >= 7 ? colors.success : data.rating >= 5 ? colors.warning : colors.danger;
  const isProfit = data.profit > 0;

  return (
    <View style={styles.card}>
      {/* Header */}
      <View style={styles.cardHeader}>
        <View style={styles.headerLeft}>
          <View style={[styles.ratingCircle, { borderColor: ratingColor }]}>
            <Text style={[styles.ratingScore, { color: ratingColor }]}>{data.rating}</Text>
            <Text style={styles.ratingMax}>/10</Text>
          </View>
          <View style={styles.headerInfo}>
            <Text style={styles.cardTitle} numberOfLines={1}>{query}</Text>
            <Text style={styles.verdict}>{data.verdict}</Text>
          </View>
        </View>
        <Badge
          label={isProfit ? `+${data.profit}€` : `${data.profit}€`}
          color={isProfit ? colors.success : colors.danger}
          bg={isProfit ? colors.successDim : colors.dangerDim}
        />
      </View>

      <RatingBar value={data.rating} />

      {/* Price Grid */}
      <View style={styles.priceGrid}>
        <View style={styles.priceItem}>
          <Ionicons name="arrow-down-circle" size={16} color={colors.neon} />
          <Text style={styles.priceLabel}>Acheter</Text>
          <Text style={[styles.priceValue, { color: colors.neon }]}>{data.buyPrice}</Text>
        </View>
        <View style={styles.priceDivider} />
        <View style={styles.priceItem}>
          <Ionicons name="construct" size={16} color={colors.warning} />
          <Text style={styles.priceLabel}>Réparation</Text>
          <Text style={[styles.priceValue, { color: colors.warning }]}>
            {data.repairCost > 0 ? `~${data.repairCost}€` : 'Aucune'}
          </Text>
        </View>
        <View style={styles.priceDivider} />
        <View style={styles.priceItem}>
          <Ionicons name="arrow-up-circle" size={16} color={colors.success} />
          <Text style={styles.priceLabel}>Revendre</Text>
          <Text style={[styles.priceValue, { color: colors.success }]}>{data.sellPrice}</Text>
        </View>
      </View>

      {/* ROI & Demand */}
      <View style={styles.statsRow}>
        <View style={[styles.statChip, { backgroundColor: colors.accentDim }]}>
          <Ionicons name="trending-up" size={14} color={colors.accentLight} />
          <Text style={[styles.statText, { color: colors.accentLight }]}>ROI {data.roi}%</Text>
        </View>
        <View style={[styles.statChip, { backgroundColor: colors.bgElevated }]}>
          <Ionicons name="flame" size={14} color={colors.warning} />
          <Text style={[styles.statText, { color: colors.warning }]}>Demande {data.demand}</Text>
        </View>
      </View>

      {/* Platforms */}
      {data.platforms?.length > 0 && (
        <View style={styles.section}>
          <Text style={styles.sectionLabel}>Meilleures plateformes</Text>
          <View style={styles.tagRow}>
            {data.platforms.map((p, i) => (
              <Badge key={i} label={p} color={colors.accentLight} bg={colors.accentDim} />
            ))}
          </View>
        </View>
      )}

      {/* Tips */}
      {data.tips?.length > 0 && (
        <View style={styles.section}>
          <Text style={styles.sectionLabel}>Conseils</Text>
          {data.tips.slice(0, 3).map((tip, i) => (
            <View key={i} style={styles.tipRow}>
              <Ionicons name="checkmark-circle" size={14} color={colors.success} style={styles.tipIcon} />
              <Text style={styles.tipText}>{tip}</Text>
            </View>
          ))}
        </View>
      )}

      {/* Risks */}
      {data.risks?.length > 0 && (
        <View style={styles.section}>
          <Text style={styles.sectionLabel}>Risques</Text>
          {data.risks.slice(0, 2).map((risk, i) => (
            <View key={i} style={styles.tipRow}>
              <Ionicons name="warning" size={14} color={colors.danger} style={styles.tipIcon} />
              <Text style={[styles.tipText, { color: colors.textSecondary }]}>{risk}</Text>
            </View>
          ))}
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.bgCard,
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: colors.border,
    marginBottom: 12,
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    marginRight: 8,
  },
  ratingCircle: {
    width: 52,
    height: 52,
    borderRadius: 26,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  ratingScore: {
    fontSize: 18,
    fontWeight: '700',
    lineHeight: 20,
  },
  ratingMax: {
    fontSize: 10,
    color: colors.textMuted,
    lineHeight: 12,
  },
  headerInfo: {
    flex: 1,
  },
  cardTitle: {
    fontSize: 15,
    fontWeight: '600',
    color: colors.textPrimary,
    marginBottom: 2,
  },
  verdict: {
    fontSize: 12,
    color: colors.textSecondary,
  },
  badge: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 20,
  },
  badgeText: {
    fontSize: 13,
    fontWeight: '700',
  },
  ratingBarBg: {
    height: 4,
    backgroundColor: colors.bgElevated,
    borderRadius: 2,
    marginBottom: 16,
    overflow: 'hidden',
  },
  ratingBarFill: {
    height: '100%',
    borderRadius: 2,
  },
  priceGrid: {
    flexDirection: 'row',
    backgroundColor: colors.bgElevated,
    borderRadius: 12,
    padding: 12,
    marginBottom: 12,
  },
  priceItem: {
    flex: 1,
    alignItems: 'center',
    gap: 4,
  },
  priceLabel: {
    fontSize: 11,
    color: colors.textMuted,
    marginTop: 2,
  },
  priceValue: {
    fontSize: 13,
    fontWeight: '600',
  },
  priceDivider: {
    width: 1,
    backgroundColor: colors.border,
    marginHorizontal: 8,
  },
  statsRow: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 12,
  },
  statChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 20,
  },
  statText: {
    fontSize: 12,
    fontWeight: '600',
  },
  section: {
    marginTop: 8,
  },
  sectionLabel: {
    fontSize: 11,
    fontWeight: '600',
    color: colors.textMuted,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginBottom: 6,
  },
  tagRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
  },
  tipRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 4,
  },
  tipIcon: {
    marginRight: 6,
    marginTop: 1,
  },
  tipText: {
    fontSize: 12,
    color: colors.textSecondary,
    flex: 1,
    lineHeight: 18,
  },
});
