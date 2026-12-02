import { useState } from "react";

export default function App() {
  const [prompt, setPrompt] = useState("");
  const [answer, setAnswer] = useState("");
  const [recentSearches, setRecentSearches] = useState([]);
  const [loading, setLoading] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(false);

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

  return (
    <div className="min-h-screen w-full bg-zinc-950 text-zinc-100 flex flex-col md:flex-row overflow-x-hidden">
      {/* Mobile Top Bar */}
      <header className="flex md:hidden items-center justify-between px-4 py-3 border-b border-zinc-800 bg-zinc-900 sticky top-0 z-20">
        <button
          type="button"
          onClick={() => setSidebarOpen(true)}
          className="px-3 py-1.5 rounded-lg bg-zinc-800 text-sm font-medium active:scale-95"
        >
          ☰ Recent Search
        </button>
        <span className="text-sm font-medium text-zinc-300">AI Assistant</span>
      </header>

      {/* Mobile Overlay */}
      {sidebarOpen && (
        <div
          onClick={() => setSidebarOpen(false)}
          className="fixed inset-0 bg-black/60 z-30 md:hidden"
        />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-40 w-72 max-w-[82vw] bg-zinc-900 border-r border-zinc-800 p-4 flex flex-col transition-transform duration-200 md:static md:translate-x-0 md:w-64 md:shrink-0 ${
          sidebarOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-base font-semibold">Recent Search</h2>
          <div className="flex items-center gap-2">
            {recentSearches.length > 0 && (
              <button
                type="button"
                onClick={() => setRecentSearches([])}
                className="text-xs px-2.5 py-1 rounded-md bg-zinc-800 hover:bg-zinc-700 text-zinc-200"
              >
                Clear
              </button>
            )}
            <button
              type="button"
              onClick={() => setSidebarOpen(false)}
              className="md:hidden text-xs px-2 py-1 rounded-md bg-zinc-800 text-zinc-300"
            >
              ✕
            </button>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto space-y-2 pr-1">
          {recentSearches.map((item, idx) => (
            <button
              key={idx}
              type="button"
              onClick={() => {
                setPrompt(item);
                setSidebarOpen(false);
                handleAsk(item);
              }}
              className="w-full text-left px-3 py-2 rounded-lg bg-zinc-800/80 hover:bg-zinc-800 text-sm text-zinc-200 truncate block"
            >
              {item}
            </button>
          ))}
        </div>
      </aside>

      {/* Main Chat + Input Area */}
      <main className="flex-1 min-w-0 w-full flex flex-col justify-between">
        <div className="flex-1 w-full max-w-4xl mx-auto px-3 sm:px-6 py-6 overflow-x-hidden">
          {!answer && !loading ? (
            <div className="h-full min-h-[55vh] flex items-center justify-center text-center px-2">
              <h1 className="text-2xl sm:text-4xl font-bold bg-gradient-to-r from-purple-400 via-pink-400 to-blue-400 bg-clip-text text-transparent">
                Hello User, Ask me Anything
              </h1>
            </div>
          ) : (
            <div className="rounded-2xl bg-zinc-900/90 border border-zinc-800 p-4 sm:p-6 text-sm sm:text-base leading-relaxed whitespace-pre-wrap break-words">
              {loading ? "Thinking..." : answer}
            </div>
          )}
        </div>

        <form
          onSubmit={handleSubmit}
          className="sticky bottom-0 w-full bg-zinc-950/95 backdrop-blur border-t border-zinc-800 px-3 sm:px-6 py-3"
        >
          <div className="w-full max-w-3xl mx-auto flex items-center gap-2">
            <input
              type="text"
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              placeholder="Ask me anything"
              className="flex-1 min-w-0 rounded-full bg-zinc-900 border border-zinc-700 px-4 py-2.5 text-sm sm:text-base text-white placeholder-zinc-400 focus:outline-none focus:border-purple-500"
            />
            <button
              type="submit"
              disabled={loading}
              className="shrink-0 rounded-full bg-zinc-800 hover:bg-zinc-700 disabled:opacity-50 px-4 sm:px-5 py-2.5 text-sm sm:text-base font-medium text-white"
            >
              {loading ? "..." : "Ask"}
            </button>
          </div>
        </form>
      </main>
    </div>
  );
}