import React, { useState, useRef } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  ActivityIndicator,
  Animated,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { colors, gradients } from '../theme/colors';
import { analyzePhone } from '../services/anthropic';
import { PhoneAnalysisCard } from '../components/PhoneCard';

const QUICK_SEARCHES = [
  'iPhone 13', 'Samsung S23', 'iPhone 12 cassé',
  'Xiaomi 12T', 'iPhone SE 2022', 'Samsung A54',
];

export default function SearchScreen() {
  const [query, setQuery] = useState('');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState(null);
  const [history, setHistory] = useState([]);
  const fadeAnim = useRef(new Animated.Value(0)).current;

  const handleSearch = async (searchQuery = query) => {
    const q = searchQuery.trim();
    if (!q) return;
    setLoading(true);
    setError(null);
    setResult(null);

    try {
      const data = await analyzePhone(q);
      setResult({ data, query: q });
      setHistory(prev => [q, ...prev.filter(h => h !== q)].slice(0, 5));
      Animated.timing(fadeAnim, { toValue: 1, duration: 400, useNativeDriver: true }).start();
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleQuickSearch = (q) => {
    setQuery(q);
    handleSearch(q);
  };

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      {/* Header */}
      <LinearGradient colors={['#13131A', '#0A0A0F']} style={styles.header}>
        <View style={styles.logoRow}>
          <View style={styles.logoIcon}>
            <Ionicons name="phone-portrait" size={20} color={colors.accentLight} />
          </View>
          <View>
            <Text style={styles.logoTitle}>FlipPhone</Text>
            <Text style={styles.logoSub}>Analyse IA du marché</Text>
          </View>
        </View>

        {/* Search Bar */}
        <View style={styles.searchBar}>
          <Ionicons name="search" size={18} color={colors.textMuted} style={styles.searchIcon} />
          <TextInput
            style={styles.searchInput}
            placeholder="iPhone 13, Samsung S23 cassé..."
            placeholderTextColor={colors.textMuted}
            value={query}
            onChangeText={setQuery}
            onSubmitEditing={() => handleSearch()}
            returnKeyType="search"
            autoCorrect={false}
          />
          {query.length > 0 && (
            <TouchableOpacity onPress={() => setQuery('')} style={styles.clearBtn}>
              <Ionicons name="close-circle" size={18} color={colors.textMuted} />
            </TouchableOpacity>
          )}
        </View>

        {/* Analyze Button */}
        <TouchableOpacity onPress={() => handleSearch()} disabled={loading || !query.trim()}>
          <LinearGradient
            colors={query.trim() ? gradients.accent : [colors.bgElevated, colors.bgElevated]}
            style={styles.analyzeBtn}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 0 }}
          >
            {loading ? (
              <ActivityIndicator color="#fff" size="small" />
            ) : (
              <Ionicons name="sparkles" size={16} color={query.trim() ? '#fff' : colors.textMuted} />
            )}
            <Text style={[styles.analyzeBtnText, !query.trim() && { color: colors.textMuted }]}>
              {loading ? 'Analyse en cours...' : 'Analyser avec IA'}
            </Text>
          </LinearGradient>
        </TouchableOpacity>
      </LinearGradient>

      <ScrollView style={styles.scroll} contentContainerStyle={styles.scrollContent} keyboardShouldPersistTaps="handled">

        {/* Quick Searches */}
        {!result && !loading && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Recherches rapides</Text>
            <View style={styles.quickGrid}>
              {QUICK_SEARCHES.map((q) => (
                <TouchableOpacity
                  key={q}
                  style={styles.quickChip}
                  onPress={() => handleQuickSearch(q)}
                >
                  <Ionicons name="flash" size={12} color={colors.accentLight} />
                  <Text style={styles.quickChipText}>{q}</Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>
        )}

        {/* History */}
        {history.length > 0 && !result && !loading && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Historique</Text>
            {history.map((h) => (
              <TouchableOpacity
                key={h}
                style={styles.historyItem}
                onPress={() => handleQuickSearch(h)}
              >
                <Ionicons name="time-outline" size={15} color={colors.textMuted} />
                <Text style={styles.historyText}>{h}</Text>
                <Ionicons name="chevron-forward" size={14} color={colors.textMuted} />
              </TouchableOpacity>
            ))}
          </View>
        )}

        {/* Error */}
        {error && (
          <View style={styles.errorBox}>
            <Ionicons name="alert-circle" size={20} color={colors.danger} />
            <Text style={styles.errorText}>{error}</Text>
          </View>
        )}

        {/* Loading skeleton */}
        {loading && (
          <View style={styles.loadingBox}>
            <View style={styles.loadingIcon}>
              <ActivityIndicator size="large" color={colors.accent} />
            </View>
            <Text style={styles.loadingTitle}>Analyse en cours...</Text>
            <Text style={styles.loadingText}>
              L'IA évalue le marché,{'\n'}les prix et la rentabilité
            </Text>
          </View>
        )}

        {/* Results */}
        {result && !loading && (
          <Animated.View style={{ opacity: fadeAnim }}>
            <View style={styles.resultHeader}>
              <Text style={styles.resultTitle}>Résultats</Text>
              <TouchableOpacity onPress={() => { setResult(null); setQuery(''); }}>
                <Text style={styles.newSearch}>Nouvelle recherche</Text>
              </TouchableOpacity>
            </View>
            <PhoneAnalysisCard data={result.data} query={result.query} />
          </Animated.View>
        )}

        {/* Info Banner when empty */}
        {!result && !loading && !error && (
          <View style={styles.infoBanner}>
            <Ionicons name="information-circle" size={16} color={colors.neon} />
            <Text style={styles.infoText}>
              Entrez un modèle de téléphone pour obtenir une analyse IA complète : prix d'achat recommandé, estimation de revente, ROI et conseils.
            </Text>
          </View>
        )}
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.bg,
  },
  header: {
    paddingTop: 56,
    paddingHorizontal: 16,
    paddingBottom: 16,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  logoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
    gap: 10,
  },
  logoIcon: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: colors.accentDim,
    alignItems: 'center',
    justifyContent: 'center',
  },
  logoTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: colors.textPrimary,
  },
  logoSub: {
    fontSize: 12,
    color: colors.textMuted,
  },
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.bgInput,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.border,
    paddingHorizontal: 12,
    marginBottom: 10,
    height: 46,
  },
  searchIcon: {
    marginRight: 8,
  },
  searchInput: {
    flex: 1,
    color: colors.textPrimary,
    fontSize: 15,
    height: '100%',
  },
  clearBtn: {
    padding: 4,
  },
  analyzeBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    height: 46,
    borderRadius: 12,
  },
  analyzeBtnText: {
    color: '#fff',
    fontSize: 15,
    fontWeight: '600',
  },
  scroll: {
    flex: 1,
  },
  scrollContent: {
    padding: 16,
    paddingBottom: 32,
  },
  section: {
    marginBottom: 20,
  },
  sectionTitle: {
    fontSize: 13,
    fontWeight: '600',
    color: colors.textMuted,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginBottom: 10,
  },
  quickGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  quickChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: colors.bgCard,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 20,
    paddingHorizontal: 12,
    paddingVertical: 7,
  },
  quickChipText: {
    fontSize: 13,
    color: colors.textSecondary,
  },
  historyItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: colors.bgCard,
    borderRadius: 10,
    padding: 12,
    marginBottom: 6,
    borderWidth: 1,
    borderColor: colors.border,
  },
  historyText: {
    flex: 1,
    color: colors.textSecondary,
    fontSize: 14,
  },
  errorBox: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 10,
    backgroundColor: colors.dangerDim,
    borderRadius: 12,
    padding: 14,
    borderWidth: 1,
    borderColor: colors.danger,
    marginBottom: 16,
  },
  errorText: {
    color: colors.danger,
    fontSize: 13,
    flex: 1,
    lineHeight: 18,
  },
  loadingBox: {
    alignItems: 'center',
    paddingVertical: 48,
  },
  loadingIcon: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: colors.accentDim,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16,
  },
  loadingTitle: {
    fontSize: 17,
    fontWeight: '600',
    color: colors.textPrimary,
    marginBottom: 6,
  },
  loadingText: {
    fontSize: 13,
    color: colors.textMuted,
    textAlign: 'center',
    lineHeight: 20,
  },
  resultHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  resultTitle: {
    fontSize: 17,
    fontWeight: '600',
    color: colors.textPrimary,
  },
  newSearch: {
    fontSize: 13,
    color: colors.accentLight,
  },
  infoBanner: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 10,
    backgroundColor: colors.neonDim,
    borderRadius: 12,
    padding: 14,
    borderWidth: 1,
    borderColor: colors.neon + '40',
  },
  infoText: {
    flex: 1,
    fontSize: 13,
    color: colors.textSecondary,
    lineHeight: 20,
  },
});
