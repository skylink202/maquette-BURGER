import React, { useState, useCallback } from 'react';
import {
  View,
  Text,
  TextInput,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { colors, gradients } from '../theme/colors';

const PLATFORMS = [
  { id: 'lbc', label: 'LeBonCoin', fee: 0 },
  { id: 'ebay', label: 'eBay', fee: 12.9 },
  { id: 'backmarket', label: 'BackMarket', fee: 15 },
  { id: 'vinted', label: 'Vinted', fee: 5 },
  { id: 'fnac', label: 'Fnac/Darty', fee: 18 },
];

const InputRow = ({ label, value, onChange, icon, suffix = '€', hint }) => (
  <View style={styles.inputRow}>
    <View style={styles.inputLabelRow}>
      <Ionicons name={icon} size={14} color={colors.textMuted} />
      <Text style={styles.inputLabel}>{label}</Text>
    </View>
    <View style={styles.inputBox}>
      <TextInput
        style={styles.input}
        value={value}
        onChangeText={onChange}
        keyboardType="decimal-pad"
        placeholder="0"
        placeholderTextColor={colors.textMuted}
      />
      <Text style={styles.inputSuffix}>{suffix}</Text>
    </View>
    {hint && <Text style={styles.inputHint}>{hint}</Text>}
  </View>
);

const ResultBar = ({ label, value, max, color }) => {
  const pct = max > 0 ? Math.min((value / max) * 100, 100) : 0;
  return (
    <View style={styles.resultBar}>
      <View style={styles.resultBarHeader}>
        <Text style={styles.resultBarLabel}>{label}</Text>
        <Text style={[styles.resultBarValue, { color }]}>{value.toFixed(0)}€</Text>
      </View>
      <View style={styles.resultBarBg}>
        <View style={[styles.resultBarFill, { width: `${pct}%`, backgroundColor: color }]} />
      </View>
    </View>
  );
};

export default function CalculatorScreen() {
  const [buyPrice, setBuyPrice] = useState('');
  const [repairCost, setRepairCost] = useState('');
  const [otherCosts, setOtherCosts] = useState('');
  const [sellPrice, setSellPrice] = useState('');
  const [selectedPlatform, setSelectedPlatform] = useState('lbc');
  const [showBreakdown, setShowBreakdown] = useState(false);

  const platform = PLATFORMS.find(p => p.id === selectedPlatform);
  const buy = parseFloat(buyPrice) || 0;
  const repair = parseFloat(repairCost) || 0;
  const other = parseFloat(otherCosts) || 0;
  const sell = parseFloat(sellPrice) || 0;

  const platformFee = (sell * (platform?.fee || 0)) / 100;
  const totalCost = buy + repair + other;
  const netRevenue = sell - platformFee;
  const profit = netRevenue - totalCost;
  const roi = totalCost > 0 ? (profit / totalCost) * 100 : 0;
  const breakEven = totalCost + platformFee;

  const isProfit = profit > 0;
  const profitColor = isProfit ? colors.success : profit < 0 ? colors.danger : colors.warning;

  const reset = () => {
    setBuyPrice('');
    setRepairCost('');
    setOtherCosts('');
    setSellPrice('');
    setShowBreakdown(false);
  };

  const getRoiLabel = () => {
    if (roi >= 30) return { label: 'Excellent', color: colors.success };
    if (roi >= 15) return { label: 'Bon', color: colors.success };
    if (roi >= 5) return { label: 'Moyen', color: colors.warning };
    if (roi >= 0) return { label: 'Faible', color: colors.warning };
    return { label: 'Déficit', color: colors.danger };
  };

  const roiInfo = getRoiLabel();

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScrollView contentContainerStyle={styles.scrollContent} keyboardShouldPersistTaps="handled">

        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.title}>Calculateur</Text>
          <Text style={styles.subtitle}>Simulez la rentabilité d'une affaire</Text>
        </View>

        {/* Result card - sticky summary */}
        {(buy > 0 || sell > 0) && (
          <LinearGradient
            colors={isProfit ? [colors.successDim, '#002820'] : profit < 0 ? [colors.dangerDim, '#300000'] : [colors.bgCard, colors.bgElevated]}
            style={styles.resultCard}
          >
            <View style={styles.resultMain}>
              <View style={styles.resultLeft}>
                <Text style={styles.resultLabel}>Bénéfice net</Text>
                <Text style={[styles.resultProfit, { color: profitColor }]}>
                  {profit >= 0 ? '+' : ''}{profit.toFixed(2)}€
                </Text>
                <View style={[styles.roiBadge, { backgroundColor: profitColor + '22' }]}>
                  <Text style={[styles.roiBadgeText, { color: profitColor }]}>
                    ROI {roi.toFixed(1)}% — {roiInfo.label}
                  </Text>
                </View>
              </View>
              <View style={styles.resultRight}>
                <View style={styles.resultStat}>
                  <Text style={styles.resultStatLabel}>Coût total</Text>
                  <Text style={styles.resultStatValue}>{totalCost.toFixed(0)}€</Text>
                </View>
                <View style={styles.resultStat}>
                  <Text style={styles.resultStatLabel}>Net reçu</Text>
                  <Text style={styles.resultStatValue}>{netRevenue.toFixed(0)}€</Text>
                </View>
                <View style={styles.resultStat}>
                  <Text style={styles.resultStatLabel}>Seuil</Text>
                  <Text style={[styles.resultStatValue, { color: colors.warning }]}>{breakEven.toFixed(0)}€</Text>
                </View>
              </View>
            </View>

            {/* Breakdown bars */}
            {showBreakdown && totalCost > 0 && (
              <View style={styles.breakdown}>
                <ResultBar label="Achat" value={buy} max={sell} color={colors.neon} />
                {repair > 0 && <ResultBar label="Réparation" value={repair} max={sell} color={colors.warning} />}
                {other > 0 && <ResultBar label="Autres frais" value={other} max={sell} color={colors.textMuted} />}
                {platformFee > 0 && <ResultBar label={`Frais ${platform?.label}`} value={platformFee} max={sell} color={colors.danger} />}
              </View>
            )}

            <TouchableOpacity style={styles.breakdownToggle} onPress={() => setShowBreakdown(v => !v)}>
              <Text style={styles.breakdownToggleText}>
                {showBreakdown ? 'Masquer' : 'Voir'} la répartition
              </Text>
              <Ionicons name={showBreakdown ? 'chevron-up' : 'chevron-down'} size={14} color={colors.textMuted} />
            </TouchableOpacity>
          </LinearGradient>
        )}

        {/* Inputs */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Coûts d'acquisition</Text>
          <InputRow
            label="Prix d'achat"
            icon="cart-outline"
            value={buyPrice}
            onChange={setBuyPrice}
            hint="Prix payé pour le téléphone"
          />
          <InputRow
            label="Coût de réparation"
            icon="construct-outline"
            value={repairCost}
            onChange={setRepairCost}
            hint="Pièces + main d'œuvre (0 si aucune)"
          />
          <InputRow
            label="Autres frais"
            icon="receipt-outline"
            value={otherCosts}
            onChange={setOtherCosts}
            hint="Livraison, emballage, etc."
          />
        </View>

        {/* Platform selection */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Plateforme de revente</Text>
          <View style={styles.platformGrid}>
            {PLATFORMS.map((p) => (
              <TouchableOpacity
                key={p.id}
                style={[
                  styles.platformChip,
                  selectedPlatform === p.id && styles.platformChipActive,
                ]}
                onPress={() => setSelectedPlatform(p.id)}
              >
                <Text style={[
                  styles.platformName,
                  selectedPlatform === p.id && styles.platformNameActive,
                ]}>
                  {p.label}
                </Text>
                <Text style={[
                  styles.platformFee,
                  selectedPlatform === p.id && { color: colors.accentLight },
                ]}>
                  {p.fee === 0 ? 'Gratuit' : `${p.fee}%`}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        <View style={styles.card}>
          <Text style={styles.cardTitle}>Prix de vente</Text>
          <InputRow
            label="Prix de vente cible"
            icon="pricetag-outline"
            value={sellPrice}
            onChange={setSellPrice}
            hint={`Frais plateforme: ${platform?.fee}% → ${platformFee.toFixed(2)}€`}
          />
        </View>

        {/* Advice */}
        {totalCost > 0 && sell > 0 && (
          <View style={[styles.adviceBox, { borderColor: profitColor + '60', backgroundColor: profitColor + '11' }]}>
            <Ionicons
              name={isProfit ? 'checkmark-circle' : 'close-circle'}
              size={20}
              color={profitColor}
            />
            <Text style={[styles.adviceText, { color: profitColor }]}>
              {profit >= 50 && roi >= 20
                ? `Excellente affaire ! +${profit.toFixed(0)}€ de bénéfice (${roi.toFixed(0)}% ROI). Foncez !`
                : profit >= 20
                ? `Bonne affaire. Vérifiez l'état du téléphone avant d'acheter.`
                : profit >= 0
                ? `Marge faible (${profit.toFixed(0)}€). Négociez le prix d'achat.`
                : `Déficitaire de ${Math.abs(profit).toFixed(0)}€. Baissez l'achat ou augmentez le prix de vente.`
              }
            </Text>
          </View>
        )}

        {/* Reset */}
        <TouchableOpacity style={styles.resetBtn} onPress={reset}>
          <Ionicons name="refresh" size={16} color={colors.textMuted} />
          <Text style={styles.resetText}>Réinitialiser</Text>
        </TouchableOpacity>

      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.bg,
  },
  scrollContent: {
    padding: 16,
    paddingTop: 60,
    paddingBottom: 32,
  },
  header: {
    marginBottom: 20,
  },
  title: {
    fontSize: 28,
    fontWeight: '700',
    color: colors.textPrimary,
  },
  subtitle: {
    fontSize: 14,
    color: colors.textMuted,
    marginTop: 2,
  },
  resultCard: {
    borderRadius: 16,
    padding: 16,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: colors.border,
  },
  resultMain: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  resultLeft: {
    flex: 1,
  },
  resultLabel: {
    fontSize: 12,
    color: colors.textMuted,
    marginBottom: 4,
  },
  resultProfit: {
    fontSize: 36,
    fontWeight: '800',
    lineHeight: 40,
  },
  roiBadge: {
    alignSelf: 'flex-start',
    borderRadius: 20,
    paddingHorizontal: 10,
    paddingVertical: 4,
    marginTop: 8,
  },
  roiBadgeText: {
    fontSize: 12,
    fontWeight: '600',
  },
  resultRight: {
    alignItems: 'flex-end',
    gap: 8,
    paddingLeft: 12,
  },
  resultStat: {
    alignItems: 'flex-end',
  },
  resultStatLabel: {
    fontSize: 11,
    color: colors.textMuted,
  },
  resultStatValue: {
    fontSize: 15,
    fontWeight: '600',
    color: colors.textSecondary,
  },
  breakdown: {
    marginTop: 16,
    gap: 8,
    borderTopWidth: 1,
    borderTopColor: colors.border,
    paddingTop: 12,
  },
  breakdownToggle: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
    marginTop: 12,
  },
  breakdownToggleText: {
    fontSize: 12,
    color: colors.textMuted,
  },
  resultBar: {
    gap: 4,
  },
  resultBarHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  resultBarLabel: {
    fontSize: 12,
    color: colors.textMuted,
  },
  resultBarValue: {
    fontSize: 12,
    fontWeight: '600',
  },
  resultBarBg: {
    height: 4,
    backgroundColor: colors.bgElevated,
    borderRadius: 2,
    overflow: 'hidden',
  },
  resultBarFill: {
    height: '100%',
    borderRadius: 2,
  },
  card: {
    backgroundColor: colors.bgCard,
    borderRadius: 16,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: colors.border,
  },
  cardTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.textSecondary,
    marginBottom: 14,
  },
  inputRow: {
    marginBottom: 14,
  },
  inputLabelRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    marginBottom: 6,
  },
  inputLabel: {
    fontSize: 13,
    color: colors.textSecondary,
    fontWeight: '500',
  },
  inputBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.bgInput,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: colors.border,
    paddingHorizontal: 12,
    height: 44,
  },
  input: {
    flex: 1,
    color: colors.textPrimary,
    fontSize: 16,
    fontWeight: '500',
  },
  inputSuffix: {
    color: colors.textMuted,
    fontSize: 15,
    marginLeft: 4,
  },
  inputHint: {
    fontSize: 11,
    color: colors.textMuted,
    marginTop: 4,
    marginLeft: 2,
  },
  platformGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  platformChip: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.bgElevated,
    alignItems: 'center',
    minWidth: 80,
  },
  platformChipActive: {
    borderColor: colors.accent,
    backgroundColor: colors.accentDim,
  },
  platformName: {
    fontSize: 13,
    fontWeight: '500',
    color: colors.textSecondary,
  },
  platformNameActive: {
    color: colors.accentLight,
  },
  platformFee: {
    fontSize: 11,
    color: colors.textMuted,
    marginTop: 2,
  },
  adviceBox: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 10,
    borderRadius: 12,
    padding: 14,
    borderWidth: 1,
    marginBottom: 12,
  },
  adviceText: {
    flex: 1,
    fontSize: 13,
    lineHeight: 20,
    fontWeight: '500',
  },
  resetBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 14,
  },
  resetText: {
    fontSize: 14,
    color: colors.textMuted,
  },
});
