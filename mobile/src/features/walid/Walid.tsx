import React, { useEffect, useState, useRef } from "react";
import {
  View,
  Text,
  ScrollView,
  Pressable,
  TextInput,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
} from "react-native";
import type { AxiosInstance } from "axios";

type Props = { api: AxiosInstance };
type Reply = { text: string; confidence?: "faible" | "moyenne" | "elevee" };
type Member = {
  commercial_id: string;
  name: string;
  sales: string;
  goal: string | null;
  rate: string | null;
};
type Impact = {
  id: string;
  action: string;
  metric: string;
  unit: string;
  baseline: string;
  target: string;
  actual: string | null;
  delta: string | null;
  reached: boolean | null;
  due_at: string;
  applied_at: string;
  measured_at: string | null;
};
const date = (iso: string) => new Date(iso).toLocaleDateString("fr-FR");
const amount = (n: string) =>
  Number(n).toLocaleString("fr-FR", { maximumFractionDigits: 6 });

function Button({
  label,
  press,
  disabled = false,
}: {
  label: string;
  press: () => void;
  disabled?: boolean;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      disabled={disabled}
      onPress={press}
      style={[s.button, disabled && { opacity: 0.5 }]}
    >
      <Text style={s.white}>{label}</Text>
    </Pressable>
  );
}

export function AgentScreen({ api }: Props) {
  const [messages, setMessages] = useState<Reply[]>([]);
  const [draft, setDraft] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(false);
  const list = useRef<ScrollView>(null);
  async function send() {
    const question = draft.trim();
    if (!question || busy) return;
    setBusy(true);
    setError(false);
    try {
      const { data } = await api.post<Reply>("/walid/chat", { question });
      setMessages((old) => [...old, { text: question }, data]);
      setDraft("");
    } catch {
      setError(true);
    } finally {
      setBusy(false);
    }
  }
  return (
    <KeyboardAvoidingView
      style={s.page}
      behavior={Platform.OS === "ios" ? "padding" : "height"}
    >
      <Text style={s.title}>Agent IA</Text>
      <ScrollView
        ref={list}
        onContentSizeChange={() => list.current?.scrollToEnd()}
      >
        {!messages.length && (
          <Text style={s.body}>
            Quelle recommandation souhaitez-vous comprendre ?
          </Text>
        )}
        {messages.map((m, i) => (
          <View
            key={i}
            style={[s.card, !m.confidence && { backgroundColor: "#DBF3EE" }]}
          >
            <Text style={s.label}>{m.confidence ? "Managia" : "Vous"}</Text>
            <Text style={s.body}>{m.text}</Text>
            {m.confidence && (
              <Text style={s.label}>
                Confiance {m.confidence === "elevee" ? "élevée" : m.confidence}
              </Text>
            )}
          </View>
        ))}
      </ScrollView>
      {error && (
        <Text accessibilityRole="alert">Agent indisponible. Réessayez.</Text>
      )}
      <TextInput
        multiline
        maxLength={1000}
        editable={!busy}
        style={s.card}
        placeholder="Votre question"
        accessibilityLabel="Votre question"
        value={draft}
        onChangeText={setDraft}
      />
      <Button
        label={busy ? "Analyse en cours…" : "Envoyer"}
        press={send}
        disabled={busy || !draft.trim()}
      />
    </KeyboardAvoidingView>
  );
}

function Records<T>({
  api,
  path,
  render,
}: Props & { path: string; render: (item: T) => React.ReactElement }) {
  const [rows, setRows] = useState<T[] | null>(null);
  const [failed, setFailed] = useState(false);
  const [revision, reload] = useState(0);
  useEffect(() => {
    let active = true;
    setRows(null);
    setFailed(false);
    api
      .get<T[]>(path)
      .then(({ data }) => {
        if (active) setRows(data);
      })
      .catch(() => {
        if (active) setFailed(true);
      });
    return () => {
      active = false;
    };
  }, [api, path, revision]);
  return (
    <ScrollView>
      {failed ? (
        <Text>Chargement impossible.</Text>
      ) : !rows ? (
        <Text>Chargement…</Text>
      ) : rows.length ? (
        rows.map(render)
      ) : (
        <Text style={s.body}>Aucune donnée disponible.</Text>
      )}
      <Button label="Actualiser" press={() => reload((n) => n + 1)} />
    </ScrollView>
  );
}

export function TeamScreen({ api }: Props) {
  const [month, setMonth] = useState(() => new Date());
  const shift = (n: number) =>
    setMonth((d) => new Date(d.getFullYear(), d.getMonth() + n, 1));
  const key =
    month.getFullYear() + "-" + String(month.getMonth() + 1).padStart(2, "0");
  return (
    <View style={s.page}>
      <Text style={s.title}>Équipe commerciale</Text>
      <View style={s.row}>
        <Button label="Préc." press={() => shift(-1)} />
        <Text style={s.label}>
          {month.toLocaleDateString("fr-FR", {
            month: "long",
            year: "numeric",
          })}
        </Text>
        <Button label="Suiv." press={() => shift(1)} />
      </View>
      <Records<Member>
        api={api}
        path={"/walid/team?month=" + key}
        render={(m) => (
          <View key={m.commercial_id} style={s.card}>
            <Text style={s.label}>{m.name}</Text>
            <Text style={s.body}>{amount(m.sales)} MAD de ventes</Text>
            {m.goal && m.rate !== null ? (
              <View>
                <Text style={s.body}>
                  Objectif de {amount(m.goal)} MAD · {amount(m.rate)} %
                </Text>
                <View style={{ backgroundColor: "#E1E9EE" }}>
                  <View
                    style={{
                      height: 6,
                      backgroundColor: "#08776D",
                      width: `${Math.min(100, Math.max(0, Number(m.rate)))}%`,
                    }}
                  />
                </View>
              </View>
            ) : (
              <Text>Objectif non défini</Text>
            )}
          </View>
        )}
      />
    </View>
  );
}

export function ImpactScreen({ api }: Props) {
  return (
    <View style={s.page}>
      <Text style={s.title}>Impact des décisions</Text>
      <Records<Impact>
        api={api}
        path="/walid/impact"
        render={(d) => (
          <View style={s.card} key={d.id}>
            <Text style={s.label}>{d.action}</Text>
            <Text style={s.body}>
              Appliquée le {date(d.applied_at)} · {d.metric}
            </Text>
            <Text style={s.body}>
              Départ {amount(d.baseline)} · Cible {amount(d.target)} {d.unit}
            </Text>
            {d.actual !== null && d.delta !== null && d.measured_at ? (
              <View>
                <Text style={s.body}>
                  Le {date(d.measured_at)} · {amount(d.actual)} {d.unit} (écart{" "}
                  {Number(d.delta) > 0 ? "+" : ""}
                  {amount(d.delta)})
                </Text>
                <Text style={s.label}>
                  {d.reached ? "Objectif atteint" : "Objectif non atteint"}
                </Text>
              </View>
            ) : (
              <Text>
                {Date.parse(d.due_at) > Date.now()
                  ? "Mesure prévue le " + date(d.due_at)
                  : "En attente de mesure"}
              </Text>
            )}
          </View>
        )}
      />
    </View>
  );
}

const s = StyleSheet.create({
  page: { flex: 1, padding: 18, backgroundColor: "#F3F7FA", gap: 14 },
  title: { fontSize: 25, fontWeight: "700", color: "#173454" },
  body: { fontSize: 16, lineHeight: 23, color: "#253E57", marginVertical: 6 },
  label: { color: "#08685F", fontSize: 16, fontWeight: "600" },
  row: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    flexWrap: "wrap",
  },
  card: {
    backgroundColor: "white",
    padding: 16,
    borderRadius: 16,
    marginBottom: 12,
    fontSize: 16,
  },
  button: {
    backgroundColor: "#123654",
    padding: 12,
    borderRadius: 12,
    alignItems: "center",
  },
  white: { color: "white", fontWeight: "600" },
});
