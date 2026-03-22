import { useMemo, useState, useEffect } from "react";
import {
  Shuffle,
  RotateCcw,
  Search,
  Trophy,
  BookOpen,
  Brain,
  CheckCircle2,
  XCircle,
  Volume2,
} from "lucide-react";

type VocabItem = {
  french: string;
  english: string;
  theme: string;
  topic: string;
  tier: "Foundation" | "Higher";
};

const vocab: VocabItem[] = [
  { french: "bonjour", english: "hello", theme: "People and lifestyle", topic: "Identity and relationships", tier: "Foundation" },
  { french: "je m'appelle", english: "my name is", theme: "People and lifestyle", topic: "Identity and relationships", tier: "Foundation" },
  { french: "sympa", english: "nice", theme: "People and lifestyle", topic: "Identity and relationships", tier: "Foundation" },
  { french: "frère", english: "brother", theme: "People and lifestyle", topic: "Identity and relationships", tier: "Foundation" },
  { french: "jouer au foot", english: "to play football", theme: "People and lifestyle", topic: "Free-time activities", tier: "Foundation" },
  { french: "regarder des séries", english: "to watch series", theme: "People and lifestyle", topic: "Free-time activities", tier: "Foundation" },
  { french: "les réseaux sociaux", english: "social media", theme: "People and lifestyle", topic: "Technology", tier: "Foundation" },
  { french: "le collège", english: "secondary school", theme: "Popular culture", topic: "School life", tier: "Foundation" },
  { french: "les devoirs", english: "homework", theme: "Popular culture", topic: "School life", tier: "Foundation" },
  { french: "je voudrais", english: "I would like", theme: "Popular culture", topic: "Future plans", tier: "Foundation" },
  { french: "la santé", english: "health", theme: "Communication and the world around us", topic: "Healthy living", tier: "Foundation" },
  { french: "manger sainement", english: "to eat healthily", theme: "Communication and the world around us", topic: "Healthy living", tier: "Foundation" },
  { french: "la ville", english: "town", theme: "Communication and the world around us", topic: "Home and local area", tier: "Foundation" },
  { french: "il y a", english: "there is / there are", theme: "Communication and the world around us", topic: "Home and local area", tier: "Foundation" },
  { french: "protéger l'environnement", english: "to protect the environment", theme: "Communication and the world around us", topic: "Environment", tier: "Foundation" },
  { french: "les vacances", english: "holidays", theme: "Communication and the world around us", topic: "Travel and tourism", tier: "Foundation" },
  { french: "prendre le train", english: "to take the train", theme: "Communication and the world around us", topic: "Travel and tourism", tier: "Foundation" },
  { french: "parce que", english: "because", theme: "Grammar boosters", topic: "Connectives", tier: "Foundation" },
  { french: "hier", english: "yesterday", theme: "Grammar boosters", topic: "Time phrases", tier: "Foundation" },
  { french: "demain", english: "tomorrow", theme: "Grammar boosters", topic: "Time phrases", tier: "Foundation" },
  { french: "paresseux / paresseuse", english: "lazy", theme: "People and lifestyle", topic: "Identity and relationships", tier: "Higher" },
  { french: "réussir", english: "to succeed", theme: "Popular culture", topic: "School life", tier: "Higher" },
  { french: "travailler à l'étranger", english: "to work abroad", theme: "Popular culture", topic: "Future plans", tier: "Higher" },
  { french: "pollué / polluée", english: "polluted", theme: "Communication and the world around us", topic: "Environment", tier: "Higher" },
];

function shuffleArray<T>(arr: T[]): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function speakFrench(text: string) {
  if (typeof window === "undefined" || !window.speechSynthesis) return;
  const utterance = new SpeechSynthesisUtterance(text);
  utterance.lang = "fr-FR";
  window.speechSynthesis.cancel();
  window.speechSynthesis.speak(utterance);
}

const themes = ["All", ...new Set(vocab.map((v) => v.theme))];
const tiers = ["All", "Foundation", "Higher"] as const;

function badgeClasses(tier: VocabItem["tier"]) {
  return tier === "Foundation"
    ? "bg-blue-100 text-blue-700 border-blue-200"
    : "bg-violet-100 text-violet-700 border-violet-200";
}

export default function App() {
  const [search, setSearch] = useState("");
  const [theme, setTheme] = useState("All");
  const [tier, setTier] = useState("All");
  const [flipped, setFlipped] = useState(false);
  const [deck, setDeck] = useState(shuffleArray(vocab));
  const [index, setIndex] = useState(0);
  const [quizMode, setQuizMode] = useState<"fr-en" | "en-fr">("fr-en");
  const [answer, setAnswer] = useState("");
  const [feedback, setFeedback] = useState<null | { ok: boolean; text: string }>(null);
  const [score, setScore] = useState(0);
  const [attempts, setAttempts] = useState(0);
  const [streak, setStreak] = useState(0);

  const filtered = useMemo(() => {
    return vocab.filter((item) => {
      const matchesSearch =
        item.french.toLowerCase().includes(search.toLowerCase()) ||
        item.english.toLowerCase().includes(search.toLowerCase()) ||
        item.topic.toLowerCase().includes(search.toLowerCase());

      const matchesTheme = theme === "All" || item.theme === theme;
      const matchesTier = tier === "All" || item.tier === tier;

      return matchesSearch && matchesTheme && matchesTier;
    });
  }, [search, theme, tier]);

  useEffect(() => {
    setDeck(shuffleArray(filtered));
    setIndex(0);
    setFlipped(false);
    setAnswer("");
    setFeedback(null);
  }, [filtered]);

  const current = deck[index];
  const accuracy = attempts ? Math.round((score / attempts) * 100) : 0;

  const nextCard = () => {
    if (!deck.length) return;
    setIndex((prev) => (prev + 1) % deck.length);
    setFlipped(false);
    setAnswer("");
    setFeedback(null);
  };

  const checkAnswer = () => {
    if (!current) return;

    const target = quizMode === "fr-en" ? current.english : current.french;

    const normalize = (s: string) =>
      s.toLowerCase().trim().replace(/[’']/g, "'").replace(/[.,!?]/g, "");

    const isCorrect = normalize(answer) === normalize(target);

    setAttempts((a) => a + 1);

    if (isCorrect) {
      setScore((s) => s + 1);
      setStreak((s) => s + 1);
      setFeedback({ ok: true, text: "Correct" });
    } else {
      setStreak(0);
      setFeedback({ ok: false, text: `Not quite — answer: ${target}` });
    }
  };

  return (
    <div className="min-h-screen bg-slate-100 p-6 text-slate-800">
      <div className="mx-auto max-w-6xl space-y-6">
        <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
            <div>
              <h1 className="text-3xl font-bold text-slate-800">AQA GCSE French Vocab</h1>
              <p className="mt-2 max-w-2xl text-slate-500">
                A calm, simple revision app with flashcards, quick quiz mode, and a searchable word bank.
              </p>
            </div>

            <div className="grid grid-cols-3 gap-3">
              <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4 text-center">
                <div className="text-2xl font-bold text-blue-600">{filtered.length}</div>
                <div className="text-xs text-slate-500">Filtered words</div>
              </div>
              <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4 text-center">
                <div className="text-2xl font-bold text-violet-600">{accuracy}%</div>
                <div className="text-xs text-slate-500">Quiz accuracy</div>
              </div>
              <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4 text-center">
                <div className="text-2xl font-bold text-emerald-600">{streak}</div>
                <div className="text-xs text-slate-500">Current streak</div>
              </div>
            </div>
          </div>
        </div>

        <div className="grid gap-6 lg:grid-cols-[280px_1fr]">
          <div className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="mb-4 flex items-center gap-2 font-semibold text-slate-700">
              <Search className="h-4 w-4 text-blue-600" />
              Filters
            </div>

            <div className="space-y-4">
              <div>
                <label className="mb-1 block text-sm font-medium text-slate-600">Search</label>
                <input
                  className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-3 py-2 outline-none transition focus:border-blue-300 focus:bg-white focus:ring-2 focus:ring-blue-100"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Try holidays, school, town..."
                />
              </div>

              <div>
                <label className="mb-1 block text-sm font-medium text-slate-600">Theme</label>
                <select
                  className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-3 py-2 outline-none transition focus:border-blue-300 focus:bg-white focus:ring-2 focus:ring-blue-100"
                  value={theme}
                  onChange={(e) => setTheme(e.target.value)}
                >
                  {themes.map((t) => (
                    <option key={t} value={t}>
                      {t}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="mb-1 block text-sm font-medium text-slate-600">Tier</label>
                <select
                  className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-3 py-2 outline-none transition focus:border-blue-300 focus:bg-white focus:ring-2 focus:ring-blue-100"
                  value={tier}
                  onChange={(e) => setTier(e.target.value)}
                >
                  {tiers.map((t) => (
                    <option key={t} value={t}>
                      {t}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          <div className="space-y-6">
            <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
              <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex items-center gap-2 font-semibold text-slate-700">
                  <BookOpen className="h-4 w-4 text-blue-600" />
                  Flashcards
                </div>
                <div className="flex gap-2">
                  <button
                    className="rounded-2xl border border-slate-200 bg-white px-3 py-2 text-slate-700 transition hover:bg-slate-50"
                    onClick={() => setDeck(shuffleArray(filtered))}
                  >
                    <Shuffle className="mr-2 inline h-4 w-4" />
                    Shuffle
                  </button>
                  <button
                    className="rounded-2xl border border-slate-200 bg-white px-3 py-2 text-slate-700 transition hover:bg-slate-50"
                    onClick={() => {
                      setIndex(0);
                      setFlipped(false);
                    }}
                  >
                    <RotateCcw className="mr-2 inline h-4 w-4" />
                    Reset
                  </button>
                </div>
              </div>

              {current ? (
                <div
                  className="rounded-[2rem] border border-slate-200 bg-gradient-to-br from-white to-slate-100 p-8 shadow-sm transition hover:shadow-md"
                  onClick={() => setFlipped((f) => !f)}
                >
                  <div className="mb-6 flex items-start justify-between gap-3">
                    <div>
                      <div className="mb-2 flex flex-wrap gap-2">
                        <span className="rounded-full border border-slate-200 bg-slate-50 px-3 py-1 text-xs text-slate-600">
                          {current.theme}
                        </span>
                        <span className="rounded-full border border-slate-200 bg-slate-50 px-3 py-1 text-xs text-slate-600">
                          {current.topic}
                        </span>
                        <span className={`rounded-full border px-3 py-1 text-xs ${badgeClasses(current.tier)}`}>
                          {current.tier}
                        </span>
                      </div>
                      <div className="text-sm text-slate-500">
                        Card {index + 1} of {deck.length}
                      </div>
                    </div>
                    <button
                      className="rounded-2xl border border-blue-200 bg-blue-50 px-3 py-2 text-blue-700 transition hover:bg-blue-100"
                      onClick={(e) => {
                        e.stopPropagation();
                        speakFrench(current.french);
                      }}
                    >
                      <Volume2 className="h-4 w-4" />
                    </button>
                  </div>

                  <div className="py-12 text-center">
                    {!flipped ? (
                      <>
                        <div className="text-sm uppercase tracking-[0.2em] text-slate-400">French</div>
                        <div className="mt-4 text-4xl font-bold text-slate-800">{current.french}</div>
                      </>
                    ) : (
                      <>
                        <div className="text-sm uppercase tracking-[0.2em] text-slate-400">English</div>
                        <div className="mt-4 text-4xl font-bold text-slate-800">{current.english}</div>
                      </>
                    )}
                  </div>

                  <div className="text-sm text-slate-500">Click card to flip</div>
                </div>
              ) : (
                <div className="rounded-3xl border border-dashed border-slate-300 p-10 text-center text-slate-500">
                  No words match your filters.
                </div>
              )}

              <div className="mt-4 flex justify-end">
                <button
                  className="rounded-2xl bg-blue-600 px-4 py-2 text-white transition hover:bg-blue-700"
                  onClick={nextCard}
                >
                  Next card
                </button>
              </div>
            </div>

            <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
              <div className="mb-4 flex items-center gap-2 font-semibold text-slate-700">
                <Brain className="h-4 w-4 text-violet-600" />
                Quick quiz
              </div>

              <div className="mb-4 flex gap-2">
                <button
                  className={`rounded-2xl border px-3 py-2 transition ${
                    quizMode === "fr-en"
                      ? "border-blue-600 bg-blue-600 text-white"
                      : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
                  }`}
                  onClick={() => {
                    setQuizMode("fr-en");
                    setAnswer("");
                    setFeedback(null);
                  }}
                >
                  French → English
                </button>
                <button
                  className={`rounded-2xl border px-3 py-2 transition ${
                    quizMode === "en-fr"
                      ? "border-blue-600 bg-blue-600 text-white"
                      : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
                  }`}
                  onClick={() => {
                    setQuizMode("en-fr");
                    setAnswer("");
                    setFeedback(null);
                  }}
                >
                  English → French
                </button>
              </div>

              {current && (
                <div className="mb-4 rounded-3xl border border-slate-200 bg-slate-50 p-5">
                  <div className="text-sm text-slate-500">Translate this</div>
                  <div className="mt-2 text-3xl font-bold text-slate-800">
                    {quizMode === "fr-en" ? current.french : current.english}
                  </div>
                </div>
              )}

              <div className="flex gap-3">
                <input
                  className="flex-1 rounded-2xl border border-slate-200 bg-slate-50 px-3 py-2 outline-none transition focus:border-blue-300 focus:bg-white focus:ring-2 focus:ring-blue-100"
                  value={answer}
                  onChange={(e) => setAnswer(e.target.value)}
                  placeholder="Type your answer"
                  onKeyDown={(e) => {
                    if (e.key === "Enter") checkAnswer();
                  }}
                />
                <button
                  className="rounded-2xl bg-blue-600 px-4 py-2 text-white transition hover:bg-blue-700"
                  onClick={checkAnswer}
                >
                  Check
                </button>
              </div>

              {feedback && (
                <div
                  className={`mt-4 rounded-2xl border p-4 text-sm ${
                    feedback.ok
                      ? "border-green-300 bg-green-100 text-green-800"
                      : "border-red-300 bg-red-100 text-red-800"
                  }`}
                >
                  {feedback.ok ? (
                    <CheckCircle2 className="mr-2 inline h-4 w-4" />
                  ) : (
                    <XCircle className="mr-2 inline h-4 w-4" />
                  )}
                  {feedback.text}
                </div>
              )}
            </div>

            <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
              <div className="mb-4 flex items-center gap-2 font-semibold text-slate-700">
                <Trophy className="h-4 w-4 text-violet-600" />
                Word bank
              </div>

              <div className="grid gap-3">
                {filtered.map((item, i) => (
                  <div key={`${item.french}-${i}`} className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
                    <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
                      <div>
                        <div className="text-lg font-semibold text-slate-800">{item.french}</div>
                        <div className="text-slate-700">{item.english}</div>
                        <div className="mt-1 text-sm text-slate-500">
                          {item.theme} · {item.topic}
                        </div>
                      </div>
                      <span className={`w-fit rounded-full border px-3 py-1 text-xs ${badgeClasses(item.tier)}`}>
                        {item.tier}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
