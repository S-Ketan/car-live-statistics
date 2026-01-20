import { useEffect, useMemo, useState } from "react";
import "./DrivePage.css";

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
  // Use date from measurement or create a timestamp
  const t = m.date ?? m.timestamp ?? m.time ?? m.createdAt ?? m.recordedAt ?? idx;
  const value = n(m.value ?? m.reading ?? m.measurement);
  
  // Get sensor name (from measurement or from the sensor object we attached)
  const sensorName = String(
    m.sensor?.name ?? 
    m.sensorName ?? 
    ""
  ).toLowerCase();
  
  // Match your actual sensor names from Prisma Studio
  if (sensorName.includes("speed") || sensorName.includes("speedensor")) {
    return { t, speed: value };
  }
  if (sensorName.includes("rpm") || sensorName.includes("rpmsensor")) {
    return { t, rpm: value };
  }
  if (sensorName.includes("battery") || sensorName.includes("batteryusage") || sensorName.includes("gas") || sensorName.includes("fuel") || sensorName.includes("verbrauch") || sensorName.includes("consumption")) {
    return { t, gas: value };
  }
  if (sensorName.includes("brake")) {
    return { t, brake: value };
  }
  
  // If no match, try direct fields as fallback
  const direct = {
    rpm: n(m.rpm),
    speed: n(m.speed ?? m.speedKmh),
    gas: n(m.gas ?? m.lPer100 ?? m.fuel ?? m.batteryUsage),
    brake: n(m.brake ?? m.brakeDurability ?? m.brakePercent),
  };
  
  // Check if any direct fields exist
  const hasDirect = direct.rpm > 0 || direct.speed > 0 || direct.gas > 0 || direct.brake > 0;
  if (hasDirect) {
    return { t, ...direct };
  }
  
  // Default: just return timestamp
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
  const [currentDrive, setCurrentDrive] = useState<Drive | null>(null);
  const [userName, setUserName] = useState<string>("User");

  // Load user data once
  useEffect(() => {
    (async () => {
      try {
        const res = await fetch(`${API}/users/${USER_ID}`);
        if (!res.ok) throw new Error(`GET /users failed: ${res.status}`);
        const user = await res.json();
        setUserName(user.name || "User");
      } catch (e: any) {
        console.error("Failed to load user:", e);
        setUserName("User");
      }
    })();
  }, []);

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
  // Add selectedDrive state
const [selectedDrive, setSelectedDrive] = useState<Drive | null>(null);

// Update the useEffect that loads drives
useEffect(() => {
  if (!vehicleId) return;

  (async () => {
    setLoading(true);
    setError(null);
    try {
      const qs = new URLSearchParams({
        vehicleId: String(vehicleId),
      });

      const res = await fetch(`${API}/drives?${qs.toString()}`);
      if (!res.ok) throw new Error(`GET /drives failed: ${res.status}`);
      const list: Drive[] = await res.json();
      setDrives(list);

      // default to latest drive
      if (list.length > 0) {
        const latestDrive = list[list.length - 1];
        setDriveId(latestDrive.id);
        setSelectedDrive(latestDrive); // Store the selected drive
         setCurrentDrive(latestDrive); // Use new name
        // Set from/to based on the drive's times
        setFrom(latestDrive.startTime);
        setTo(latestDrive.endTime || isoNow()); // Use endTime or current time
      } else {
        setDriveId(null);
        setSelectedDrive(null);
      }
    } catch (e: any) {
      setError(e?.message ?? "Failed to load drives");
      setDrives([]);
      setDriveId(null);
      setSelectedDrive(null);
    } finally {
      setLoading(false);
    }
    
  })();
}, [vehicleId]);

  // Load measurements for selected drive
  useEffect(() => {
  if (!vehicleId || !driveId || !currentDrive) {
    setPoints([]);
    return;
  }

  (async () => {
    setLoading(true);
    setError(null);
    try {
      // 1) get sensors for vehicle
      console.log("🚗 Fetching sensors for vehicle ID:", vehicleId);
      const sRes = await fetch(`${API}/sensors?vehicleId=${vehicleId}`);
      if (!sRes.ok) throw new Error(`GET /sensors failed: ${sRes.status}`);
      const sensors = await sRes.json();
      console.log("📡 Sensors found:", sensors);

      // 2) fetch measurements per sensor using drive's time range
      const driveFrom = currentDrive.startTime;
      const driveTo = currentDrive.endTime || new Date().toISOString();
      const qs = new URLSearchParams({ from: driveFrom, to: driveTo });
      console.log("📅 Date range:", { from: driveFrom, to: driveTo });
      
      const all = await Promise.all(
        sensors.map(async (s: any) => {
          console.log(`📊 Fetching measurements for sensor ${s.id} (${s.name})`);
          const r = await fetch(`${API}/measurements/sensor/${s.id}?${qs.toString()}`);
          if (!r.ok) throw new Error(`GET /measurements/sensor/${s.id} failed: ${r.status}`);
          const rows = await r.json();
          console.log(`   Got ${rows.length} measurements for sensor ${s.id}`);
          
          return rows.map((m: any, idx: number) => {
            // Add sensor info to each measurement
            return extractPartial({
              ...m,
              sensor: { name: s.name || `sensor-${s.id}` }
            }, idx);
          });
        })
      );

      console.log(" All measurements combined:", all.flat().length);
      const merged = mergeByTime(all.flat());
      console.log("Merged data points:", merged);
      setPoints(merged);
      
    } catch (e: any) {
      console.error("Error:", e);
      setError(e?.message ?? "Failed to load measurements by sensors");
      setPoints([]);
    } finally {
      setLoading(false);
    }
  })();
}, [vehicleId, driveId, currentDrive]);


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
              <div className="drive-user-name">{userName}</div>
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
    onChange={(e) => {
      const selectedId = Number(e.target.value);
      setDriveId(selectedId);
      
      // Find and set the selected drive
      const drive = drives.find(d => d.id === selectedId);
      if (drive) {
        setCurrentDrive(drive);
        // Update from/to based on selected drive
        setFrom(drive.startTime);
        setTo(drive.endTime || isoNow());
      }
    }}
    disabled={drives.length === 0}
  >
    {drives.map((d) => (
      <option key={d.id} value={d.id}>
        {d.track} - {new Date(d.startTime).toLocaleDateString()}
      </option>
    ))}
  </select>
</div>


    <div className="drive-control">
      <label>Start:</label>
      <div className="drive-time-display">
        {selectedDrive ? (
          new Date(selectedDrive.startTime).toLocaleString('de-DE', {
            dateStyle: 'short',
            timeStyle: 'short'
          })
        ) : (
          'No drive selected'
        )}
      </div>
    </div>

<div className="drive-control">
  <label>End:</label>
  <div className="drive-time-display">
    {selectedDrive && selectedDrive.endTime ? (
      new Date(selectedDrive.endTime).toLocaleString('de-DE', {
        dateStyle: 'short',
        timeStyle: 'short'
      })
    ) : (
      'In progress...'
    )}
  </div>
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
  <h3 id="livemetrics">Live Metrics</h3>

  <div className="drive-metrics-body">
    <ul className="drive-metrics-list">
      <li>Points loaded: {points.length}</li>
      <li>Average RPM : {points.length > 0 ? Math.round(points.reduce((sum, p) => sum + p.rpm, 0) / points.length) : 0}</li>
      <li>Average Speed : {points.length > 0 ? Math.round(points.reduce((sum, p) => sum + p.speed, 0) / points.length) : 0} {unit}</li>
      <li>Battery Usage: {points.length > 0 ? (points.reduce((sum, p) => sum + p.gas, 0) / points.length).toFixed(2) : 0} Amp/Hour</li>
      <li>Brake Loss: {points.length > 0 ? Math.round(points.reduce((sum, p) => sum + p.brake, 0) / points.length) : 0}%</li>
      <li>Conditions: {currentDrive?.conditions?.weather || 'Unknown'}</li>
      <li>Track: {currentDrive?.track || 'Unknown'}</li>
    </ul>


  </div>
</section>



          <section className="drive-charts">
            <ChartCard title="RPM">
              <SimpleLineChart data={rpmData} dataKey="rpm" />
            </ChartCard>

            <ChartCard title="Battery usage (Amp/h)">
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
