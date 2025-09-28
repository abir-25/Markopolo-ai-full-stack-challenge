import React from "react";

export default function ChannelSelector({
  channels = [],
  selected = [],
  setSelected,
}) {
  const toggle = (ch) => {
    if (selected.includes(ch)) setSelected(selected.filter((s) => s !== ch));
    else setSelected([...selected, ch]);
  };
  return (
    <div className="card">
      <h3>Channels</h3>
      {channels.map((ch) => (
        <label key={ch} className="channel-label">
          <input
            type="checkbox"
            checked={selected.includes(ch)}
            onChange={() => toggle(ch)}
          />{" "}
          {ch}
        </label>
      ))}
    </div>
  );
}
