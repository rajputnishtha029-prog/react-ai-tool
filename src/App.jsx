import { useState } from "react";

export default function App() {
  const [prompt, setPrompt] = useState("");
  const [answer, setAnswer] = useState("");
  const [recentSearches, setRecentSearches] = useState([]);
  const [loading, setLoading] = useState(false);
  const [darkMode, setDarkMode] = useState(true);

  const handleAsk = async (textToAsk) => {
    const query = (textToAsk ?? prompt).trim();
    if (!query || loading) return;

    setLoading(true);
    setAnswer("");

    try {
      const res = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:generateContent?key=${import.meta.env.VITE_GEMINI_API_KEY}`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            contents: [{ parts: [{ text: query }] }],
          }),
        }
      );

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data?.error?.message || "Request failed");
      }

      const reply =
        data?.candidates?.[0]?.content?.parts?.[0]?.text || "No response";
      setAnswer(reply);

      setRecentSearches((prev) =>
        prev.includes(query) ? prev : [query, ...prev]
      );
      if (!textToAsk) setPrompt("");
    } catch (err) {
      setAnswer(`Error: ${err.message}`);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    handleAsk(prompt);
  };

  const pageBg = darkMode
    ? "bg-[#09090b] text-zinc-100"
    : "bg-zinc-50 text-zinc-900";
  const sidebarBg = darkMode
    ? "bg-[#111113] border-zinc-800"
    : "bg-white border-zinc-200";
  const cardBg = darkMode
    ? "bg-[#141417] border-zinc-800 text-zinc-100"
    : "bg-white border-zinc-200 text-zinc-900";
  const pillBtn = darkMode
    ? "bg-[#18181b] hover:bg-zinc-800 text-zinc-200 border-zinc-800"
    : "bg-zinc-100 hover:bg-zinc-200 text-zinc-800 border-zinc-300";

  return (
    <div
      className={`min-h-screen w-full ${pageBg} flex flex-col md:flex-row overflow-x-hidden`}
    >
      {/* Left Sidebar (Top strip on mobile, left column on desktop) */}
      <aside
        className={`w-full md:w-64 md:shrink-0 ${sidebarBg} border-b md:border-b-0 md:border-r p-3 md:p-4 flex flex-col justify-between`}
      >
        <div>
          <div className="flex items-center justify-between gap-2 mb-2.5 md:mb-3">
            <h2 className="text-sm md:text-base font-semibold">
              Recent Search
            </h2>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => setDarkMode((prev) => !prev)}
                className={`text-xs px-2.5 py-1 rounded-md border ${pillBtn}`}
              >
                {darkMode ? "Light" : "Dark"}
              </button>
              {recentSearches.length > 0 && (
                <button
                  type="button"
                  onClick={() => setRecentSearches([])}
                  className={`text-xs px-2.5 py-1 rounded-md border ${pillBtn}`}
                >
                  Clear
                </button>
              )}
            </div>
          </div>

          <div className="flex md:flex-col gap-2 overflow-x-auto md:overflow-x-visible md:overflow-y-auto pb-1 md:pb-0 md:max-h-[75vh]">
            {recentSearches.map((item, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => {
                  setPrompt(item);
                  handleAsk(item);
                }}
                className={`shrink-0 md:shrink w-auto md:w-full text-left px-3 py-1.5 rounded-lg border text-xs md:text-sm truncate ${pillBtn}`}
              >
                {item}
              </button>
            ))}
          </div>
        </div>
      </aside>

      {/* Right Main Area + Bottom Compact Input */}
      <main className="flex-1 min-w-0 w-full flex flex-col justify-between">
        <div className="flex-1 w-full px-3 sm:px-6 pt-4 md:pt-6 pb-4 overflow-x-hidden">
          {answer || loading ? (
            <div
              className={`w-full max-w-4xl mx-auto rounded-2xl border p-4 sm:p-5 text-sm sm:text-base leading-relaxed whitespace-pre-wrap break-words ${cardBg}`}
            >
              {loading ? "Thinking..." : answer}
            </div>
          ) : (
            <div className="min-h-[45vh] md:min-h-[65vh] flex items-center justify-center text-center px-2">
              <h1 className="text-2xl sm:text-4xl font-bold bg-gradient-to-r from-purple-400 via-pink-400 to-blue-400 bg-clip-text text-transparent">
                Hello User, Ask me Anything
              </h1>
            </div>
          )}
        </div>

        <form
          onSubmit={handleSubmit}
          className={`w-full border-t ${
            darkMode
              ? "bg-[#09090b] border-zinc-800/80"
              : "bg-zinc-50 border-zinc-200"
          } px-3 sm:px-6 py-3`}
        >
          <div className="w-full max-w-3xl mx-auto flex items-center gap-2.5">
            <input
              type="text"
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              placeholder="Ask me anything"
              className={`flex-1 min-w-0 rounded-full border px-4 py-2 text-sm focus:outline-none focus:border-purple-500 ${
                darkMode
                  ? "bg-[#111113] border-zinc-700 text-white placeholder-zinc-400"
                  : "bg-white border-zinc-300 text-zinc-900 placeholder-zinc-500"
              }`}
            />
            <button
              type="submit"
              disabled={loading}
              className={`shrink-0 rounded-full border px-4 py-2 text-sm font-medium disabled:opacity-50 ${pillBtn}`}
            >
              {loading ? "..." : "Ask"}
            </button>
          </div>
        </form>
      </main>
    </div>
  );
}