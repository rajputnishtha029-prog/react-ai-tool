import { useEffect, useState } from "react";
import { checkHeading, replaceHeadingStarts } from "../helper";

const isCodeLine = (str) => {
  if (!str) return false;
  const trimmed = str.trim();
  if (trimmed.startsWith("```")) return false;
  return (
    trimmed.startsWith("//") ||
    /^(const|let|var|function|return|if|else|for|while|import|export|class)\b/.test(trimmed) ||
    /console\.log\(/.test(trimmed) ||
    /[{};]$/.test(trimmed)
  );
};

const Answer = ({ ans, totalResult, index, isDark = true }) => {
  const [heading, setHeading] = useState(false);
  const [answer, setAnswer] = useState(ans);
  const [isCode, setIsCode] = useState(false);
  const [isFence, setIsFence] = useState(false);

  useEffect(() => {
    const trimmed = (ans || "").trim();
    const fenceLine = trimmed.startsWith("```");
    setIsFence(fenceLine);

    const codeLine = !fenceLine && isCodeLine(ans);
    setIsCode(codeLine);

    const isHead = !fenceLine && !codeLine && checkHeading(ans);
    setHeading(isHead);

    setAnswer(isHead ? replaceHeadingStarts(ans) : ans);
  }, [ans]);

  if (isFence) return null;

  const textClass = isDark ? "text-zinc-300" : "text-zinc-800";
  const headClass = isDark ? "text-white" : "text-zinc-950";

  if (isCode && !(index === 0 && totalResult > 1)) {
    return (
      <pre
        className={`font-mono text-sm px-4 py-1.5 rounded-lg border-l-4 overflow-x-auto ${
          isDark
            ? "bg-zinc-800/90 text-amber-200 border-amber-500/70"
            : "bg-amber-100/80 text-zinc-900 border-amber-500"
        }`}
      >
        <code>{answer}</code>
      </pre>
    );
  }

  return (
    <>
      {index === 0 && totalResult > 1 ? (
        <span className={`pt-2 text-xl font-bold block ${headClass}`}>
          {answer}
        </span>
      ) : heading ? (
        <span className={`pt-2 text-lg font-semibold block ${headClass}`}>
          {answer}
        </span>
      ) : (
        <span className={`pl-5 block ${textClass}`}>{answer}</span>
      )}
    </>
  );
};

export default Answer;