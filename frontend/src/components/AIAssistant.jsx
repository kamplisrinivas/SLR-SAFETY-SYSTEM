import { useState } from "react";
import { Sparkles, Send } from "lucide-react";
import API from "../api/api";

const P = {
  surface: "#FFFFFF",
  border: "#E5E7EB",
  text: "#111827",
  muted: "#6B7280",
  primary: "#7F1D1D",
  bg: "#F9FAFB",
};

export default function AIAssistant() {
  const [question, setQuestion] = useState("");
  const [answer, setAnswer] = useState("");
  const [loading, setLoading] = useState(false);

  const askAI = async () => {
    if (!question) return;

    setLoading(true);

    try {
      const res = await API.post("/ai/ask", {
        question,
      });

      setAnswer(res.data.answer);
    } catch (err) {
      console.error(err);
    }

    setLoading(false);
  };

  return (
    <div
      style={{
        background: P.surface,
        borderRadius: 24,
        border: `1px solid ${P.border}`,
        padding: 24,
        height: "100%",
        display: "flex",
        flexDirection: "column",
        boxShadow:
          "0 2px 6px rgba(15,23,42,0.04), 0 20px 40px rgba(15,23,42,0.08)",
      }}
    >
      {/* Header */}
      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: 12,
          marginBottom: 20,
        }}
      >
        <div
          style={{
            width: 44,
            height: 44,
            borderRadius: 14,
            background: "rgba(127,29,29,0.12)",
            display: "grid",
            placeItems: "center",
          }}
        >
          <Sparkles size={20} color={P.primary} />
        </div>

        <div>
          <div
            style={{
              fontWeight: 800,
              fontSize: 18,
              color: P.text,
            }}
          >
            AI Safety Intelligence
          </div>

          <div
            style={{
              fontSize: 13,
              color: P.muted,
              marginTop: 2,
            }}
          >
            Operational risk insights & analytics
          </div>
        </div>
      </div>

      {/* Suggestions */}
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          gap: 10,
          marginBottom: 18,
        }}
      >
        {[
          "Most dangerous department?",
          "Recurring near miss areas",
          "Highest severity incidents",
          "Open CAPA risks",
        ].map((q, i) => (
          <button
            key={i}
            onClick={() => setQuestion(q)}
            style={{
              textAlign: "left",
              padding: "12px 14px",
              borderRadius: 14,
              border: `1px solid ${P.border}`,
              background: P.bg,
              cursor: "pointer",
              fontSize: 13,
              color: P.text,
            }}
          >
            {q}
          </button>
        ))}
      </div>

      {/* Input */}
      <textarea
        rows={5}
        value={question}
        onChange={(e) => setQuestion(e.target.value)}
        placeholder="Ask AI about operational safety risks..."
        style={{
          width: "100%",
          borderRadius: 16,
          border: `1px solid ${P.border}`,
          padding: 16,
          resize: "none",
          outline: "none",
          fontSize: 14,
        }}
      />

      <button
        onClick={askAI}
        style={{
          marginTop: 14,
          background: P.primary,
          color: "#fff",
          border: "none",
          borderRadius: 16,
          padding: "14px 18px",
          fontWeight: 700,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          gap: 8,
          cursor: "pointer",
        }}
      >
        <Send size={16} />
        {loading ? "Analyzing..." : "Generate Intelligence"}
      </button>

      {/* Answer */}
      <div
        style={{
          marginTop: 22,
          flex: 1,
          background: P.bg,
          borderRadius: 18,
          padding: 18,
          overflowY: "auto",
          border: `1px solid ${P.border}`,
        }}
      >
        <div
          style={{
            fontSize: 13,
            fontWeight: 700,
            marginBottom: 10,
            color: P.muted,
          }}
        >
          AI RESPONSE
        </div>

        <div
          style={{
            lineHeight: 1.7,
            fontSize: 14,
            color: P.text,
          }}
        >
          {answer || "Awaiting analytical query..."}
        </div>
      </div>
    </div>
  );
}