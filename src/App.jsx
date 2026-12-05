import { useState } from "react";

function renderInlineFormatting(text, darkMode) {
  const tokens = text.split(/(\*\*[^*]+\*\*|`[^`]+`)/g);

  return tokens.map((token, idx) => {
    if (token.startsWith("**") && token.endsWith("**")) {
      return (
        <strong
          key={idx}
          className={`font-semibold ${
            darkMode ? "text-white" : "text-zinc-950"
          }`}
        >
          {token.slice(2, -2)}
        </strong>
      );
    }

    if (token.startsWith("`") && token.endsWith("`")) {
      return (
        <code
          key={idx}
          className={`px-1.5 py-0.5 rounded text-xs sm:text-sm font-mono ${
            darkMode
              ? "bg-zinc-800 text-amber-300 border border-zinc-700/70"
              : "bg-zinc-200 text-amber-800 border border-zinc-300"
          }`}
        >
          {token.slice(1, -1)}
        </code>
      );
    }

    return <span key={idx}>{token}</span>;
  });
}

function FormattedMessage({ text, darkMode }) {
  const parts = text.split(/(```[\s\S]*?```)/g);

  return (
    <div className="space-y-3">
      {parts.map((part, idx) => {
        if (!part.trim()) return null;

        if (part.startsWith("```") && part.endsWith("```")) {
          const inner = part.slice(3, -3);
          const firstNewline = inner.indexOf("\n");
          const codeContent =
            firstNewline !== -1 ? inner.slice(firstNewline + 1) : inner;

          return (
            <div
              key={idx}
              className={`rounded-xl border-2 p-4 overflow-x-auto shadow-sm ${
                darkMode
                  ? "bg-[#1a1812] border-[#6b5b36] text-[#f3ecd8]"
                  : "bg-amber-50/90 border-amber-300 text-zinc-900"
              }`}
            >
              <pre className="text-xs sm:text-sm font-mono leading-relaxed whitespace-pre">
                <code>{codeContent.trimEnd()}</code>
              </pre>
            </div>
          );
        }

        return part.split("\n").map((line, lineIdx) => {
          const trimmed = line.trim();

          if (!trimmed || trimmed === "---" || trimmed === "***") {
            return <div key={`${idx}-${lineIdx}`} className="h-1" />;
          }

          if (/^#{1,3}\s+/.test(trimmed)) {
            const headingText = trimmed.replace(/^#{1,3}\s+/, "");
            return (
              <h3
                key={`${idx}-${lineIdx}`}
                className={`text-base sm:text-lg font-bold pt-1 ${
                  darkMode ? "text-white" : "text-zinc-900"
                }`}
              >
                {renderInlineFormatting(headingText, darkMode)}
              </h3>
            );
          }

          if (/^[-*]\s+/.test(trimmed)) {
            const bulletText = trimmed.replace(/^[-*]\s+/, "");
            return (
              <div
                key={`${idx}-${lineIdx}`}
                className="flex items-start gap-2 pl-2"
              >
                <span className="mt-1.5 h-1.5 w-1.5 rounded-full bg-purple-400 shrink-0" />
                <p className="text-sm sm:text-base leading-relaxed break-words">
                  {renderInlineFormatting(bulletText, darkMode)}
                </p>
              </div>
            );
          }

          return (
            <p
              key={`${idx}-${lineIdx}`}
              className="text-sm sm:text-base leading-relaxed break-words"
            >
              {renderInlineFormatting(line, darkMode)}
            </p>
          );
        });
      })}
    </div>
  );
}

export default function App() {
  const [prompt, setPrompt] = useState("");
  const [recentSearches, setRecentSearches] = useState([]);
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(false);
  const [darkMode, setDarkMode] = useState(true);

  const handleAsk = async (textToAsk) => {
    const query = (textToAsk ?? prompt).trim();
    if (!query || loading) return;

    if (!textToAsk) setPrompt("");

    setLoading(true);
    setMessages((prev) => [...prev, { role: "user", text: query }]);
    setRecentSearches((prev) => [query, ...prev]);

    try {
      const apiKey = import.meta.env.VITE_GEMINI_API_KEY;
      const endpoint =
        "https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:generateContent?key=" +
        encodeURIComponent(apiKey || "");

      const res = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          contents: [{ parts: [{ text: query }] }],
        }),
      });

      const rawText = await res.text();
      let data = {};
      try {
        data = rawText ? JSON.parse(rawText) : {};
      } catch {
        throw new Error(
          `HTTP ${res.status}: ${rawText.slice(0, 120) || "Non-JSON response"}`
        );
      }

      if (!res.ok) {
        throw new Error(
          data?.error?.message || `Request failed with status ${res.status}`
        );
      }

      const reply =
        data?.candidates?.[0]?.content?.parts?.[0]?.text || "No response";

      setMessages((prev) => [...prev, { role: "assistant", text: reply }]);
    } catch (err) {
      setMessages((prev) => [
        ...prev,
        { role: "assistant", text: `Error: ${err.message}` },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    handleAsk(prompt);
  };

  const handleClear = () => {
    setRecentSearches([]);
    setMessages([]);
  };

  const shellBg = darkMode
    ? "bg-[#0d0d0f] text-zinc-100"
    : "bg-slate-100 text-zinc-900";
  const sidebarBg = darkMode
    ? "bg-[#17171a] border-zinc-800"
    : "bg-white border-zinc-300";
  const itemBtn = darkMode
    ? "bg-[#242429] hover:bg-[#2e2e35] text-zinc-100 border-zinc-700/60"
    : "bg-slate-100 hover:bg-slate-200 text-zinc-900 border-zinc-300";
  const actionBtn = darkMode
    ? "bg-[#26262b] hover:bg-[#32323a] text-zinc-100 border-zinc-700"
    : "bg-zinc-200 hover:bg-zinc-300 text-zinc-900 border-zinc-300";
  const userBubble = darkMode
    ? "bg-[#222226] text-zinc-100 border-zinc-700"
    : "bg-zinc-200 text-zinc-950 border-zinc-300";
  const assistantText = darkMode ? "text-zinc-100" : "text-zinc-900";
  const inputBox = darkMode
    ? "bg-[#1b1b1f] border-zinc-700 text-zinc-100 placeholder-zinc-400"
    : "bg-white border-zinc-300 text-zinc-900 placeholder-zinc-500";

  return (
    <div
      className={`min-h-screen w-full ${shellBg} flex flex-col md:flex-row overflow-x-hidden`}
    >
      {/* Mobile par upar horizontal strip, laptop par left sidebar */}
      <aside
        className={`w-full md:w-64 md:shrink-0 ${sidebarBg} border-b md:border-b-0 md:border-r p-3 md:p-4 flex flex-col`}
      >
        <div className="flex items-center justify-between gap-2 mb-2 md:mb-3">
          <h2
            className={`text-sm md:text-base font-bold whitespace-nowrap ${
              darkMode ? "text-white" : "text-zinc-900"
            }`}
          >
            Recent Search
          </h2>
          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={() => setDarkMode((prev) => !prev)}
              className={`text-xs font-medium px-2.5 py-1 rounded border ${actionBtn}`}
            >
              {darkMode ? "Light" : "Dark"}
            </button>
            <button
              type="button"
              onClick={handleClear}
              className={`text-xs font-medium px-2.5 py-1 rounded border ${actionBtn}`}
            >
              Clear
            </button>
          </div>
        </div>

        <div className="flex flex-row md:flex-col gap-2 overflow-x-auto md:overflow-x-visible md:overflow-y-auto pb-1 md:pb-0 md:max-h-[calc(100vh-90px)]">
          {recentSearches.map((item, idx) => (
            <button
              key={idx}
              type="button"
              onClick={() => handleAsk(item)}
              className={`shrink-0 md:shrink max-w-[160px] md:max-w-none w-auto md:w-full text-left px-3 py-1.5 md:py-2 rounded-md border text-xs md:text-sm truncate ${itemBtn}`}
            >
              {item}
            </button>
          ))}
        </div>
      </aside>

      {/* Main Chat + Input */}
      <main className="flex-1 min-w-0 w-full flex flex-col justify-between">
        <div className="flex-1 w-full px-4 sm:px-6 md:px-10 pt-5 md:pt-8 pb-4 overflow-x-hidden">
          {messages.length === 0 && !loading ? (
            <div className="min-h-[45vh] md:min-h-[68vh] flex items-center justify-center text-center px-2">
              <h1 className="text-2xl sm:text-3xl md:text-4xl font-bold leading-tight bg-gradient-to-r from-purple-500 via-fuchsia-500 to-indigo-500 bg-clip-text text-transparent">
                Hello User, Ask me Anything
              </h1>
            </div>
          ) : (
            <div className="w-full max-w-5xl mx-auto space-y-5">
              {messages.map((msg, idx) =>
                msg.role === "user" ? (
                  <div key={idx} className="flex justify-end">
                    <div
                      className={`max-w-[85%] sm:max-w-md rounded-xl border px-4 py-2.5 text-sm sm:text-base font-medium break-words ${userBubble}`}
                    >
                      {msg.text}
                    </div>
                  </div>
                ) : (
                  <div key={idx} className={`w-full ${assistantText}`}>
                    <FormattedMessage text={msg.text} darkMode={darkMode} />
                  </div>
                )
              )}

              {loading && (
                <div className="flex justify-center py-3">
                  <div className="h-6 w-6 rounded-full border-2 border-purple-500 border-t-transparent animate-spin" />
                </div>
              )}
            </div>
          )}
        </div>

        {/* Mobile par full-width input bar, laptop par centered bar */}
        <form
          onSubmit={handleSubmit}
          className={`sticky bottom-0 w-full px-3 sm:px-6 py-3 ${
            darkMode ? "bg-[#0d0d0f]/95" : "bg-slate-100/95"
          } backdrop-blur`}
        >
          <div className="w-full md:max-w-2xl mx-auto flex items-center gap-2">
            <input
              type="text"
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              placeholder="Ask me anything"
              className={`flex-1 min-w-0 rounded-full border px-4 py-2.5 text-sm focus:outline-none focus:border-purple-500 ${inputBox}`}
            />
            <button
              type="submit"
              disabled={loading}
              className={`shrink-0 rounded-full border px-4 sm:px-5 py-2.5 text-sm font-medium disabled:opacity-50 ${actionBtn}`}
            >
              {loading ? "..." : "Ask"}
            </button>
          </div>
        </form>
      </main>
    </div>
  );
}