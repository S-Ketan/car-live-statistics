import { IsString, IsInt, MinLength } from 'class-validator';

export class CreateSensorDto {
  @IsString()
  @MinLength(1)
  name!: string;    // e.g. "Reifentemperatur vorne links"

  @IsString()
  @MinLength(1)
  unit!: string;    // e.g. "°C", "V", "rpm"

  @IsInt()
  vehicleId!: number;  // Which car this sensor belongs to
}