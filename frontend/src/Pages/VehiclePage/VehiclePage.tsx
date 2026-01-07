import React, { useState, useEffect } from "react";
import "./VehiclePage.css";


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
  const strokeDashoffset = circumference - (progress / 100) * circumference;

  return (
    <div className="gauge">
      <svg width={120} height={120}>
        <circle
          cx={60}
          cy={60}
          r={radius}
          stroke="#555"
          strokeWidth={8}
          fill="none"
        />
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
      <p>{label} {value ? `(${value}%)` : ""}</p>
    </div>
  );
};


interface TableRow {
  date: string;
  tireWear: string;
  battery: string;
  remainingLife: string;
}

const VehiclePage: React.FC = () => {
  const [period, setPeriod] = useState<"Monat" | "Jahr">("Monat");

  const tableData: TableRow[] = [
    { date: "03.01.2023", tireWear: "56,5 %", battery: "79,0 %", remainingLife: "83,1 %" },
    { date: "15.01.2023", tireWear: "58,0 %", battery: "76,0 %", remainingLife: "79,9 %" },
  ];

  const handleExport = () => {
    console.log("Export clicked!");
  };

  return (
    <div className="app">
      {/* Header */}
      <header className="header">
        <h1>Vehicle Performance Monitor</h1>
        <div className="user-icon">👤</div>
      </header>

      {/* Toolbar */}
      <div className="toolbar">
        <span>Zeitraum</span>
        <button
          className={period === "Monat" ? "active" : ""}
          onClick={() => setPeriod("Monat")}
        >
          Monat
        </button>
        <button
          className={period === "Jahr" ? "active" : ""}
          onClick={() => setPeriod("Jahr")}
        >
          Jahr
        </button>
      </div>

      {/* Gauges */}
      <section className="gauges">
        <Gauge label="Reifenabnutzung" value={56} />
        <Gauge label="Ladezustand" value={62} />
        <Gauge label="Restlebensdauer" value={64} />
      </section>

      {/* Charts */}
      <section className="charts">
        <div className="card">
          <h3>Reifenanalyse</h3>
          <div className="chart-placeholder"></div>
        </div>
        <div className="card">
          <h3>Batterieanalyse</h3>
          <div className="chart-placeholder"></div>
        </div>
      </section>

      {/* Table */}
      <section className="table-section">
        <h3>Messwerte-Langzeitverlauf</h3>
        <table>
          <thead>
            <tr>
              <th>Datum</th>
              <th>Reifenabnutzung</th>
              <th>Ladezustand</th>
              <th>Restlebensdauer</th>
            </tr>
          </thead>
          <tbody>
            {tableData.map((row, index) => (
              <tr key={index}>
                <td>{row.date}</td>
                <td>{row.tireWear}</td>
                <td>{row.battery}</td>
                <td>{row.remainingLife}</td>
              </tr>
            ))}
          </tbody>
        </table>

        <div className="actions">
          <button onClick={handleExport}>Export</button>
        </div>
      </section>
    </div>
  );
};

export default VehiclePage;
