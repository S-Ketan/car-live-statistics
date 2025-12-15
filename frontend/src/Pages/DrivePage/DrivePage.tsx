import { useMemo, useState } from "react";
import "./DrivePage.css";

// If you already have Header/Footer components, use them.
// Adjust paths if your folder names differ.
import Header from "../../Components/Header";
import Footer from "../../Components/Footer";

// Put these in src/assets/ (or change paths)
import logo from "../../assets/Logo_black_background.png";
import defaultAvatar from "../../assets/DefaultAvatar.webp";

import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
} from "recharts";

type Unit = "kmh" | "mph";

const kmhToMph = (v: number) => v * 0.621371;

export default function DrivePage() {
  const [unit, setUnit] = useState<Unit>("kmh");
  const [dashboard, setDashboard] = useState<string>("Auto 1");

  // Demo data for now (replace later with API data)
  const rpmData = useMemo(
    () => Array.from({ length: 30 }, (_, i) => ({ t: i, rpm: 800 + i * 60 + (i % 5) * 120 })),
    []
  );

  const speedDataRaw = useMemo(
    () => Array.from({ length: 30 }, (_, i) => ({ t: i, speedKmh: Math.max(0, 10 + i * 2 + (i % 6) * 3) })),
    []
  );

  const gasData = useMemo(
    () => Array.from({ length: 30 }, (_, i) => ({ t: i, lPer100: 6 + (i % 7) * 0.35 })),
    []
  );

  const brakeData = useMemo(
    () => Array.from({ length: 30 }, (_, i) => ({ t: i, brake: 100 - i * 0.7 - (i % 4) * 0.3 })),
    []
  );

  const speedData = useMemo(() => {
    if (unit === "kmh") return speedDataRaw.map(d => ({ t: d.t, speed: d.speedKmh }));
    return speedDataRaw.map(d => ({ t: d.t, speed: kmhToMph(d.speedKmh) }));
  }, [speedDataRaw, unit]);

  const speedLabel = unit === "kmh" ? "Speed (km/h)" : "Speed (mph)";

  return (
    <div className="drive-page">
      <Header />

      <main className="drive-main">
        {/* Top bar */}
        <div className="drive-topbar">
          <div className="drive-user">
            <div className="drive-user-left">
              <img className="drive-avatar" src={defaultAvatar} alt="avatar" />
              <div className="drive-user-name">Fahrer 1</div>
            </div>

            <div className="drive-user-right">
              <button className="drive-icon-btn" aria-label="profile">
                {/* simple icon */}
                <span className="drive-icon-circle">👤</span>
              </button>
            </div>
          </div>

          <div className="drive-brand">
            <img className="drive-logo" src={logo} alt="Car Live Statistics logo" />
            <div className="drive-brand-text">
              
            </div>
          </div>

          <div className="drive-controls">
            <div className="drive-control">
              <label className="drive-label">Dashboard:</label>
              <select
                className="drive-select"
                value={dashboard}
                onChange={(e) => setDashboard(e.target.value)}
              >
                <option>Auto 1</option>
                <option>Auto 2</option>
                <option>Auto 3</option>
              </select>
            </div>

            <div className="drive-control">
              <label className="drive-label">Unit:</label>
              <div className="drive-toggle">
                <button
                  className={`drive-toggle-btn ${unit === "kmh" ? "active" : ""}`}
                  onClick={() => setUnit("kmh")}
                  type="button"
                >
                  km/h
                </button>
                <button
                  className={`drive-toggle-btn ${unit === "mph" ? "active" : ""}`}
                  onClick={() => setUnit("mph")}
                  type="button"
                >
                  mph
                </button>
              </div>
            </div>
          </div>
        </div>

        <hr className="drive-divider" />

        {/* Content */}
        <div className="drive-grid">
          {/* Left metrics list */}
          <section className="drive-metrics">
            <h3>Live Metrics ({dashboard})</h3>
            <ul>
              <li>Temperatur: 22°</li>
              <li>ReifenTemp:32°</li>
              <li>Average Reifendrehzahl(RPM): 2000</li>
              <li>Akku:84%</li>
              <li>Gas (pro 100km):7,5L/100KM</li>
              <li>Average Speed:45KM/H</li>
              <li>Brake loss: 24%</li>
              <li>Voltage (V):11,8</li>
              <li>Current (A):453</li>
            </ul>
          </section>

          {/* Right charts */}
          <section className="drive-charts">
            <ChartCard title="RPM" subtitle="Engine revolutions">
              <SimpleLineChart data={rpmData} dataKey="rpm" yLabel="RPM" />
            </ChartCard>

            <ChartCard title="Gas consumption" subtitle="L/100km">
              <SimpleLineChart data={gasData} dataKey="lPer100" yLabel="L/100km" />
            </ChartCard>

            <ChartCard title={speedLabel} subtitle="Driving speed">
              <SimpleLineChart data={speedData} dataKey="speed" yLabel={speedLabel} />
            </ChartCard>

            <ChartCard title="Brake durability" subtitle="Remaining % (demo)">
              <SimpleLineChart data={brakeData} dataKey="brake" yLabel="%" />
            </ChartCard>
          </section>
        </div>
      </main>

      <Footer />
    </div>
  );
}

function ChartCard({
  title,
  subtitle,
  children,
}: {
  title: string;
  subtitle?: string;
  children: React.ReactNode;
}) {
  return (
    <div className="chart-card">
      <div className="chart-head">
        <div className="chart-title">{title}</div>
        {subtitle ? <div className="chart-sub">{subtitle}</div> : null}
      </div>
      <div className="chart-body">{children}</div>
    </div>
  );
}

function SimpleLineChart({
  data,
  dataKey,
  yLabel,
}: {
  data: Array<Record<string, number>>;
  dataKey: string;
  yLabel: string;
}) {
  return (
    <>
      <div style={{ fontSize: 12, opacity: 0.7, marginBottom: 6 }}>
        {yLabel}
      </div>

      <ResponsiveContainer width="100%" height={220}>
        <LineChart data={data}>
          <CartesianGrid strokeDasharray="3 3" />
          <XAxis dataKey="t" />
          <YAxis />
          <Tooltip />
          <Line type="monotone" dataKey={dataKey} strokeWidth={2} dot={false} />
        </LineChart>
      </ResponsiveContainer>
    </>
  );
}

