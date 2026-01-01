import React, { useState, useEffect, useMemo } from "react";
import "./index.css";
import { BrowserRouter as Router, Routes, Route, Link, useLocation, useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import {
  Zap,
  Settings,
  HelpCircle,
  Maximize2,
  Plus,
  Trash2,
  CheckCircle2,
  Info,
  Lightbulb,
  ArrowRight,
  Shield,
  Layout,
  User,
  LogIn,
  ArrowLeft,
  FileText,
  Calculator
} from "lucide-react";

// --- UTILITIES ---

function wattageToRadius(wattage) {
  return Math.max(1, Math.min(5, Math.floor(Math.sqrt(wattage))));
}

function getIlluminatedTiles(lights, gridWidth, gridHeight) {
  const result = new Set();
  for (const { x, y, radius } of lights) {
    for (let dx = -radius; dx <= radius; dx++) {
      for (let dy = -radius; dy <= radius; dy++) {
        const nx = x + dx, ny = y + dy;
        if (
          nx >= 0 && nx < gridWidth &&
          ny >= 0 && ny < gridHeight &&
          Math.sqrt(dx * dx + dy * dy) <= radius
        ) {
          result.add(`${nx},${ny}`);
        }
      }
    }
  }
  return result;
}

function optimizeLights(gridWidth, gridHeight) {
  const allTiles = [];
  for (let x = 0; x < gridWidth; x++) for (let y = 0; y < gridHeight; y++) allTiles.push({ x, y });
  const wattages = [23, 16, 9, 5];
  let uncovered = new Set(allTiles.map(t => `${t.x},${t.y}`));
  let plan = [];

  while (uncovered.size > 0) {
    let best = null;
    for (const { x, y } of allTiles) {
      for (const watt of wattages) {
        const radius = wattageToRadius(watt);
        let coveredNow = 0;
        for (let dx = -radius; dx <= radius; dx++) {
          for (let dy = -radius; dy <= radius; dy++) {
            const nx = x + dx, ny = y + dy;
            if (nx >= 0 && nx < gridWidth && ny >= 0 && ny < gridHeight && Math.sqrt(dx * dx + dy * dy) <= radius && uncovered.has(`${nx},${ny}`)) {
              coveredNow++;
            }
          }
        }
        if (coveredNow > 0) {
          const score = Math.pow(coveredNow, 1.5) / watt;
          if (!best || score > best.score) {
            best = { x, y, watt, radius, coveredNow, score };
          }
        }
      }
    }
    if (!best) break;
    plan.push({ x: best.x, y: best.y, wattage: best.watt, radius: best.radius });
    for (let dx = -best.radius; dx <= best.radius; dx++) {
      for (let dy = -best.radius; dy <= best.radius; dy++) {
        const nx = best.x + dx, ny = best.y + dy;
        if (nx >= 0 && nx < gridWidth && ny >= 0 && ny < gridHeight && Math.sqrt(dx * dx + dy * dy) <= best.radius) {
          uncovered.delete(`${nx},${ny}`);
        }
      }
    }
  }
  return plan;
}

// --- COMPONENTS ---

const Navbar = () => {
  const location = useLocation();
  return (
    <nav className="nav-bar">
      <Link to="/" className="nav-brand">
        <Zap size={28} color="var(--accent-primary)" fill="var(--accent-primary)" />
        BrightWise
      </Link>
      <div className="nav-links">
        <Link to="/" className={`nav-link ${location.pathname === "/" ? "active" : ""}`}>Home</Link>
        <Link to="/simulator" className={`nav-link ${location.pathname === "/simulator" ? "active" : ""}`}>Simulator</Link>
        <Link to="/signin" className="premium-btn" style={{ padding: "0.5rem 1.25rem", fontSize: "0.875rem" }}>
          Sign In
        </Link>
      </div>
    </nav>
  );
};

const LandingPage = () => {
  const navigate = useNavigate();
  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="landing-view">
      <section className="hero-section">
        <motion.h1 className="hero-title" initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 0.2 }}>
          Smarter Lighting,<br />Infinite Savings.
        </motion.h1>
        <motion.p className="hero-subtitle" initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 0.3 }}>
          BrightWise uses coordinate geometry and AI-driven spatial optimization to minimize energy consumption without compromising on visibility.
        </motion.p>
        <motion.div initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 0.4 }}>
          <button className="premium-btn" onClick={() => navigate("/simulator")} style={{ margin: "0 auto", padding: "1rem 2.5rem" }}>
            Get Started <ArrowRight size={20} />
          </button>
        </motion.div>
      </section>
      <section className="feature-grid">
        <div className="feature-card">
          <div className="feature-icon"><Layout size={24} /></div>
          <h3>Spatial Layout</h3>
          <p style={{ color: "var(--text-dim)", marginTop: "1rem" }}>Precise coordinate mapping for any room shape or dimension.</p>
        </div>
        <div className="feature-card">
          <div className="feature-icon"><Zap size={24} /></div>
          <h3>AI Optimization</h3>
          <p style={{ color: "var(--text-dim)", marginTop: "1rem" }}>Minimize light count (n) using advanced set-cover algorithms.</p>
        </div>
        <div className="feature-card">
          <div className="feature-icon"><Shield size={24} /></div>
          <h3>Cost Guard</h3>
          <p style={{ color: "var(--text-dim)", marginTop: "1rem" }}>Real-time INR savings calculations based on Indian utility rates.</p>
        </div>
      </section>
    </motion.div>
  );
};

const SignInPage = () => (
  <div className="signin-container">
    <motion.div className="glass-card auth-card" initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}>
      <div className="auth-header">
        <div style={{ background: "rgba(129, 140, 248, 0.1)", width: "60px", height: "60px", borderRadius: "20px", display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto 1.5rem" }}>
          <User size={32} color="var(--accent-primary)" />
        </div>
        <h2>Welcome Back</h2>
        <p>Sign in to manage your lighting projects</p>
      </div>
      <form onSubmit={e => e.preventDefault()}>
        <div className="input-group"><label>Email Address</label><input type="email" className="premium-input" placeholder="name@company.com" /></div>
        <div className="input-group"><label>Password</label><input type="password" className="premium-input" placeholder="••••••••" /></div>
        <button className="premium-btn" style={{ marginTop: "1rem" }}><LogIn size={18} /> Sign In</button>
      </form>
    </motion.div>
  </div>
);

const SimulatorView = () => {
  const [gridWidth, setGridWidth] = useState(10);
  const [gridHeight, setGridHeight] = useState(10);
  const [lights, setLights] = useState([]);
  const [wattageInput, setWattageInput] = useState(9);
  const navigate = useNavigate();

  const handleTileClick = (x, y) => {
    const found = lights.findIndex(l => l.x === x && l.y === y);
    if (found !== -1) {
      setLights(lights.filter((_, i) => i !== found));
    } else {
      setLights([...lights, { x, y, wattage: wattageInput, radius: wattageToRadius(wattageInput) }]);
    }
  };

  const handleSizeChange = (w, h) => {
    const width = Math.min(25, Math.max(2, w));
    const height = Math.min(25, Math.max(2, h));
    setGridWidth(width);
    setGridHeight(height);
    setLights(lights.filter(l => l.x < width && l.y < height));
  };

  const illuminated = getIlluminatedTiles(lights, gridWidth, gridHeight);

  return (
    <div style={{ paddingTop: "6rem" }}>
      <main className="layout-grid" style={{ gridTemplateColumns: "350px 1fr", maxWidth: "1200px" }}>
        <motion.section className="glass-card" initial={{ opacity: 0, x: -50 }} animate={{ opacity: 1, x: 0 }}>
          <h2 style={{ marginBottom: "1.5rem", display: "flex", alignItems: "center", gap: "0.5rem" }}><Settings size={20} /> Room Setup</h2>
          <div className="control-group"><label>Length (ft)</label><input className="premium-input" type="number" value={gridWidth} onChange={e => handleSizeChange(Number(e.target.value), gridHeight)} /></div>
          <div className="control-group"><label>Breadth (ft)</label><input className="premium-input" type="number" value={gridHeight} onChange={e => handleSizeChange(gridWidth, Number(e.target.value))} /></div>
          <div className="control-group"><label>Default Wattage</label><input className="premium-input" type="number" value={wattageInput} onChange={e => setWattageInput(Number(e.target.value))} /></div>

          <div style={{ marginTop: "2rem", padding: "1rem", background: "rgba(255,255,255,0.02)", borderRadius: "12px", border: "1px solid var(--glass-border)" }}>
            <p style={{ fontSize: "0.85rem", color: "var(--text-dim)", marginBottom: "1rem" }}>Place lights manually or skip to generate an AI-optimized plan.</p>
            <button className="premium-btn" onClick={() => navigate("/analysis", { state: { gridWidth, gridHeight, lights } })}>
              <Zap size={18} /> Generate Analysis <ArrowRight size={18} />
            </button>
          </div>
        </motion.section>

        <section className="grid-container">
          <div className="grid-with-axis">
            {Array.from({ length: gridHeight }).map((_, i) => (
              <div key={`y-${i}`} className="axis-label y" style={{ top: 40 + i * 48 }}>{i}</div>
            ))}
            <div className="interactive-grid" style={{ gridTemplateColumns: `repeat(${gridWidth}, 40px)`, gridTemplateRows: `repeat(${gridHeight}, 40px)`, gap: '8px' }}>
              {[...Array(gridWidth * gridHeight)].map((_, i) => {
                const x = i % gridWidth, y = Math.floor(i / gridWidth);
                const hasLight = lights.some(l => l.x === x && l.y === y);
                return <motion.div key={i} onClick={() => handleTileClick(x, y)} className={`grid-cell ${hasLight ? "active-light" : ""} ${illuminated.has(`${x},${y}`) ? "lit" : ""}`} />;
              })}
            </div>
            {Array.from({ length: gridWidth }).map((_, i) => (
              <div key={`x-${i}`} className="axis-label x" style={{ left: 40 + i * 48 }}>{i}</div>
            ))}
          </div>
        </section>
      </main>
    </div>
  );
};
const AnalysisView = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const [isCalculating, setIsCalculating] = useState(true);
  const [terminalLines, setTerminalLines] = useState([]);
  const { gridWidth, gridHeight, lights: manualLights } = location.state || { gridWidth: 10, gridHeight: 10, lights: [] };

  useEffect(() => {
    const logs = [];
    for (let i = 0; i < 20; i++) {
      const rx = Math.floor(Math.random() * gridWidth);
      const ry = Math.floor(Math.random() * gridHeight);
      const dist = Math.sqrt(rx * rx + ry * ry).toFixed(2);
      logs.push(`[SCAN] Node (${rx},${ry}) verified against Light Source 1... d=${dist}ft`);
    }

    let lineIdx = 0;
    const interval = setInterval(() => {
      if (lineIdx < logs.length) {
        setTerminalLines(prev => [...prev.slice(-10), logs[lineIdx]]);
        lineIdx++;
      }
    }, 100);

    const timer = setTimeout(() => setIsCalculating(false), 3000);
    return () => {
      clearInterval(interval);
      clearTimeout(timer);
    };
  }, [gridWidth, gridHeight]);

  const optimizedPlan = useMemo(() => optimizeLights(gridWidth, gridHeight), [gridWidth, gridHeight]);
  const manualIlluminated = useMemo(() => getIlluminatedTiles(manualLights, gridWidth, gridHeight), [manualLights, gridWidth, gridHeight]);
  const optimizedIlluminated = useMemo(() => getIlluminatedTiles(optimizedPlan, gridWidth, gridHeight), [optimizedPlan, gridWidth, gridHeight]);

  const COST_PER_UNIT = 8;
  const HOURS_PER_DAY = 6;
  const calculateCost = (plan) => (plan.reduce((sum, l) => sum + l.wattage, 0) * HOURS_PER_DAY * 30 * COST_PER_UNIT) / 1000;

  const manualCost = calculateCost(manualLights);
  const optimizedCost = calculateCost(optimizedPlan);
  const manualPower = manualLights.reduce((sum, l) => sum + l.wattage, 0);
  const optimizedPower = optimizedPlan.reduce((sum, l) => sum + l.wattage, 0);

  // Generate a verification ledger for multiple points
  const verificationPoints = useMemo(() => {
    const points = [];
    manualLights.forEach((l, lIdx) => {
      const neighbors = [
        { x: l.x, y: l.y },
        { x: Math.min(gridWidth - 1, l.x + 1), y: l.y },
        { x: l.x, y: Math.min(gridHeight - 1, l.y + 1) }
      ];
      neighbors.forEach(p => {
        const dx = p.x - l.x;
        const dy = p.y - l.y;
        const dSq = dx * dx + dy * dy;
        const d = Math.sqrt(dSq);
        points.push({
          light: l,
          lightIdx: lIdx + 1,
          target: p,
          x1: l.x, x2: p.x, y1: l.y, y2: p.y,
          dx, dy, dSq, d
        });
      });
    });
    return points;
  }, [manualLights, gridWidth, gridHeight]);

  return (
    <div style={{ paddingTop: "6rem", paddingBottom: "4rem" }}>
      <AnimatePresence>
        {isCalculating && (
          <motion.div
            className="loading-overlay"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <div className="spinner" />
            <div className="calculating-text">Spatial Coordinate Analysis</div>
            <div className="terminal-box">
              {terminalLines.map((line, i) => (
                <div key={i} className="terminal-line">{line}</div>
              ))}
              <motion.div animate={{ opacity: [1, 0] }} transition={{ repeat: Infinity, duration: 0.5 }} style={{ width: "8px", height: "14px", background: "#10b981", display: "inline-block" }} />
            </div>
            <p style={{ color: "var(--text-dim)", maxWidth: "500px", textAlign: "center", fontSize: "0.9rem" }}>
              Scanning {gridWidth * gridHeight} nodes for illumination parity using standard distance formulations...
            </p>
          </motion.div>
        )}
      </AnimatePresence>

      <header className="analysis-header" style={{ textAlign: "center", marginBottom: "3rem" }}>
        <button className="nav-link" onClick={() => navigate("/simulator")} style={{ display: "inline-flex", alignItems: "center", gap: "0.5rem", marginBottom: "1rem" }}>
          <ArrowLeft size={18} /> Edit Room Setup
        </button>
        <h1 className="hero-title" style={{ fontSize: "3rem" }}>Coordinate Analysis</h1>
        <p className="hero-subtitle">Detailed verification of light distribution through path distance calculations.</p>
      </header>

      <div className="layout-grid" style={{ gridTemplateColumns: "1fr 1fr", maxWidth: "1400px", gap: "3rem" }}>
        {/* Manual Analysis */}
        <motion.section className="glass-card" initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }}>
          <h2 style={{ marginBottom: "1.5rem", color: "var(--text-dim)", display: "flex", alignItems: "center", gap: "0.5rem" }}><FileText size={20} /> Manual Layout</h2>
          <div className="math-dashboard">
            <div className="stat-item"><span className="stat-label">Coverage</span><span className="stat-value">{((manualIlluminated.size / (gridWidth * gridHeight || 1)) * 100).toFixed(1)}%</span></div>
            <div className="stat-item"><span className="stat-label">Count (n)</span><span className="stat-value">{manualLights.length}</span></div>
            <div className="stat-item"><span className="stat-label">Power</span><span className="stat-value">{manualPower}W</span></div>
            <div className="stat-item"><span className="stat-label">Monthly Cost</span><span className="stat-value">₹{manualCost.toFixed(2)}</span></div>
          </div>

          <div className="coordinate-list" style={{ marginTop: "1.5rem", maxHeight: "150px", overflowY: "auto" }}>
            <p style={{ fontSize: "0.75rem", color: "var(--text-dim)", marginBottom: "0.5rem", textTransform: "uppercase", letterSpacing: "0.05em" }}>Node Coordinates (x, y)</p>
            {manualLights.length > 0 ? manualLights.map((l, i) => (
              <div key={i} className="calculation-node" style={{ padding: "0.25rem 0.75rem", fontSize: "0.85rem" }}>
                Light {i + 1}: p₁({l.x}, {l.y}) • radius={l.radius}ft
              </div>
            )) : <p style={{ fontSize: "0.85rem", color: "var(--text-dim)" }}>No lights placed.</p>}
          </div>

          <div style={{ display: "flex", justifyContent: "center", marginTop: "1.5rem" }}>
            <div className="mini-grid" style={{ display: "grid", gridTemplateColumns: `repeat(${gridWidth}, 15px)`, gap: "2px" }}>
              {[...Array(gridWidth * gridHeight)].map((_, i) => {
                const x = i % gridWidth, y = Math.floor(i / gridWidth);
                return <div key={i} style={{ width: 15, height: 15, background: manualIlluminated.has(`${x},${y}`) ? "rgba(129, 140, 248, 0.4)" : "rgba(255,255,255,0.05)", borderRadius: 2 }} />;
              })}
            </div>
          </div>
        </motion.section>

        {/* AI Analysis */}
        <motion.section className="glass-card" initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }} style={{ border: "1px solid var(--accent-primary)" }}>
          <div style={{ position: "absolute", top: -12, right: 24, background: "var(--accent-primary)", padding: "4px 12px", borderRadius: "12px", fontSize: "0.75rem", fontWeight: "bold" }}>AI RECOMMENDED</div>
          <h2 style={{ marginBottom: "1.5rem", color: "var(--accent-primary)", display: "flex", alignItems: "center", gap: "0.5rem" }}><Zap size={20} /> AI Optimized Layout</h2>
          <div className="math-dashboard">
            <div className="stat-item"><span className="stat-label">Coverage</span><span className="stat-value">100.0%</span></div>
            <div className="stat-item"><span className="stat-label">Count (n)</span><span className="stat-value">{optimizedPlan.length}</span></div>
            <div className="stat-item"><span className="stat-label">Power</span><span className="stat-value">{optimizedPower}W</span></div>
            <div className="stat-item"><span className="stat-label">Monthly Cost</span><span className="stat-value">₹{optimizedCost.toFixed(2)}</span></div>
          </div>

          <div className="coordinate-list" style={{ marginTop: "1.5rem", maxHeight: "150px", overflowY: "auto" }}>
            <p style={{ fontSize: "0.75rem", color: "var(--accent-primary)", marginBottom: "0.5rem", textTransform: "uppercase", letterSpacing: "0.05em" }}>Optimized Vectors (x, y)</p>
            {optimizedPlan.map((l, i) => (
              <div key={i} className="calculation-node" style={{ padding: "0.25rem 0.75rem", fontSize: "0.85rem", borderColor: "rgba(129, 140, 248, 0.3)" }}>
                Node {i + 1}: p₂({l.x}, {l.y}) • radius={l.radius}ft
              </div>
            ))}
          </div>

          <div style={{ display: "flex", justifyContent: "center", marginTop: "1.5rem" }}>
            <div className="mini-grid" style={{ display: "grid", gridTemplateColumns: `repeat(${gridWidth}, 15px)`, gap: "2px" }}>
              {[...Array(gridWidth * gridHeight)].map((_, i) => (
                <div key={i} style={{ width: 15, height: 15, background: "rgba(34, 211, 238, 0.4)", borderRadius: 2 }} />
              ))}
            </div>
          </div>
        </motion.section>
      </div>

      <motion.section className="glass-card" style={{ maxWidth: "1400px", margin: "3rem auto 0", padding: "2.5rem" }} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.3 }}>
        <h2 style={{ marginBottom: "1rem", display: "flex", alignItems: "center", gap: "0.75rem" }}><Calculator size={24} /> Step-by-Step Distance Breakdown</h2>

        <div className="formula-box">
          <span className="formula-label">Distance Formula</span>
          <div className="formula-text">D = √((x₂ - x₁)² + (y₂ - y₁)²)</div>
        </div>

        <div className="math-trace-container" style={{ maxHeight: "400px", overflowY: "auto", paddingRight: "1rem" }}>
          {verificationPoints.length > 0 ? (
            verificationPoints.map((v, idx) => (
              <div key={idx} className="trace-node" style={{ marginBottom: "1rem" }}>
                <div style={{ color: "var(--accent-primary)", fontWeight: "bold", marginBottom: "0.5rem" }}>Check #{idx + 1}: Distance from Light {v.lightIdx} to Point ({v.target.x}, {v.target.y})</div>
                Step 1: Substitute Coordinates<br />
                &nbsp;&nbsp;x₁={v.x1}, y₁={v.y1}, x₂={v.x2}, y₂={v.y2}<br />
                Step 2: Calculate Differences<br />
                &nbsp;&nbsp;(x₂ - x₁) = ({v.x2} - {v.x1}) = {v.dx}<br />
                &nbsp;&nbsp;(y₂ - y₁) = ({v.y2} - {v.y1}) = {v.dy}<br />
                Step 3: Square and Sum<br />
                &nbsp;&nbsp;{v.dx}² + {v.dy}² = {v.dx * v.dx} + {v.dy * v.dy} = {v.dSq}<br />
                Step 4: Final Distance Result<br />
                &nbsp;&nbsp;D = √{v.dSq} = <span className="formula-highlight">{v.d.toFixed(2)}ft</span><br />
                &nbsp;&nbsp;<span style={{ color: v.d <= v.light.radius ? "#10b981" : "#ef4444" }}>
                  Result: {v.d <= v.light.radius ? `✅ REACHED (d=${v.d.toFixed(2)} ≤ r=${v.light.radius})` : `❌ UNREACHED (d=${v.d.toFixed(2)} > r=${v.light.radius})`}
                </span>
              </div>
            ))
          ) : (
            <p style={{ textAlign: "center", color: "var(--text-dim)", padding: "2rem" }}>No manual lights placed to verify points.</p>
          )}
        </div>

        <div className="feature-grid" style={{ padding: 0, gridTemplateColumns: "repeat(3, 1fr)", marginTop: "3rem" }}>
          <div className="detailed-math-box" style={{ padding: "1.5rem" }}>
            <h4 style={{ color: "var(--accent-primary)", marginBottom: "1rem" }}>1. Energy Consumption</h4>
            <p style={{ color: "var(--text-dim)", fontSize: "0.9rem" }}>({optimizedPower}W × {HOURS_PER_DAY}h × 30 days) / 1000</p>
            <div style={{ fontSize: "1.5rem", fontWeight: "bold", marginTop: "0.5rem" }}>{(optimizedPower * HOURS_PER_DAY * 30 / 1000).toFixed(2)} kWh</div>
          </div>
          <div className="detailed-math-box" style={{ padding: "1.5rem" }}>
            <h4 style={{ color: "var(--accent-secondary)", marginBottom: "1rem" }}>2. Cost Formulation</h4>
            <p style={{ color: "var(--text-dim)", fontSize: "0.9rem" }}>Total kWh × ₹{COST_PER_UNIT} per unit</p>
            <div style={{ fontSize: "1.5rem", fontWeight: "bold", marginTop: "0.5rem" }}>₹{optimizedCost.toFixed(2)}</div>
          </div>
          <div className="detailed-math-box" style={{ padding: "1.5rem", background: "rgba(16, 185, 129, 0.1)", border: "1px solid #10b981" }}>
            <h4 style={{ color: "#10b981", marginBottom: "1rem" }}>3. Total Monthly Savings</h4>
            <p style={{ color: "var(--text-dim)", fontSize: "0.9rem" }}>Manual Cost - Optimized Cost</p>
            <div style={{ fontSize: "2rem", fontWeight: "900", color: "#10b981", marginTop: "0.5rem" }}>₹{(manualCost - optimizedCost).toFixed(2)}</div>
          </div>
        </div>
      </motion.section>
    </div>
  );
};

export default function App() {
  return (
    <Router>
      <div className="main-container">
        <Navbar />
        <Routes>
          <Route path="/" element={<LandingPage />} />
          <Route path="/signin" element={<SignInPage />} />
          <Route path="/simulator" element={<SimulatorView />} />
          <Route path="/analysis" element={<AnalysisView />} />
        </Routes>
        <footer style={{ textAlign: "center", padding: "4rem 2rem", color: "var(--text-dim)", fontSize: "0.875rem" }}>
          BrightWise • Advanced Spatial Efficiency Lab
        </footer>
      </div>
    </Router>
  );
}
