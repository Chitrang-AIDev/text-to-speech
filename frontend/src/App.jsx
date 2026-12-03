import { useCallback, useEffect, useState } from "react";
import AuthBar from "./components/AuthBar";
import FileUploader from "./components/FileUploader";
import TextInput from "./components/TextInput";
import AIEnhancer from "./components/AIEnhancer";
import LanguageSelector from "./components/LanguageSelector";
import VoiceSelector from "./components/VoiceSelector";
import AudioControls from "./components/AudioControls";
import GenerateButton from "./components/GenerateButton";
import AudioPlayer from "./components/AudioPlayer";
import ErrorMessage from "./components/ErrorMessage";
import HistoryPanel from "./components/HistoryPanel";
import AnalyticsPanel from "./components/AnalyticsPanel";

const API_BASE = "http://localhost:8000";

export default function App() {
  const [text, setText] = useState("Hello! Welcome to the Text-to-Speech App.");
  const [maxChars, setMaxChars] = useState(2000);
  const [languages, setLanguages] = useState({});
  const [selectedLanguage, setSelectedLanguage] = useState("en-US");
  const [selectedVoice, setSelectedVoice] = useState("en-US-JennyNeural");
  const [rate, setRate] = useState("+0%");
  const [pitch, setPitch] = useState("+0Hz");
  const [audioUrl, setAudioUrl] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [history, setHistory] = useState([]);
  const [favoritesOnly, setFavoritesOnly] = useState(false);

  const [token, setToken] = useState(() => localStorage.getItem("tts_token") || "");
  const [user, setUser] = useState(null);
  const [quota, setQuota] = useState({ used: 0, limit: 10 });
  const [analytics, setAnalytics] = useState(null);
  const [showAnalytics, setShowAnalytics] = useState(false);

  const authHeaders = useCallback(() => {
    return token ? { Authorization: `Bearer ${token}` } : {};
  }, [token]);

  const refreshSessionAndData = useCallback(
    async (onlyFavs) => {
      try {
        const [meRes, histRes, statsRes] = await Promise.all([
          fetch(`${API_BASE}/api/auth/me`, { headers: authHeaders() }),
          fetch(`${API_BASE}/api/history?favorites_only=${onlyFavs}`, { headers: authHeaders() }),
          fetch(`${API_BASE}/api/analytics`, { headers: authHeaders() }),
        ]);

        if (meRes.status === 401) {
          localStorage.removeItem("tts_token");
          setToken("");
          setUser(null);
          return;
        }

        if (meRes.ok) {
          const meData = await meRes.json();
          setUser(meData.user);
          setQuota({ used: meData.used_today, limit: meData.daily_limit });
        }
        if (histRes.ok) {
          const histData = await histRes.json();
          setHistory(histData.items);
        }
        if (statsRes.ok) {
          const statsData = await statsRes.json();
          setAnalytics(statsData);
        }
      } catch {
        // Primary connectivity message handled in voices effect
      }
    },
    [authHeaders]
  );

  useEffect(() => {
    fetch(`${API_BASE}/api/voices`)
      .then((res) => {
        if (!res.ok) throw new Error("Unable to load voices from server.");
        return res.json();
      })
      .then((data) => {
        setLanguages(data.languages);
        if (data.max_chars) setMaxChars(data.max_chars);
        const firstLang = Object.keys(data.languages)[0];
        if (firstLang) {
          setSelectedLanguage(firstLang);
          setSelectedVoice(data.languages[firstLang].voices[0].id);
        }
      })
      .catch(() =>
        setError("Backend server unreachable. Make sure FastAPI is running on port 8000.")
      );
  }, []);

  useEffect(() => {
    refreshSessionAndData(favoritesOnly);
  }, [favoritesOnly, refreshSessionAndData]);

  const handleLanguageChange = (langCode) => {
    setSelectedLanguage(langCode);
    const firstVoice = languages[langCode]?.voices?.[0]?.id || "";
    setSelectedVoice(firstVoice);
  };

  const handleGenerate = async () => {
    setError("");
    setNotice("");
    if (!text.trim()) {
      setError("Please enter some text before generating speech.");
      return;
    }

    setLoading(true);
    try {
      const response = await fetch(`${API_BASE}/api/tts`, {
        method: "POST",
        headers: { "Content-Type": "application/json", ...authHeaders() },
        body: JSON.stringify({
          text,
          language: selectedLanguage,
          voice: selectedVoice,
          rate,
          pitch,
        }),
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.detail || "Failed to generate speech.");
      }

      setAudioUrl(`${API_BASE}${data.audio_url}`);
      await refreshSessionAndData(favoritesOnly);
    } catch (err) {
      setError(err.message || "Network error occurred.");
    } finally {
      setLoading(false);
    }
  };

  const handleToggleFavorite = async (id) => {
    const res = await fetch(`${API_BASE}/api/history/${id}/favorite`, {
      method: "PATCH",
      headers: authHeaders(),
    });
    if (res.ok) {
      await refreshSessionAndData(favoritesOnly);
    }
  };

  const handleDeleteHistory = async (id) => {
    const res = await fetch(`${API_BASE}/api/history/${id}`, {
      method: "DELETE",
      headers: authHeaders(),
    });
    if (res.ok) {
      await refreshSessionAndData(favoritesOnly);
    }
  };

  const availableVoices = languages[selectedLanguage]?.voices || [];

  return (
    <div className="min-h-screen bg-slate-100 py-8 px-4">
      <main className="mx-auto max-w-2xl rounded-2xl bg-white p-8 shadow-md border border-slate-200">
        <div className="flex items-center justify-between pb-4 mb-5 border-b border-slate-200">
          <h1 className="text-2xl font-bold tracking-wider text-slate-900">
            TEXT TO SPEECH
          </h1>
          <button
            type="button"
            onClick={() => setShowAnalytics((prev) => !prev)}
            className="rounded-lg border border-slate-300 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100 cursor-pointer"
          >
            {showAnalytics ? "Hide Analytics" : "Analytics & Quota"}
          </button>
        </div>

        <AuthBar
          user={user}
          quota={quota}
          apiBase={API_BASE}
          onAuthSuccess={(newToken, loggedUser) => {
            localStorage.setItem("tts_token", newToken);
            setToken(newToken);
            setUser(loggedUser);
            setNotice(`Welcome, ${loggedUser.username}!`);
          }}
          onLogout={() => {
            localStorage.removeItem("tts_token");
            setToken("");
            setUser(null);
            setNotice("Signed out.");
          }}
          onError={setError}
        />

        <ErrorMessage message={error} />

        {notice && (
          <div className="mb-4 rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-xs font-medium text-emerald-800">
            {notice}
          </div>
        )}

        <FileUploader
          apiBase={API_BASE}
          onTextExtracted={(data) => {
            setText(data.text);
            setNotice(
              data.truncated
                ? `Extracted text from ${data.filename} (trimmed to ${maxChars} characters).`
                : `Extracted ${data.original_length} characters from ${data.filename}.`
            );
          }}
          onError={setError}
        />

        <TextInput
          text={text}
          onChange={setText}
          onClear={() => {
            setText("");
            setAudioUrl("");
            setError("");
            setNotice("");
          }}
          maxLength={maxChars}
        />

        <AIEnhancer
          text={text}
          apiBase={API_BASE}
          onEnhanced={(enhancedText, provider) => {
            setText(enhancedText);
            setNotice(`Text enhanced (${provider}).`);
          }}
          onError={setError}
        />

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-4">
          <LanguageSelector
            languages={languages}
            selectedLanguage={selectedLanguage}
            onChange={handleLanguageChange}
          />
          <VoiceSelector
            voices={availableVoices}
            selectedVoice={selectedVoice}
            onChange={setSelectedVoice}
          />
        </div>

        <AudioControls
          rate={rate}
          pitch={pitch}
          onRateChange={setRate}
          onPitchChange={setPitch}
        />

        <GenerateButton loading={loading} onClick={handleGenerate} />

        <AudioPlayer audioUrl={audioUrl} />

        {showAnalytics && <AnalyticsPanel stats={analytics} />}

        <HistoryPanel
          items={history}
          favoritesOnly={favoritesOnly}
          onToggleFilter={() => setFavoritesOnly((prev) => !prev)}
          onPlay={(item) => {
            setText(item.text);
            setSelectedLanguage(item.language);
            setSelectedVoice(item.voice);
            setRate(item.rate);
            setPitch(item.pitch);
            setAudioUrl(`${API_BASE}${item.audio_url}`);
          }}
          onToggleFavorite={handleToggleFavorite}
          onDelete={handleDeleteHistory}
        />
      </main>
    </div>
  );
}
