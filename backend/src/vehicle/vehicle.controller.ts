import {
  Controller,
  Get,
  Param,
  Query,
  ParseIntPipe,
} from '@nestjs/common';
import { VehicleService } from './vehicle.service';

@Controller('vehicles')
export class VehicleController {
  constructor(private readonly vehicleService: VehicleService) {}

  @Get()
  findAll() {
    return this.vehicleService.findAll();
  }

  @Get(':id/dashboard')
  getVehicleDashboard(
    @Param('id', ParseIntPipe) id: number,
    @Query('period') period: 'month' | 'year' = 'month',
  ) {
    return this.vehicleService.getDashboard(id, period);
  }
}
