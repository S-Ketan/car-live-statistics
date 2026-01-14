import { useEffect, useState } from 'react';
import { getVehicleDashboard } from '../../features/vehicle/vehicleApi';
import type { Measurement } from '../../features/vehicle/types';

export function useVehicleDashboard(
  vehicleId: number,
  period: 'month' | 'year',
) {
  const [data, setData] = useState<Measurement[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const controller = new AbortController();
    setLoading(true);

    getVehicleDashboard(vehicleId, period, controller)
      .then(setData)
      .catch((err: unknown) => {
        if (err instanceof Error) {
         setError(err.message);
        } else {
         setError("Unbekannter Fehler");
  }
})

      .finally(() => setLoading(false));

    return () => controller.abort();
  }, [vehicleId, period]);

  const bySensor = (sensorName: string) =>
    data.filter(d => d.sensor.name === sensorName);

  return {
    loading,
    error,
    tireWear: bySensor('tire_wear'),
    battery: bySensor('battery_level'),
    remainingLife: bySensor('remaining_life'),
  };
}
