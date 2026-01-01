import React from "react";
const WIDTH = 400, HEIGHT = 400;

function RoomCanvas({ lights, setLights, targets, setTargets, radius }) {
  function addLight(e) {
    const rect = e.target.getBoundingClientRect();
    setLights([...lights, { x: e.clientX - rect.left, y: e.clientY - rect.top }]);
  }
  function addTarget(e) {
    const rect = e.target.getBoundingClientRect();
    setTargets([...targets, { x: e.clientX - rect.left, y: e.clientY - rect.top }]);
  }

  return (
    <svg width={WIDTH} height={HEIGHT} className="bg-white border"
         onClick={addLight} onContextMenu={e => { e.preventDefault(); addTarget(e); }}>
      {/* Lights (left click) */}
      {lights.map((l, i) => (
        <g key={i}>
          <circle cx={l.x} cy={l.y} r={radius} fill="yellow" fillOpacity="0.1" />
          <circle cx={l.x} cy={l.y} r={6} fill="orange" />
        </g>
      ))}
      {/* Targets (right click) */}
      {targets.map((t, i) => (
        <circle key={i} cx={t.x} cy={t.y} r={4} fill="blue" />
      ))}
    </svg>
  );
}

export default RoomCanvas;
