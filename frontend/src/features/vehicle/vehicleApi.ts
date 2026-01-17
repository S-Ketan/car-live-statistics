import type { Measurement } from './types';
import { API_URL } from "../utils";



export async function getVehicleDashboard(
  vehicleId: number,
  period: 'month' | 'year',
  controller?: AbortController,
): Promise<Measurement[]> {
  console.log(API_URL);
  
  try {
  const res = await fetch( API_URL + `/vehicles/${vehicleId}/dashboard?period=${period}`,
    { signal: controller?.signal },
  );

  if (!res.ok) {
    throw new Error('Vehicle Dashboard konnte nicht geladen werden');
  }



  return await res.json();
}
catch (e) {
        if (e instanceof DOMException && e.name == 'AbortError') {
            // ignored
            return [];
        }
        throw e;
    }
}
