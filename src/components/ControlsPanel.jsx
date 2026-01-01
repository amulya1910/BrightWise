import React from "react";
function ControlsPanel({ radius, setRadius, wattage, setWattage, handleSolve }) {
  return (
    <div className="flex flex-col gap-4 bg-white p-4 shadow rounded w-64">
      <label>Light Radius: <input type="number" value={radius} onChange={e => setRadius(+e.target.value)} /> px</label>
      <label>Wattage: <input type="number" value={wattage} onChange={e => setWattage(+e.target.value)} /> W</label>
      <button onClick={handleSolve} className="bg-green-500 text-white p-2 rounded">Optimize</button>
      <p>Left Click: Add Light<br />Right Click: Add Target</p>
    </div>
  );
}
export default ControlsPanel;
