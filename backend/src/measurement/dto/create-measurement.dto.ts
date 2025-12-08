// src/measurement/dto/create-measurement.dto.ts
import { IsNumber, IsDateString, IsOptional, IsString } from 'class-validator';

export class CreateMeasurementDto {
  @IsNumber()
  value!: number;

  @IsDateString()
  date!: string;

  @IsOptional()
  @IsString()
  note?: string;
}