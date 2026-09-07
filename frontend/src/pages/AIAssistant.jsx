import {
  Sparkles,
  Send,
  ShieldAlert,
  CheckCircle,
  TrendingUp
} from "lucide-react";
import { useState } from "react";

export default function AIAssistant() {
  const [query, setQuery] = useState("");
  const [response, setResponse] = useState("");

  const suggestions = [
    "Most dangerous SPOT?",
    "Recurring near miss areas",
    "Highest severity incidents",
    "Open CAPA risks"
  ];

  const handleAsk = () => {
    if (!query.trim()) return;

    let result =
      "AI Insight: Focus on recurring high-severity incidents and close overdue CAPA actions.";

    if (query.toLowerCase().includes("department")) {
      result =
        "Rolling Mill currently shows the highest concentration of reported risks.";
    }

    if (query.toLowerCase().includes("severity")) {
      result =
        "Low and Medium severity incidents account for most reported events.";
    }

    if (query.toLowerCase().includes("capa")) {
      result =
        "18 CAPA actions are still open. Prioritize overdue actions to reduce recurrence.";
    }

    setResponse(result);
  };

  return (
    <div className="ai-wrapper">

      {/* HEADER */}
      <div className="ai-header">

        <div className="ai-header-top">
          <Sparkles size={22} />
          <h3 className="ai-titled">
            AI Safety Intelligence
          </h3>
        </div>

        <div className="ai-subtitle">
          Enterprise Safety Copilot
        </div>

       

      </div>

      {/* CONTENT */}
      <div className="ai-content">

        {/* QUICK QUESTIONS */}
        <div className="ai-suggestions">
          {suggestions.map((item, index) => (
            <button
              key={index}
              type="button"
              className="suggest"
              onClick={() => setQuery(item)}
            >
              {item}
            </button>
          ))}
        </div>

        {/* INPUT */}
        <textarea
          className="ai-input"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Ask AI about safety risks, CAPA effectiveness, department performance..."
        />

        {/* BUTTON */}
        <button
          type="button"
          className="ai-btn"
          onClick={handleAsk}
        >
          <Send size={15} />
          Generate Intelligence
        </button>

        {/* RESPONSE */}
        {response && (
          <div className="response">

            <div className="response-title">
              AI Recommendation
            </div>

            <p>{response}</p>

          </div>
        )}

        {/* BOTTOM KPI SECTION 
        <div className="ai-footer">

          <div className="ai-stat-card">
            <span>Risk Score</span>
            <h4>91%</h4>
          </div>

          <div className="ai-stat-card">
            <span>Open CAPA</span>
            <h4>18</h4>
          </div>

          <div className="ai-stat-card">
            <span>Near Miss</span>
            <h4>128</h4>
          </div>

          <div className="ai-stat-card">
            <span>Critical</span>
            <h4>8</h4>
          </div>

        </div>*/}

      </div>

    </div>
  );
}