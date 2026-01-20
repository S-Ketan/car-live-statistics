import React, { useState, useEffect } from "react";
import "./VehiclePage.css";
import { useVehicleDashboard } from "../useVehicleDashboard/useVehicleDashboard";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";
import { API_URL as API } from "../../features/utils";

interface Vehicle {
  id: number;
  name: string;
}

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
  const [vehicles, setVehicles] = useState<Vehicle[]>([]);
  const [selectedVehicleId, setSelectedVehicleId] = useState<number | null>(null);
  const [vehiclesLoading, setVehiclesLoading] = useState(true);

  // Load vehicles
  useEffect(() => {
    const fetchVehicles = async () => {
      try {
        const res = await fetch(`${API}/vehicles`);
        if (!res.ok) throw new Error("Failed to load vehicles");
        const data = await res.json();
        const vehicleList = Array.isArray(data) ? data : [];
        setVehicles(vehicleList);
        if (vehicleList.length > 0) {
          setSelectedVehicleId(vehicleList[0].id);
        }
      } catch (e) {
        console.error("Error loading vehicles:", e);
      } finally {
        setVehiclesLoading(false);
      }
    };
    fetchVehicles();
  }, []);

  const {
    tireWear,
    battery,
    remainingLife,
    loading,
    error,
  } = useVehicleDashboard(
    selectedVehicleId || 1,
    "month"
  );

  // Debug logging
  useEffect(() => {
    console.log("Vehicle selected:", selectedVehicleId);
    console.log("Tire wear data:", tireWear);
    console.log("Battery data:", battery);
    console.log("Remaining life data:", remainingLife);
    console.log("Loading:", loading);
    console.log("Error:", error);
  }, [selectedVehicleId, tireWear, battery, remainingLife, loading, error]);

  return (
    <div className="app">
      <header className="header">
        <h1>Vehicle Performance Monitor</h1>
        
      </header>

      <div className="toolbar">
        <div style={{ display: 'flex', gap: '20px', alignItems: 'center' }}>
          <div>
            <label style={{ marginRight: '10px' }}>Vehicle:</label>
            <select
              value={selectedVehicleId ?? ""}
              onChange={(e) => setSelectedVehicleId(Number(e.target.value))}
              disabled={vehiclesLoading}
              style={{ padding: '5px 10px' }}
            >
              {vehicles.map((v) => (
                <option key={v.id} value={v.id}>
                  {v.name}
                </option>
              ))}
            </select>
          </div>
        </div>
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
          <h3>Reifenanalyse ({tireWear.length} Messwerte)</h3>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={tireWear.map(m => ({ value: m.value, date: new Date(m.date).toLocaleDateString() }))}>
              <CartesianGrid strokeDasharray="3 3" stroke="#555" />
              <XAxis dataKey="date" stroke="#fff" />
              <YAxis stroke="#fff" />
              <Tooltip />
              <Line type="monotone" dataKey="value" stroke="#e91e63" strokeWidth={2} dot={{ fill: '#e91e63' }} />
            </LineChart>
          </ResponsiveContainer>
        </div>
        <div className="card">
          <h3>Batterieanalyse ({battery.length} Messwerte)</h3>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={battery.map(m => ({ value: m.value, date: new Date(m.date).toLocaleDateString() }))}>
              <CartesianGrid strokeDasharray="3 3" stroke="#555" />
              <XAxis dataKey="date" stroke="#fff" />
              <YAxis stroke="#fff" />
              <Tooltip />
              <Line type="monotone" dataKey="value" stroke="#e91e63" strokeWidth={2} dot={{ fill: '#e91e63' }} />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </section>
    </div>
  );
};

export default VehiclePage;
