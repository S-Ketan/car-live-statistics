import { IsString, IsDateString, IsInt, IsOptional } from 'class-validator';

export class CreateDriveDto {
  @IsString()
  track!: string;

  @IsDateString()
  startTime!: string;

  @IsDateString()
  endTime!: string;

  @IsOptional()
  conditions?: any;

  @IsInt()
  vehicleId!: number;

  @IsInt()
  userId!: number;
}
