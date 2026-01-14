import React, { useState, useEffect } from "react";
import "./VehiclePage.css";
import { useVehicleDashboard } from "../useVehicleDashboard/useVehicleDashboard";


interface GaugeProps {
  label: string;
  value?: number;
}

const Gauge: React.FC<GaugeProps> = ({ label, value = 0 }) => {
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    let current = 0;
    const step = () => {
      if (current < value) {
        current += 1;
        setProgress(current);
        requestAnimationFrame(step);
      } else {
        setProgress(value);
      }
    };
    step();
  }, [value]);

  const radius = 50;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset =
    circumference - (progress / 100) * circumference;

  return (
    <div className="gauge">
      <svg width={120} height={120}>
        <circle cx={60} cy={60} r={radius} stroke="#555" strokeWidth={8} fill="none" />
        <circle
          cx={60}
          cy={60}
          r={radius}
          stroke="#e91e63"
          strokeWidth={8}
          fill="none"
          strokeDasharray={circumference}
          strokeDashoffset={strokeDashoffset}
          strokeLinecap="round"
          transform="rotate(-90 60 60)"
        />
      </svg>
      <p>{label} ({value.toFixed(1)}%)</p>
    </div>
  );
};


const VehiclePage: React.FC = () => {
  const [period, setPeriod] = useState<"Monat" | "Jahr">("Monat");

  const {
    tireWear,
    battery,
    remainingLife,
    loading,
    error,
  } = useVehicleDashboard(
    1, // Braucht noch Authentication
    period === "Monat" ? "month" : "year"
  );

  return (
    <div className="app">
      <header className="header">
        <h1>Vehicle Performance Monitor</h1>
        <div className="user-icon">👤</div>
      </header>

      <div className="toolbar">
        <span>Zeitraum</span>
        <button className={period === "Monat" ? "active" : ""} onClick={() => setPeriod("Monat")}>
          Monat
        </button>
        <button className={period === "Jahr" ? "active" : ""} onClick={() => setPeriod("Jahr")}>
          Jahr
        </button>
      </div>

      {loading && <p>Lade Daten…</p>}
      {error && <p style={{ color: "red" }}>{error}</p>}

      {!loading && (
        <section className="gauges">
          <Gauge label="Reifenabnutzung" value={tireWear.at(-1)?.value ?? 0} />
          <Gauge label="Ladezustand" value={battery.at(-1)?.value ?? 0} />
          <Gauge label="Restlebensdauer" value={remainingLife.at(-1)?.value ?? 0} />
        </section>
      )}

      <section className="charts">
        <div className="card">
          <h3>Reifenanalyse</h3>
          <div className="chart-placeholder">{tireWear.length} Messwerte</div>
        </div>
        <div className="card">
          <h3>Batterieanalyse</h3>
          <div className="chart-placeholder">{battery.length} Messwerte</div>
        </div>
      </section>
    </div>
  );
};

export default VehiclePage;
