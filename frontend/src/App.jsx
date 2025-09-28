import React, { useEffect, useState } from "react";
import ConnectorPanel from "./components/ConnectorPanel";
import ChannelSelector from "./components/ChannelSelector";
import Chat from "./components/Chat";
import "./App.css";

const API = import.meta.env.VITE_API || "http://localhost:4000";

export default function App() {
  const [connectors, setConnectors] = useState([]);
  const [connected, setConnected] = useState([]);
  const [channels, setChannels] = useState([
    "Email",
    "SMS",
    "WhatsApp",
    "Messenger",
  ]);
  const [selectedChannels, setSelectedChannels] = useState([
    "Email",
    "SMS",
    "WhatsApp",
    "Messenger",
  ]);
  const [messages, setMessages] = useState([]);
  const [streamedPayload, setStreamedPayload] = useState("");

  useEffect(() => {
    fetch(`${API}/connectors`)
      .then((r) => r.json())
      .then(setConnectors);
  }, []);

  const handleConnect = async (id) => {
    const r = await fetch(`${API}/connect`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id }),
    });
    const json = await r.json();
    setConnected((prev) => [...prev.filter((x) => x.connectorId !== id), json]);
  };

  const handleAsk = async (query) => {
    // push user message
    setMessages((prev) => [...prev, { role: "user", text: query }]);
    setStreamedPayload("");

    try {
      const response = await fetch(`${API}/campaign/stream`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          query,
          connectors: connected.map((c) => c.connectorId),
          channels: selectedChannels,
        }),
      });

      if (!response.body) {
        setMessages((prev) => [
          ...prev,
          { role: "system", text: "No streaming available from server." },
        ]);
        return;
      }

      const reader = response.body.getReader();
      const decoder = new TextDecoder("utf-8");
      let buffer = "";

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        buffer += decoder.decode(value, { stream: true });
        const parts = buffer.split("\n\n");
        buffer = parts.pop();

        for (const part of parts) {
          const lines = part
            .split("\n")
            .map((l) => l.trim())
            .filter(Boolean);

          let event = "message";
          let data = "";

          for (const line of lines) {
            if (line.startsWith("event:")) {
              event = line.replace("event:", "").trim();
            } else if (line.startsWith("data:")) {
              data += line.replace("data:", "").trim();
            }
          }

          try {
            const parsed = JSON.parse(data);

            setStreamedPayload(
              (prev) =>
                prev + "\n" + JSON.stringify({ event, ...parsed }, null, 2)
            );

            if (event === "partial") {
              setMessages((prev) => [
                ...prev,
                { role: "system", text: `Partial step: ${parsed.step}` },
              ]);
            } else if (event === "thinking") {
              setMessages((prev) => [
                ...prev,
                { role: "system", text: parsed.note || "🤔 Thinking..." },
              ]);
            } else if (event === "final") {
              setMessages((prev) => [
                ...prev,
                { role: "assistant", text: "✅ Final campaign assembled." },
                {
                  role: "assistant",
                  text: JSON.stringify(parsed.payload, null, 2),
                  isJson: true,
                },
              ]);
            } else if (event === "done") {
              setMessages((prev) => [
                ...prev,
                { role: "system", text: "✅ Streaming finished." },
              ]);
            }
          } catch (err) {
            console.error("Failed to parse:", data, err);
            setStreamedPayload((prev) => prev + "\n" + data);
          }
        }
      }
    } catch (err) {
      console.error(err);
      setMessages((prev) => [
        ...prev,
        { role: "system", text: "❌ Error connecting to server." },
      ]);
    }
  };

  return (
    <div className="app">
      <header className="header">Perplexity-style Campaign Chat</header>
      <div className="layout">
        <aside className="left">
          <ConnectorPanel
            connectors={connectors}
            connected={connected}
            onConnect={handleConnect}
          />
          <ChannelSelector
            channels={channels}
            selected={selectedChannels}
            setSelected={setSelectedChannels}
          />
        </aside>
        <main className="main">
          <Chat
            messages={messages}
            onAsk={handleAsk}
            streamedPayload={streamedPayload}
          />
        </main>
      </div>
    </div>
  );
}
