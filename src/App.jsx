import { useEffect, useRef, useState } from 'react';
import './App.css';
import { URL } from './constant';
import Answer from './Components/Answer';

function App() {
  const [question, setQuestion] = useState("");
  const [result, setResult] = useState([]);
  const [loading, setLoading] = useState(false);
  const [theme, setTheme] = useState(() => localStorage.getItem("theme") || "dark");
  const [recentHistory, setRecentHistory] = useState(() => {
    try {
      const saved = localStorage.getItem("history");
      const parsed = saved ? JSON.parse(saved) : [];
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  });

  const isDark = theme === "dark";
  const scrollRef = useRef(null);

  useEffect(() => {
    localStorage.setItem("theme", theme);
  }, [theme]);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTo({
        top: scrollRef.current.scrollHeight,
        behavior: "smooth",
      });
    }
  }, [result, loading]);

  const askQuestion = async (customQuestion) => {
    const queryText = (typeof customQuestion === "string" ? customQuestion : question).trim();
    if (!queryText || loading) return;

    let history = [];
    try {
      const saved = localStorage.getItem("history");
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) history = parsed;
      }
    } catch {
      history = [];
    }

    history = [queryText, ...history];
    localStorage.setItem("history", JSON.stringify(history));
    setRecentHistory(history);

    if (typeof customQuestion !== "string") {
      setQuestion("");
    }
    setLoading(true);

    const payload = {
      contents: [
        {
          parts: [{ text: queryText }],
        },
      ],
    };

    try {
      let response = await fetch(URL, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      if (response.status === 503) {
        await new Promise((res) => setTimeout(res, 1000));
        response = await fetch(URL, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });
      }

      response = await response.json();
      const text = response?.candidates?.[0]?.content?.parts?.[0]?.text;

      if (!text) {
        console.error("API error:", response?.error?.message || response);
        return;
      }

      const lines = text
        .replace(/(?<!https?:):(?=\s+\S)/g, ":\n")
        .split(/\*\s*\*\*|\*\*|\n/)
        .map((item) => item.trim())
        .filter((item) => item !== "");

      setResult((prev) => [
        ...prev,
        { type: 'q', text: queryText },
        { type: 'a', text: lines },
      ]);
    } catch (err) {
      console.error("Request failed:", err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className={`grid grid-cols-5 h-screen text-center transition-colors duration-200 ${
        isDark ? "bg-zinc-900 text-zinc-200" : "bg-[#fdf3d7] text-zinc-900"
      }`}
    >
      {/* Left Sidebar */}
      <div
        className={`col-span-1 p-4 text-left flex flex-col justify-between ${
          isDark ? "bg-zinc-800 text-zinc-200" : "bg-[#fce8e6] text-zinc-900"
        }`}
      >
        <div>
          <div className="flex items-center justify-between mb-4">
            <h2 className={`text-lg font-semibold ${isDark ? "text-white" : "text-zinc-900"}`}>
              Recent Search
            </h2>
            <div className="flex items-center gap-2">
              <button
                onClick={() => setTheme(isDark ? "light" : "dark")}
                className={`text-xs px-2 py-1 rounded cursor-pointer border ${
                  isDark
                    ? "bg-zinc-700 border-zinc-600 text-zinc-100 hover:bg-zinc-600"
                    : "bg-white/80 border-zinc-300 text-zinc-800 hover:bg-white"
                }`}
                title="Switch theme"
              >
                {isDark ? "Light" : "Dark"}
              </button>
              <button
                onClick={() => {
                  localStorage.removeItem("history");
                  setRecentHistory([]);
                }}
                className={`text-xs px-2 py-1 rounded cursor-pointer ${
                  isDark
                    ? "bg-zinc-900 text-zinc-200 hover:bg-zinc-700"
                    : "bg-zinc-800 text-white hover:bg-zinc-700"
                }`}
              >
                Clear
              </button>
            </div>
          </div>

          <ul className="space-y-2 overflow-y-auto max-h-[80vh]">
            {recentHistory &&
              recentHistory.map((item, index) => (
                <li
                  key={`hist-${index}`}
                  onClick={() => askQuestion(item)}
                  className={`p-2 rounded-lg cursor-pointer truncate text-sm ${
                    isDark
                      ? "bg-zinc-700/60 hover:bg-zinc-700 text-zinc-200"
                      : "bg-white/60 hover:bg-white text-zinc-800"
                  }`}
                  title={item}
                >
                  {item}
                </li>
              ))}
          </ul>
        </div>
      </div>

      {/* Main Chat Column */}
      <div
        className={`col-span-4 p-10 flex flex-col justify-between h-screen ${
          isDark ? "bg-zinc-900" : "bg-[#fdf3d7]"
        }`}
      >
        {/* Answer Container */}
        <div
          ref={scrollRef}
          style={{ scrollbarWidth: "none" }}
          className="container flex-1 overflow-y-auto [&::-webkit-scrollbar]:hidden pr-4 mb-4"
        >
          {result.length === 0 && !loading && (
            <div className="h-full flex items-center justify-center">
             <h1 className="text-4xl font-semibold leading-normal py-1 bg-gradient-to-r from-purple-500 via-pink-500 to-indigo-500 bg-clip-text text-transparent">
  Hello User, Ask me Anything
</h1>
            </div>
          )}

          <div className={`text-left space-y-3 ${isDark ? "text-zinc-300" : "text-zinc-800"}`}>
            {result &&
              result.map((item, idx) => (
                <div key={`msg-${idx}`}>
                 {item.type === "q" ? (
                      <div
                        className={`font-semibold text-right px-5 py-3.5 rounded-tl-3xl rounded-br-3xl rounded-bl-3xl w-fit ml-auto shadow-sm ${
                          isDark
                            ? "bg-zinc-700 text-white border border-zinc-600"
                            : "bg-[#f8d7da] text-zinc-900 border border-rose-300"
                        }`}
                      >
                        {item.text}
                      </div>
                    ) : (
                    <ul className="space-y-1">
                      {item.text.map((line, lineIdx) => (
                        <li className="text-left p-0.5" key={`line-${idx}-${lineIdx}`}>
                         <Answer
                          ans={line}
                          totalResult={item.text.length}
                          index={lineIdx}
                          isDark={isDark}
                        />
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              ))}

            {loading && (
              <div className="flex justify-center py-6">
                <div className="w-8 h-8 border-4 border-zinc-500/40 border-t-purple-500 rounded-full animate-spin"></div>
              </div>
            )}
          </div>
        </div>

        {/* Input Box */}
        <div
          className={`w-1/2 pr-5 m-auto p-1 rounded-4xl border flex h-16 items-center ${
            isDark
              ? "bg-zinc-800 text-white border-zinc-700"
              : "bg-[#faebd0] text-zinc-900 border-zinc-300"
          }`}
        >
          <input
            type="text"
            value={question}
            onChange={(event) => setQuestion(event.target.value)}
            onKeyDown={(event) => event.key === "Enter" && askQuestion()}
            className="w-full h-full p-3 bg-transparent outline-none"
            placeholder="Ask me anything"
          />
          <button
            onClick={() => askQuestion()}
            className={`cursor-pointer px-3 font-medium ${
              isDark ? "text-zinc-200 hover:text-white" : "text-zinc-800 hover:text-black"
            }`}
          >
            Ask
          </button>
        </div>
      </div>
    </div>
  );
}

export default App;