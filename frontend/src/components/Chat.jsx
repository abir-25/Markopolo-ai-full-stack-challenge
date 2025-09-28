import React, { useState } from "react";

export default function Chat({ messages = [], onAsk, streamedPayload }) {
  const [input, setInput] = useState("");

  const submit = (e) => {
    e.preventDefault();
    if (!input.trim()) return;
    onAsk(input.trim());
    setInput("");
  };

  return (
    <div className="chat-card">
      <div className="messages">
        {messages.map((m, i) => (
          <div key={i} className={`msg ${m.role}`}>
            {m.isJson ? <pre className="json-block">{m.text}</pre> : m.text}
          </div>
        ))}
      </div>

      <form className="composer" onSubmit={submit}>
        <input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Ask: Plan a campaign to convert 30-day visitors..."
        />
        <button type="submit">Send</button>
      </form>

      <div className="stream-preview">
        <h4>Streaming JSON preview</h4>
        <pre>{streamedPayload}</pre>
      </div>
    </div>
  );
}
