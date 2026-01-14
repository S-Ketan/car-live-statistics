import { api } from "./client";

export type Drive = {
  id: number;
  track?: string | null;
  startTime: string;
  endTime: string;
  conditions?: any;
  vehicleId: number;
  userId: number;
};

export type Measurement = {
  id: number;
  createdAt: string;
  // adjust fields to your schema:
  rpm?: number;
  speed?: number;      // km/h in backend? if yes, convert to mph in UI when needed
  brake?: number;      // %
  gas?: number;        // L/100km
};

export async function listDrives(vehicleId?: number) {
  const q = vehicleId ? `?vehicleId=${vehicleId}` : "";
  return api<Drive[]>(`/drives${q}`);
}

export async function getDrive(id: number) {
  return api<Drive>(`/drives/${id}`);
}

export async function listMeasurements(driveId: number) {
  return api<Measurement[]>(`/drives/${driveId}/measurements`);
}
