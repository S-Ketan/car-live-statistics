import {
  Controller,
  Get, Post, Patch, Delete,
  Param, Body, Query,
  ParseIntPipe,
} from '@nestjs/common';
import { SensorService } from './sensor.service';
import { CreateSensorDto } from './dto/create-sensor.dto';
import { UpdateSensorDto } from './dto/update-sensor.dto';


@Controller('sensor')
export class SensorController {
    constructor(private readonly sensorService: SensorService) {}
    @Post()  // POST /sensors
  create(@Body() dto: CreateSensorDto) {
    return this.sensorService.create(dto);
  }

  @Get()  // GET /sensors?vehicleId=1
  findAll(@Query('vehicleId') vehicleId?: string) {
    return this.sensorService.findAll(vehicleId ? +vehicleId : undefined);
  }

  @Get(':id')  // GET /sensors/5
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.sensorService.findOne(id);
  }

  @Patch(':id')  // PATCH /sensors/5
  update(@Param('id', ParseIntPipe) id: number, @Body() dto: UpdateSensorDto) {
    return this.sensorService.update(id, dto);
  }

  @Delete(':id')  // DELETE /sensors/5
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.sensorService.remove(id);
  }

}
