import React, { useEffect, useRef, useState } from 'react';
import { Animated, Image, KeyboardAvoidingView, Platform, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from './theme';

type Msg = { id: number; me: boolean; text: string };

// Réponses de démonstration. Plus tard : remplacer par un appel à votre backend (qui appelle n8n).
async function askAgent(question: string): Promise<string> {
  await new Promise((r) => setTimeout(r, 1200));
  const q = question.toLowerCase();
  if (q.includes('rupture') || q.includes('stock'))
    return 'Produit X : rupture probable dans 6 jours. Il est conseillé de commander avant demain (délai fournisseur : 4 jours). (démo)';
  if (q.includes('vente'))
    return 'Le produit Y baisse de 24 % par rapport à la semaine précédente. (démo)';
  if (q.includes('fournisseur') || q.includes('retard'))
    return 'Fournisseur A a 2 jours de retard sur la commande #CMD-204. (démo)';
  return 'Je suis en mode démonstration. Essayez une question sur le stock, les ventes ou les fournisseurs.';
}

const SUGGESTIONS = [
  { icon: 'cube-outline', text: 'Quels produits risquent la rupture ?' },
  { icon: 'trending-down-outline', text: 'Pourquoi les ventes baissent ?' },
  { icon: 'car-outline', text: 'Un fournisseur est-il en retard ?' },
] as const;

function Appear({ children }: { children: React.ReactNode }) {
  const v = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    Animated.timing(v, { toValue: 1, duration: 280, useNativeDriver: true }).start();
  }, []);
  return (
    <Animated.View style={{ opacity: v, transform: [{ translateY: v.interpolate({ inputRange: [0, 1], outputRange: [12, 0] }) }] }}>
      {children}
    </Animated.View>
  );
}

function Typing({ color }: { color: string }) {
  const dots = useRef([0, 1, 2].map(() => new Animated.Value(0.3))).current;
  useEffect(() => {
    const loop = Animated.loop(
      Animated.stagger(
        160,
        dots.map((d) =>
          Animated.sequence([
            Animated.timing(d, { toValue: 1, duration: 260, useNativeDriver: true }),
            Animated.timing(d, { toValue: 0.3, duration: 260, useNativeDriver: true }),
          ]),
        ),
      ),
    );
    loop.start();
    return () => loop.stop();
  }, []);
  return (
    <View style={{ flexDirection: 'row', gap: 5, paddingVertical: 8 }}>
      {dots.map((d, i) => (
        <Animated.View key={i} style={{ width: 7, height: 7, borderRadius: 4, backgroundColor: color, opacity: d }} />
      ))}
    </View>
  );
}

export default function AgentChat() {
  const { t } = useTheme();
  const [messages, setMessages] = useState<Msg[]>([]);
  const [input, setInput] = useState('');
  const [busy, setBusy] = useState(false);
  const scroll = useRef<any>(null);
  const icon = require('../../assets/managia-icone.png');

  const send = async (text: string) => {
    const q = text.trim();
    if (!q || busy) return;
    setInput('');
    setBusy(true);
    setMessages((m) => [...m, { id: m.length, me: true, text: q }]);
    let answer: string;
    try {
      answer = await askAgent(q);
    } catch {
      answer = 'Impossible de joindre l’agent.';
    }
    setMessages((m) => [...m, { id: m.length, me: false, text: answer }]);
    setBusy(false);
  };

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior="padding" keyboardVerticalOffset={Platform.OS === 'ios' ? 90 : 80}>
      <ScrollView
        ref={scroll}
        style={{ flex: 1 }}
        contentContainerStyle={styles.list}
        keyboardShouldPersistTaps="handled"
        onContentSizeChange={() => scroll.current?.scrollToEnd({ animated: true })}
      >
        {messages.length === 0 && (
          <Appear>
            <Image source={icon} style={styles.bigIcon} />
            <Text style={[styles.hello, { color: t.text }]}>Bonjour 👋</Text>
            <Text style={[styles.sub, { color: t.muted }]}>Que voulez-vous décider aujourd’hui ?</Text>
            {SUGGESTIONS.map((s) => (
              <TouchableOpacity key={s.text} onPress={() => send(s.text)} style={[styles.suggestion, { backgroundColor: t.card, borderColor: t.border }]}>
                <Ionicons name={s.icon} size={20} color={t.accent} />
                <Text style={{ color: t.text, flex: 1, fontSize: 14 }}>{s.text}</Text>
              </TouchableOpacity>
            ))}
          </Appear>
        )}
        {messages.map((m) => (
          <Appear key={m.id}>
            {m.me ? (
              <View style={[styles.mine, { backgroundColor: t.soft }]}>
                <Text style={[styles.msg, { color: t.text }]}>{m.text}</Text>
              </View>
            ) : (
              <View style={styles.row}>
                <Image source={icon} style={styles.avatar} />
                <Text style={[styles.msg, { color: t.text, flex: 1 }]}>{m.text}</Text>
              </View>
            )}
          </Appear>
        ))}
        {busy && (
          <View style={styles.row}>
            <Image source={icon} style={styles.avatar} />
            <Typing color={t.muted} />
          </View>
        )}
      </ScrollView>

      <View style={[styles.composer, { backgroundColor: t.card, borderColor: t.border }]}>
        <TextInput
          value={input}
          onChangeText={setInput}
          placeholder="Demandez à Managia…"
          placeholderTextColor={t.muted}
          style={[styles.input, { color: t.text }]}
          multiline
        />
        <TouchableOpacity
          accessibilityLabel="Envoyer"
          disabled={!input.trim() || busy}
          onPress={() => send(input)}
          style={[styles.send, { backgroundColor: input.trim() && !busy ? t.accent : t.soft }]}
        >
          <Ionicons name="arrow-up" size={20} color={input.trim() && !busy ? t.onAccent : t.muted} />
        </TouchableOpacity>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  list: { padding: 18, gap: 18, flexGrow: 1 },
  bigIcon: { width: 72, height: 72, marginTop: 28, marginBottom: 18 },
  hello: { fontSize: 30, fontWeight: '800' },
  sub: { fontSize: 18, marginTop: 4, marginBottom: 24 },
  suggestion: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 15, borderRadius: 16, borderWidth: 1, marginBottom: 10 },
  mine: { alignSelf: 'flex-end', maxWidth: '82%', paddingHorizontal: 15, paddingVertical: 11, borderRadius: 20, borderBottomRightRadius: 6 },
  row: { flexDirection: 'row', gap: 10, alignItems: 'flex-start' },
  avatar: { width: 28, height: 28 },
  msg: { fontSize: 15, lineHeight: 22 },
  composer: { flexDirection: 'row', alignItems: 'flex-end', margin: 12, padding: 6, paddingLeft: 16, borderRadius: 26, borderWidth: 1 },
  input: { flex: 1, fontSize: 15, maxHeight: 100, paddingVertical: 8 },
  send: { width: 40, height: 40, borderRadius: 20, alignItems: 'center', justifyContent: 'center' },
});
