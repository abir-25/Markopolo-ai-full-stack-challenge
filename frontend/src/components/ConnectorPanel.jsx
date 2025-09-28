import React from "react";

export default function ConnectorPanel({
  connectors = [],
  connected = [],
  onConnect,
}) {
  return (
    <div className="card">
      <h3>Connectors</h3>
      <div>
        {connectors.map((c) => {
          const isConnected = connected.find((x) => x.connectorId === c.id);
          return (
            <div key={c.id} className="connector-row">
              <div>{c.name}</div>
              <div>
                <button onClick={() => onConnect(c.id)}>
                  {isConnected ? "Reconnect" : "Connect"}
                </button>
              </div>
            </div>
          );
        })}
      </div>
      <h4>Active</h4>
      <ul>
        {connected.map((c) => (
          <li key={c.connectionId}>
            {c.connectorId} — {c.status}
          </li>
        ))}
      </ul>
    </div>
  );
}
