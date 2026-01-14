export interface Sensor {
  id: number;
  name: string;
  unit: string;
}

export interface Measurement {
  id: number;
  value: number;
  date: string;
  sensor: Sensor;
}
