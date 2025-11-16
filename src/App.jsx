import React, { useState, useEffect } from "react";

// ----- IMPORT ALL LANGUAGE FILES -----
import en from "./locales/en.json";
import hi from "./locales/hi.json";
import ta from "./locales/ta.json";
import ml from "./locales/ml.json";
import kn from "./locales/kn.json";
import bn from "./locales/bn.json";
import es from "./locales/es.json";
import fr from "./locales/fr.json";
import pt from "./locales/pt.json";
import de from "./locales/de.json";
import zh from "./locales/zh.json";
import ru from "./locales/ru.json";
import ko from "./locales/ko.json";
import id from "./locales/id.json";
import ja from "./locales/ja.json";
import sw from "./locales/sw.json";
import ar from "./locales/ar.json";

// ----- MAP LANG CODE → JSON -----
const translations = {
  en,
  hi,
  ta,
  ml,
  kn,
  bn,
  es,
  fr,
  pt,
  de,
  zh,
  ru,
  ko,
  id,
  ja,
  sw,
  ar,
};

// ----- LANGUAGE META (FLAGS + NICE NAMES + TTS LOCALE) -----
const LANGUAGE_META = {
  en: { label: "English", flag: "🇬🇧", ttsLang: "en-US" },
  hi: { label: "Hindi", flag: "🇮🇳", ttsLang: "hi-IN" },
  ta: { label: "Tamil", flag: "🇮🇳", ttsLang: "ta-IN" },
  ml: { label: "Malayalam", flag: "🇮🇳", ttsLang: "ml-IN" },
  kn: { label: "Kannada", flag: "🇮🇳", ttsLang: "kn-IN" },
  bn: { label: "Bengali", flag: "🇮🇳", ttsLang: "bn-IN" },
  es: { label: "Spanish", flag: "🇪🇸", ttsLang: "es-ES" },
  fr: { label: "French", flag: "🇫🇷", ttsLang: "fr-FR" },
  pt: { label: "Portuguese", flag: "🇵🇹", ttsLang: "pt-PT" },
  de: { label: "German", flag: "🇩🇪", ttsLang: "de-DE" },
  zh: { label: "Chinese", flag: "🇨🇳", ttsLang: "zh-CN" },
  ru: { label: "Russian", flag: "🇷🇺", ttsLang: "ru-RU" },
  ko: { label: "Korean", flag: "🇰🇷", ttsLang: "ko-KR" },
  id: { label: "Indonesian", flag: "🇮🇩", ttsLang: "id-ID" },
  ja: { label: "Japanese", flag: "🇯🇵", ttsLang: "ja-JP" },
  sw: { label: "Swahili", flag: "🇰🇪", ttsLang: "sw-KE" },
  ar: { label: "Arabic", flag: "🇸🇦", ttsLang: "ar-SA" },
};

const BOOKMARKS_KEY = "travelBuddyBookmarks_v2";

function App() {
  // Phrase language & meaning language (stacked dropdowns)
  const [phraseLang, setPhraseLang] = useState("en");
  const [meaningLang, setMeaningLang] = useState("en");

  const [searchTerm, setSearchTerm] = useState("");
  const [bookmarks, setBookmarks] = useState({}); // id -> { category, phraseKey }

  const phraseData = translations[phraseLang];
  const meaningData = translations[meaningLang];
  const englishSource = translations.en;

  // ----- LOAD BOOKMARKS FROM LOCALSTORAGE -----
  useEffect(() => {
    try {
      const raw = localStorage.getItem(BOOKMARKS_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && typeof parsed === "object") {
          setBookmarks(parsed);
        }
      }
    } catch (e) {
      console.warn("Could not load bookmarks", e);
    }
  }, []);

  // ----- SAVE BOOKMARKS WHEN THEY CHANGE -----
  useEffect(() => {
    try {
      localStorage.setItem(BOOKMARKS_KEY, JSON.stringify(bookmarks));
    } catch (e) {
      console.warn("Could not save bookmarks", e);
    }
  }, [bookmarks]);

  if (!phraseData) return <h2>Loading translations…</h2>;

  // ----- HANDLERS -----
  const handlePhraseLangChange = (e) => setPhraseLang(e.target.value);
  const handleMeaningLangChange = (e) => setMeaningLang(e.target.value);

  // Text-to-speech helper
  const speak = (text, langCode) => {
    if (typeof window === "undefined" || !window.speechSynthesis) {
      alert("Text-to-speech is not supported in this browser.");
      return;
    }
    const meta = LANGUAGE_META[langCode] || {};
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = meta.ttsLang || langCode || "en-US";
    window.speechSynthesis.cancel();
    window.speechSynthesis.speak(utterance);
  };

  // Bookmarks now keyed just by category + phraseKey (same phrase across languages)
  const toggleBookmark = (categoryKey, phraseKey) => {
    const id = `${categoryKey}:${phraseKey}`;
    setBookmarks((prev) => {
      const copy = { ...prev };
      if (copy[id]) {
        delete copy[id];
      } else {
        copy[id] = { category: categoryKey, phraseKey };
      }
      return copy;
    });
  };

  const isBookmarked = (categoryKey, phraseKey) => {
    const id = `${categoryKey}:${phraseKey}`;
    return Boolean(bookmarks[id]);
  };

  // ----- SEARCH (uses phraseLang text + English as fallback) -----
  const term = searchTerm.trim().toLowerCase();

  const getFilteredPhrases = (categoryKey, categoryObj) => {
    const entries = Object.entries(categoryObj.phrases || {});
    if (!term) return entries;

    return entries.filter(([pKey, phraseText]) => {
      const targetText = String(phraseText || "").toLowerCase();
      const baseText =
        englishSource?.categories?.[categoryKey]?.phrases?.[pKey] || "";
      const baseLower = baseText.toLowerCase();
      return targetText.includes(term) || baseLower.includes(term);
    });
  };

  const bookmarkList = Object.values(bookmarks);

  return (
    <div
      style={{
        padding: "24px",
        fontFamily: "system-ui, -apple-system, BlinkMacSystemFont, sans-serif",
        maxWidth: "960px",
        margin: "0 auto",
      }}
    >
      {/* HEADER */}
      <header style={{ marginBottom: "16px" }}>
        <h1 style={{ display: "flex", alignItems: "center", gap: "8px" }}>
          <span style={{ fontSize: "32px" }}>🌍</span>
          <span>Travel Buddy – Multilingual Phrasebook</span>
        </h1>

        {/* Phrase Language DROPDOWN */}
        <div style={{ marginTop: "12px" }}>
          <label style={{ marginRight: "8px", fontWeight: 500 }}>
            Phrase Language:
          </label>
          <select
            value={phraseLang}
            onChange={handlePhraseLangChange}
            style={{
              padding: "6px 10px",
              borderRadius: "4px",
              border: "1px solid #ccc",
              minWidth: "220px",
            }}
          >
            {Object.keys(translations).map((code) => {
              const meta = LANGUAGE_META[code] || {};
              const flag = meta.flag || "🌐";
              const label = meta.label || code.toUpperCase();
              return (
                <option key={code} value={code}>
                  {flag} {label} ({code.toUpperCase()})
                </option>
              );
            })}
          </select>
        </div>

        {/* Meaning Language DROPDOWN */}
        <div style={{ marginTop: "8px", marginBottom: "8px" }}>
          <label style={{ marginRight: "8px", fontWeight: 500 }}>
            Meaning Language:
          </label>
          <select
            value={meaningLang}
            onChange={handleMeaningLangChange}
            style={{
              padding: "6px 10px",
              borderRadius: "4px",
              border: "1px solid #ccc",
              minWidth: "220px",
            }}
          >
            {Object.keys(translations).map((code) => {
              const meta = LANGUAGE_META[code] || {};
              const flag = meta.flag || "🌐";
              const label = meta.label || code.toUpperCase();
              return (
                <option key={code} value={code}>
                  {flag} {label} ({code.toUpperCase()})
                </option>
              );
            })}
          </select>
        </div>

        {/* SEARCH BAR */}
        <div style={{ marginTop: "8px", marginBottom: "16px" }}>
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="🔍 Search by phrase (English or phrase language)"
            style={{
              width: "100%",
              maxWidth: "420px",
              padding: "8px 10px",
              borderRadius: "6px",
              border: "1px solid #ccc",
            }}
          />
        </div>

        <hr />
      </header>

      {/* CATEGORIES + PHRASES (PHRASE LANG + MEANING LANG) */}
      <main>
        {Object.entries(phraseData.categories).map(([catKey, category]) => {
          const filteredPhrases = getFilteredPhrases(catKey, category);
          if (!filteredPhrases.length) return null;

          const meaningCategory =
            meaningData?.categories?.[catKey] || category;
          const englishCategory =
            englishSource?.categories?.[catKey] || category;

          return (
            <section key={catKey} style={{ marginBottom: "28px" }}>
              <h2 style={{ marginBottom: "8px" }}>{category.label}</h2>
              <ul style={{ listStyle: "none", paddingLeft: 0 }}>
                {filteredPhrases.map(([pKey, phraseText]) => {
                  const meaningText =
                    meaningCategory?.phrases?.[pKey] || "";
                  const englishText =
                    englishCategory?.phrases?.[pKey] || phraseText;

                  const bookmarked = isBookmarked(catKey, pKey);

                  return (
                    <li
                      key={pKey}
                      style={{
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "space-between",
                        padding: "6px 0",
                        borderBottom: "1px solid #f0f0f0",
                        gap: "8px",
                      }}
                    >
                      <div>
                        {/* Phrase in phrase language */}
                        <div style={{ fontSize: "16px" }}>{phraseText}</div>

                        {/* Meaning in meaning language */}
                        {meaningText && (
                          <div
                            style={{
                              fontSize: "13px",
                              color: "#444",
                              marginTop: "2px",
                            }}
                          >
                            Meaning ({meaningLang.toUpperCase()}):{" "}
                            {meaningText}
                          </div>
                        )}

                        {/* English reference (optional) */}
                        {englishText && phraseLang !== "en" && (
                          <div
                            style={{
                              fontSize: "12px",
                              color: "#777",
                              marginTop: "2px",
                            }}
                          >
                            EN: {englishText}
                          </div>
                        )}
                      </div>

                      <div style={{ display: "flex", gap: "6px" }}>
                        {/* TTS: phrase language */}
                        <button
                          onClick={() => speak(phraseText, phraseLang)}
                          title="Play phrase"
                          style={{
                            padding: "4px 8px",
                            borderRadius: "4px",
                            border: "1px solid #ddd",
                            cursor: "pointer",
                          }}
                        >
                          🔊
                        </button>

                        {/* TTS: meaning language (if different & exists) */}
                        {meaningText && (
                          <button
                            onClick={() => speak(meaningText, meaningLang)}
                            title="Play meaning"
                            style={{
                              padding: "4px 8px",
                              borderRadius: "4px",
                              border: "1px solid #ddd",
                              cursor: "pointer",
                            }}
                          >
                            🎧
                          </button>
                        )}

                        {/* BOOKMARK BUTTON */}
                        <button
                          onClick={() => toggleBookmark(catKey, pKey)}
                          title="Toggle bookmark"
                          style={{
                            padding: "4px 8px",
                            borderRadius: "4px",
                            border: "1px solid #ddd",
                            cursor: "pointer",
                          }}
                        >
                          {bookmarked ? "⭐" : "☆"}
                        </button>
                      </div>
                    </li>
                  );
                })}
              </ul>
            </section>
          );
        })}
      </main>

      {/* BOOKMARKS SECTION */}
      <section style={{ marginTop: "32px", marginBottom: "40px" }}>
        <h2>⭐ Bookmarked Phrases</h2>
        {bookmarkList.length === 0 ? (
          <p style={{ color: "#666" }}>
            No bookmarks yet. Tap ☆ to save a phrase.
          </p>
        ) : (
          <ul>
            {bookmarkList.map((bm) => {
              const id = `${bm.category}:${bm.phraseKey}`;

              const phraseText =
                translations[phraseLang]?.categories?.[bm.category]
                  ?.phrases?.[bm.phraseKey] || "";

              const meaningText =
                translations[meaningLang]?.categories?.[bm.category]
                  ?.phrases?.[bm.phraseKey] || "";

              return (
                <li key={id} style={{ marginBottom: "6px" }}>
                  <strong>{phraseText}</strong>
                  {meaningText && (
                    <span style={{ color: "#555" }}>
                      {" "}
                      — {meaningText} ({meaningLang.toUpperCase()})
                    </span>
                  )}
                </li>
              );
            })}
          </ul>
        )}
      </section>
    </div>
  );
}

export default App;
