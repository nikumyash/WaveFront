import { useState } from "react";

const KEYWORDS = new Set([
    "const", "let", "var", "function", "return", "if", "else", "for", "while",
    "try", "catch", "finally", "async", "await", "import", "export", "from",
    "default", "class", "new", "this", "true", "false", "null", "undefined",
    "def", "print", "in", "of", "require", "module", "exports", "SELECT",
    "FROM", "WHERE", "INSERT", "UPDATE", "DELETE", "JOIN", "CREATE", "TABLE",
]);

const highlightLine = (line) => {
    const tokens = [];
    const regex = /(\/\/.*$|#.*$|"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'|`(?:\\.|[^`\\])*`|\b\d+(?:\.\d+)?\b|\b[A-Za-z_][A-Za-z0-9_]*\b)/g;
    let lastIndex = 0;
    let match;

    while ((match = regex.exec(line)) !== null) {
        if (match.index > lastIndex) {
            tokens.push(<span key={lastIndex}>{line.slice(lastIndex, match.index)}</span>);
        }
        const word = match[0];
        let className = "";
        if (word.startsWith("//") || word.startsWith("#")) {
            className = "text-gray-400 italic";
        } else if (word.startsWith('"') || word.startsWith("'") || word.startsWith("`")) {
            className = "text-emerald-300";
        } else if (/^\d/.test(word)) {
            className = "text-amber-300";
        } else if (KEYWORDS.has(word)) {
            className = "text-sky-300 font-medium";
        }
        tokens.push(
            <span key={match.index} className={className}>
                {word}
            </span>
        );
        lastIndex = regex.lastIndex;
    }

    if (lastIndex < line.length) {
        tokens.push(<span key={lastIndex}>{line.slice(lastIndex)}</span>);
    }
    return tokens;
};

// eslint-disable-next-line react/prop-types
const CodeBlock = ({ data }) => {
    const [copied, setCopied] = useState(false);
    // eslint-disable-next-line react/prop-types
    const code = data?.code || "";
    // eslint-disable-next-line react/prop-types
    const language = (data?.language || "").toUpperCase();

    const handleCopy = async () => {
        try {
            await navigator.clipboard.writeText(code);
            setCopied(true);
            setTimeout(() => setCopied(false), 1800);
        } catch {
            setCopied(false);
        }
    };

    const lines = code.split("\n");

    return (
        <div className="not-prose my-6 rounded-md overflow-hidden border border-gray-800 bg-[#1e1e1e] text-gray-100">
            <div className="flex items-center justify-between px-4 py-2 bg-[#252526] border-b border-gray-700 text-xs">
                <span className="text-gray-400 font-mono">{language || "CODE"}</span>
                <button
                    type="button"
                    onClick={handleCopy}
                    className="px-2.5 py-1 rounded bg-gray-700 hover:bg-gray-600 text-gray-100 font-sans"
                >
                    {copied ? "Copied!" : "Copy"}
                </button>
            </div>
            <pre className="p-4 overflow-x-auto text-sm leading-6 font-mono m-0">
                <code>
                    {lines.map((line, idx) => (
                        <div key={idx}>{highlightLine(line) || " "}</div>
                    ))}
                </code>
            </pre>
        </div>
    );
};

export default CodeBlock;
