import {
  Controller,
  Post,
  Get,
  Patch,
  Delete,
  Body,
  Param,
  Query,
  ParseIntPipe,
} from '@nestjs/common';
import { MeasurementService } from './measurement.service';
import { CreateMeasurementDto } from './dto/create-measurement.dto';
import { UpdateMeasurementDto } from './dto/update-measurement.dto';

@Controller('measurements')
export class MeasurementController {
  constructor(private readonly service: MeasurementService) {}

  // Manual entry
  @Post('sensor/:sensorId')
  create(
    @Param('sensorId', ParseIntPipe) sensorId: number,
    @Body() dto: CreateMeasurementDto,
  ) {
    return this.service.create(sensorId, dto);
  }

  // Get all measurements
  @Get('sensor/:sensorId')
  findBySensor(
    @Param('sensorId', ParseIntPipe) sensorId: number,
    @Query('from') from?: string,
    @Query('to') to?: string,
  ) {
    return this.service.findBySensor(sensorId, from, to);
  }

  // Update manual entry
  @Patch(':id')
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdateMeasurementDto,
  ) {
    return this.service.update(id, dto);
  }

  @Delete(':id')
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.service.remove(id);
  }
}