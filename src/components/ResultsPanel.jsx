import React from "react";
function ResultsPanel({ results, wattage }) {
  if (!results) return null;
  const totalEnergy = results.activeLights.length * wattage;
  return (
    <div className="bg-white shadow p-4 rounded w-64">
      <h3>Results:</h3>
      <p>Active Lights: {results.activeLights.length}</p>
      <p>Total Energy Used: {totalEnergy} W</p>
    </div>
  );
}
export default ResultsPanel;
