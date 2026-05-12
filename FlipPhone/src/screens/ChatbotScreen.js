import React, { useState, useRef, useCallback } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  FlatList,
  StyleSheet,
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  Animated,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { colors, gradients } from '../theme/colors';
import { chatWithExpert } from '../services/anthropic';

const SUGGESTIONS = [
  'Quels modèles acheter en ce moment ?',
  'Comment vérifier un iPhone acheté ?',
  'Meilleure plateforme pour revendre ?',
  'Comment réparer un écran cassé ?',
  'Statut légal pour la revente ?',
  'Négocier le prix sur LeBonCoin ?',
];

const BOT_INTRO = {
  id: 'intro',
  role: 'assistant',
  content: `👋 Bonjour ! Je suis **FlipBot**, votre expert en reconditionnement de smartphones.

Je peux vous aider à :
• 📱 Identifier les meilleures opportunités d'achat
• 🔧 Évaluer les coûts de réparation
• 💰 Maximiser vos marges de revente
• ⚠️ Éviter les arnaques et mauvaises affaires

Comment puis-je vous aider aujourd'hui ?`,
  timestamp: new Date(),
};

const MessageBubble = ({ message }) => {
  const isBot = message.role === 'assistant';
  const isError = message.isError;

  return (
    <View style={[styles.messageRow, !isBot && styles.messageRowUser]}>
      {isBot && (
        <View style={styles.botAvatar}>
          <Ionicons name="phone-portrait" size={14} color={colors.accentLight} />
        </View>
      )}
      <View style={[
        styles.bubble,
        isBot ? styles.bubbleBot : styles.bubbleUser,
        isError && styles.bubbleError,
      ]}>
        <Text style={[
          styles.bubbleText,
          !isBot && styles.bubbleTextUser,
          isError && styles.bubbleTextError,
        ]}>
          {message.content}
        </Text>
        <Text style={[styles.timestamp, !isBot && styles.timestampUser]}>
          {new Date(message.timestamp).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })}
        </Text>
      </View>
    </View>
  );
};

const TypingIndicator = () => {
  const dots = [0, 1, 2].map(() => useRef(new Animated.Value(0)).current);

  React.useEffect(() => {
    const animations = dots.map((dot, i) =>
      Animated.loop(
        Animated.sequence([
          Animated.delay(i * 150),
          Animated.timing(dot, { toValue: 1, duration: 300, useNativeDriver: true }),
          Animated.timing(dot, { toValue: 0, duration: 300, useNativeDriver: true }),
        ])
      )
    );
    animations.forEach(a => a.start());
    return () => animations.forEach(a => a.stop());
  }, []);

  return (
    <View style={styles.messageRow}>
      <View style={styles.botAvatar}>
        <Ionicons name="phone-portrait" size={14} color={colors.accentLight} />
      </View>
      <View style={[styles.bubble, styles.bubbleBot, styles.typingBubble]}>
        {dots.map((dot, i) => (
          <Animated.View
            key={i}
            style={[styles.typingDot, { opacity: dot }]}
          />
        ))}
      </View>
    </View>
  );
};

export default function ChatbotScreen() {
  const [messages, setMessages] = useState([BOT_INTRO]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [showSuggestions, setShowSuggestions] = useState(true);
  const listRef = useRef(null);

  const sendMessage = useCallback(async (text = input) => {
    const content = text.trim();
    if (!content || loading) return;

    setInput('');
    setShowSuggestions(false);

    const userMessage = {
      id: Date.now().toString(),
      role: 'user',
      content,
      timestamp: new Date(),
    };

    setMessages(prev => [...prev, userMessage]);
    setLoading(true);

    try {
      const history = messages
        .filter(m => m.id !== 'intro' && m.role && m.content)
        .map(m => ({ role: m.role, content: m.content }));

      history.push({ role: 'user', content });

      const reply = await chatWithExpert(history);

      setMessages(prev => [...prev, {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        content: reply,
        timestamp: new Date(),
      }]);
    } catch (err) {
      setMessages(prev => [...prev, {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        content: `❌ ${err.message}`,
        isError: true,
        timestamp: new Date(),
      }]);
    } finally {
      setLoading(false);
      setTimeout(() => listRef.current?.scrollToEnd({ animated: true }), 100);
    }
  }, [input, messages, loading]);

  const clearChat = () => {
    setMessages([BOT_INTRO]);
    setShowSuggestions(true);
  };

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      keyboardVerticalOffset={Platform.OS === 'ios' ? 90 : 0}
    >
      {/* Header */}
      <LinearGradient colors={['#13131A', '#0A0A0F']} style={styles.header}>
        <View style={styles.headerContent}>
          <View style={styles.botInfo}>
            <LinearGradient colors={gradients.accent} style={styles.botAvatarLarge}>
              <Ionicons name="phone-portrait" size={22} color="#fff" />
            </LinearGradient>
            <View>
              <Text style={styles.botName}>FlipBot</Text>
              <View style={styles.onlineRow}>
                <View style={styles.onlineDot} />
                <Text style={styles.onlineText}>Expert reconditionnement</Text>
              </View>
            </View>
          </View>
          <TouchableOpacity style={styles.clearBtn} onPress={clearChat}>
            <Ionicons name="refresh" size={18} color={colors.textMuted} />
          </TouchableOpacity>
        </View>
      </LinearGradient>

      {/* Messages */}
      <FlatList
        ref={listRef}
        data={messages}
        keyExtractor={m => m.id}
        renderItem={({ item }) => <MessageBubble message={item} />}
        contentContainerStyle={styles.listContent}
        onContentSizeChange={() => listRef.current?.scrollToEnd({ animated: false })}
        ListFooterComponent={loading ? <TypingIndicator /> : null}
      />

      {/* Suggestions */}
      {showSuggestions && messages.length <= 1 && (
        <View style={styles.suggestions}>
          <Text style={styles.suggestionsLabel}>Questions fréquentes</Text>
          <View style={styles.suggestionsGrid}>
            {SUGGESTIONS.map((s) => (
              <TouchableOpacity
                key={s}
                style={styles.suggestionChip}
                onPress={() => sendMessage(s)}
              >
                <Text style={styles.suggestionText}>{s}</Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>
      )}

      {/* Input */}
      <View style={styles.inputArea}>
        <View style={styles.inputBar}>
          <TextInput
            style={styles.textInput}
            value={input}
            onChangeText={setInput}
            placeholder="Posez votre question..."
            placeholderTextColor={colors.textMuted}
            multiline
            maxLength={500}
            onSubmitEditing={() => sendMessage()}
          />
          <TouchableOpacity
            style={[styles.sendBtn, (!input.trim() || loading) && styles.sendBtnDisabled]}
            onPress={() => sendMessage()}
            disabled={!input.trim() || loading}
          >
            <LinearGradient
              colors={input.trim() && !loading ? gradients.accent : [colors.bgElevated, colors.bgElevated]}
              style={styles.sendBtnGradient}
            >
              {loading
                ? <ActivityIndicator size="small" color={colors.textMuted} />
                : <Ionicons name="send" size={16} color={input.trim() ? '#fff' : colors.textMuted} />
              }
            </LinearGradient>
          </TouchableOpacity>
        </View>
        <Text style={styles.inputDisclaimer}>
          FlipBot peut faire des erreurs. Vérifiez les informations importantes.
        </Text>
      </View>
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
    paddingBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  headerContent: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
  },
  botInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  botAvatarLarge: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
  },
  botName: {
    fontSize: 17,
    fontWeight: '700',
    color: colors.textPrimary,
  },
  onlineRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  onlineDot: {
    width: 7,
    height: 7,
    borderRadius: 4,
    backgroundColor: colors.success,
  },
  onlineText: {
    fontSize: 12,
    color: colors.textMuted,
  },
  clearBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: colors.bgElevated,
    alignItems: 'center',
    justifyContent: 'center',
  },
  listContent: {
    padding: 16,
    paddingBottom: 8,
  },
  messageRow: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    marginBottom: 12,
    gap: 8,
  },
  messageRowUser: {
    justifyContent: 'flex-end',
  },
  botAvatar: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: colors.accentDim,
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
  },
  bubble: {
    maxWidth: '78%',
    borderRadius: 16,
    padding: 12,
  },
  bubbleBot: {
    backgroundColor: colors.bgCard,
    borderWidth: 1,
    borderColor: colors.border,
    borderBottomLeftRadius: 4,
  },
  bubbleUser: {
    backgroundColor: colors.accent,
    borderBottomRightRadius: 4,
  },
  bubbleError: {
    backgroundColor: colors.dangerDim,
    borderColor: colors.danger,
  },
  bubbleText: {
    fontSize: 14,
    color: colors.textPrimary,
    lineHeight: 21,
  },
  bubbleTextUser: {
    color: '#fff',
  },
  bubbleTextError: {
    color: colors.danger,
  },
  timestamp: {
    fontSize: 10,
    color: colors.textMuted,
    marginTop: 4,
    alignSelf: 'flex-end',
  },
  timestampUser: {
    color: 'rgba(255,255,255,0.5)',
  },
  typingBubble: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingVertical: 14,
    paddingHorizontal: 16,
  },
  typingDot: {
    width: 7,
    height: 7,
    borderRadius: 4,
    backgroundColor: colors.textMuted,
  },
  suggestions: {
    padding: 12,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  suggestionsLabel: {
    fontSize: 11,
    color: colors.textMuted,
    fontWeight: '600',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginBottom: 8,
  },
  suggestionsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
  },
  suggestionChip: {
    backgroundColor: colors.bgCard,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 20,
    paddingHorizontal: 12,
    paddingVertical: 6,
  },
  suggestionText: {
    fontSize: 12,
    color: colors.textSecondary,
  },
  inputArea: {
    borderTopWidth: 1,
    borderTopColor: colors.border,
    backgroundColor: colors.bgCard,
    padding: 12,
    paddingBottom: Platform.OS === 'ios' ? 28 : 12,
  },
  inputBar: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: 8,
  },
  textInput: {
    flex: 1,
    backgroundColor: colors.bgInput,
    borderRadius: 22,
    borderWidth: 1,
    borderColor: colors.border,
    paddingHorizontal: 16,
    paddingTop: 10,
    paddingBottom: 10,
    color: colors.textPrimary,
    fontSize: 15,
    maxHeight: 100,
  },
  sendBtn: {
    flexShrink: 0,
  },
  sendBtnDisabled: {
    opacity: 0.6,
  },
  sendBtnGradient: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  inputDisclaimer: {
    fontSize: 10,
    color: colors.textMuted,
    textAlign: 'center',
    marginTop: 6,
  },
});
