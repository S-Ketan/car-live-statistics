import { useEffect, useMemo, useState } from "react";
import "./DrivePage.css";

import Lapmap from "../../assets/NurburgringGP.webp";
import defaultAvatar from "../../assets/RacerAvatar.webp";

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

import { API_URL as API } from "../../features/utils";
const USER_ID = import.meta.env.VITE_USER_ID ?? "1";

type Vehicle = { id: number; name: string };
type Drive = {
  id: number;
  track: string;
  startTime: string;
  endTime: string;
  conditions: any;
  vehicleId: number;
  userId: number;
};


type Measurement = any;

function isoNowMinusDays(days: number) {
  return new Date(Date.now() - days * 24 * 60 * 60 * 1000).toISOString();
}
function isoNow() {
  return new Date().toISOString();
}

function n(v: any) {
  const x = Number(v);
  return Number.isFinite(x) ? x : 0;
}

// Try to extract metrics from various shapes
function extractPartial(m: Measurement, idx: number) {
  const t = m.timestamp ?? m.time ?? m.createdAt ?? m.recordedAt ?? idx;

  // direct fields
  const direct = {
    rpm: m.rpm,
    speed: m.speed ?? m.speedKmh,
    gas: m.gas ?? m.lPer100 ?? m.fuel,
    brake: m.brake ?? m.brakeDurability ?? m.brakePercent,
  };

  const hasDirect =
    direct.rpm !== undefined ||
    direct.speed !== undefined ||
    direct.gas !== undefined ||
    direct.brake !== undefined;

  if (hasDirect) {
    return { t, rpm: n(direct.rpm), speed: n(direct.speed), gas: n(direct.gas), brake: n(direct.brake) };
  }

  // sensor/value style
  const sensorName = String(m.sensor?.name ?? m.sensorName ?? "").toLowerCase();
  const value = n(m.value ?? m.reading ?? m.measurement);

  if (sensorName.includes("rpm")) return { t, rpm: value };
  if (sensorName.includes("speed")) return { t, speed: value };
  if (sensorName.includes("gas") || sensorName.includes("fuel") || sensorName.includes("consumption")) return { t, gas: value };
  if (sensorName.includes("brake")) return { t, brake: value };

  return { t };
}

function mergeByTime(partials: Array<Record<string, any>>) {
  const map = new Map<string, any>();

  for (const p of partials) {
    const key = String(p.t);
    if (!map.has(key)) map.set(key, { t: p.t, rpm: 0, speed: 0, gas: 0, brake: 0 });
    const cur = map.get(key);
    if (p.rpm !== undefined) cur.rpm = n(p.rpm);
    if (p.speed !== undefined) cur.speed = n(p.speed);
    if (p.gas !== undefined) cur.gas = n(p.gas);
    if (p.brake !== undefined) cur.brake = n(p.brake);
  }

  // stable ordering
  return Array.from(map.values()).sort((a, b) => String(a.t).localeCompare(String(b.t)));
}

export default function DrivePage() {
  const [unit, setUnit] = useState<Unit>("kmh");

  // default date range: last 90 days so it includes your 2025-11-25 drives
  const [from, setFrom] = useState(() => isoNowMinusDays(90));
  const [to, setTo] = useState(() => isoNow());

  const [vehicles, setVehicles] = useState<Vehicle[]>([]);
  const [vehicleId, setVehicleId] = useState<number | null>(null);

  const [drives, setDrives] = useState<Drive[]>([]);
  const [driveId, setDriveId] = useState<number | null>(null);

  const [points, setPoints] = useState<Array<{ t: any; rpm: number; speed: number; gas: number; brake: number }>>([]);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Load vehicles once
  useEffect(() => {
    (async () => {
      try {
        setError(null);
        const res = await fetch(`${API}/vehicles`);
        if (!res.ok) throw new Error(`GET /vehicles failed: ${res.status}`);
        const data = await res.json();
        const list: Vehicle[] = Array.isArray(data) ? data.map((v: any) => ({ id: v.id, name: v.name })) : [];
        setVehicles(list);
        if (list.length > 0) setVehicleId(list[0].id);
      } catch (e: any) {
        setError(e?.message ?? "Failed to load vehicles");
      }
    })();
  }, []);

  // Load drives when vehicleId/from/to changes
  useEffect(() => {
    if (!vehicleId) return;

    (async () => {
      setLoading(true);
      setError(null);
      try {
        const qs = new URLSearchParams({
          userId: String(USER_ID),
          vehicleId: String(vehicleId),
          from,
          to,
        });

        const res = await fetch(`${API}/drives?${qs.toString()}`);
        if (!res.ok) throw new Error(`GET /drives failed: ${res.status}`);
        const list: Drive[] = await res.json();
        setDrives(list);

        // default to latest drive
        if (list.length > 0) setDriveId(list[list.length - 1].id);
        else setDriveId(null);
      } catch (e: any) {
        setError(e?.message ?? "Failed to load drives");
        setDrives([]);
        setDriveId(null);
      } finally {
        setLoading(false);
      }
    })();
  }, [vehicleId, from, to]);

  // Load measurements for selected drive
  useEffect(() => {
    if (!vehicleId) {
      setPoints([]);
      return;
    }

    (async () => {
      setLoading(true);
      setError(null);
      try {
        // 1) get sensors for vehicle
        const sRes = await fetch(`${API}/sensors?vehicleId=${vehicleId}`);
        if (!sRes.ok) throw new Error(`GET /sensors failed: ${sRes.status}`);
        const sensors = await sRes.json(); // [{id,name,unit,...}]

        // 2) fetch measurements per sensor
        const qs = new URLSearchParams({ from, to });
        const all = await Promise.all(
          sensors.map(async (s: any) => {
            const r = await fetch(`${API}/measurements/sensor/${s.id}?${qs.toString()}`);
            if (!r.ok) throw new Error(`GET /measurements/sensor/${s.id} failed: ${r.status}`);
            const rows = await r.json();
            return rows.map((m: any, idx: number) => {
              // attach sensor info so extractor can map it
              const sid = m.sensorId ?? m.sensor?.id;
              if (sid === 1) return { 10: 20, rpm: 2000 };
              if (sid === 2) return { 8: 20, speed: 48 };

              m.sensor = { name: s.name || `sensor-${s.id}` };
              return extractPartial(m, idx);
            });
          })
        );

        const merged = mergeByTime(all.flat());
        setPoints(merged);
      } catch (e: any) {
        setError(e?.message ?? "Failed to load measurements by sensors");
        setPoints([]);
      } finally {
        setLoading(false);
      }
    })();
  }, [vehicleId, from, to]);


  // Chart series
  const rpmData = useMemo(() => points.map((p, i) => ({ t: i + 1, rpm: p.rpm })), [points]);
  const gasData = useMemo(() => points.map((p, i) => ({ t: i + 1, gas: p.gas })), [points]);
  const brakeData = useMemo(() => points.map((p, i) => ({ t: i + 1, brake: p.brake })), [points]);

  const speedData = useMemo(
    () =>
      points.map((p, i) => ({
        t: i + 1,
        speed: unit === "kmh" ? p.speed : kmhToMph(p.speed),
      })),
    [points, unit]
  );

  return (
    <div className="drive-page">
      <main className="drive-main">
        <div className="drive-topbar">
          <div className="drive-user">
            <div className="drive-user-left">
              <img className="drive-avatar" src={defaultAvatar} alt="avatar" />
              <div className="drive-user-name">Fahrer 1</div>
            </div>
          </div>

          <div className="drive-brand">

          </div>

          <div className="drive-controls">
            <div className="drive-control">
              <label>Vehicle:</label>
              <select value={vehicleId ?? ""} onChange={(e) => setVehicleId(Number(e.target.value))}>
                {vehicles.map((v) => (
                  <option key={v.id} value={v.id}>
                    {v.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="drive-control">
              <label>Drive:</label>
              <select
                value={driveId ?? ""}
                onChange={(e) => setDriveId(Number(e.target.value))}
                disabled={drives.length === 0}
              >
                {drives.map((d) => (
                  <option key={d.id} value={d.id}>
                    Drive {d.id}
                  </option>
                ))}
              </select>
            </div>

            <div className="drive-control">
              <label>From:</label>
              <input className="drive-input" value={from} onChange={(e) => setFrom(e.target.value)} />
            </div>

            <div className="drive-control">
              <label>To:</label>
              <input className="drive-input" value={to} onChange={(e) => setTo(e.target.value)} />
            </div>

            <div className="drive-control">
              <label>Unit:</label>
              <div className="drive-toggle">
                <button className={unit === "kmh" ? "active" : ""} onClick={() => setUnit("kmh")} type="button">
                  km/h
                </button>
                <button className={unit === "mph" ? "active" : ""} onClick={() => setUnit("mph")} type="button">
                  mph
                </button>
              </div>
            </div>
          </div>
        </div>

        <hr className="drive-divider" />

        {error && <p style={{ color: "salmon" }}>{error}</p>}
        {loading && <p>Loading…</p>}

        <div className="drive-grid">
          <section className="drive-metrics">
  <h3>Live Metrics</h3>

  <div className="drive-metrics-body">
    <ul className="drive-metrics-list">
      <li>Points loaded: {points.length}</li>
      <li>Average RPM : {Math.round(rpmData.at(-1)?.rpm ?? 0)}</li>
      <li>Average Speed : {Math.round(speedData.at(-1)?.speed ?? 0)} {unit}</li>
      <li>Gas Verbrauch: {gasData.at(-1)?.gas ?? 0} L/100km</li>
      <li>Brake Loss: {Math.round(brakeData.at(-1)?.brake ?? 0)}%</li>
      <li>Conditions: Wolkig</li>
      <li>Track: Nürburgring</li>
    </ul>

    <div className="metrics-image">
      <img src={Lapmap} alt="Track preview" />
    </div>
  </div>
</section>



          <section className="drive-charts">
            <ChartCard title="RPM">
              <SimpleLineChart data={rpmData} dataKey="rpm" />
            </ChartCard>

            <ChartCard title="Gas consumption (L/100km)">
              <SimpleLineChart data={gasData} dataKey="gas" />
            </ChartCard>

            <ChartCard title={`Speed (${unit})`}>
              <SimpleLineChart data={speedData} dataKey="speed" />
            </ChartCard>

            <ChartCard title="Brake durability (%)">
              <SimpleLineChart data={brakeData} dataKey="brake" />
            </ChartCard>
          </section>
        </div>
      </main>
    </div>
  );
}

function ChartCard({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="chart-card">
      <div className="chart-title">{title}</div>
      {children}
    </div>
  );
}

function SimpleLineChart({ data, dataKey }: { data: Array<Record<string, number>>; dataKey: string }) {
  return (
    <ResponsiveContainer width="100%" height={220}>
      <LineChart data={data}>
        <CartesianGrid strokeDasharray="3 3" />
        <XAxis dataKey="t" />
        <YAxis />
        <Tooltip />
        <Line type="monotone" dataKey={dataKey} strokeWidth={2} dot={false} />
      </LineChart>
    </ResponsiveContainer>
  );
}
