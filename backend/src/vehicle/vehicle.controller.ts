import {
  Controller,
  Get,
  Param,
  Query,
  ParseIntPipe,
  UseGuards,
} from '@nestjs/common';
import { JwtAuthGuard } from 'src/auth/guards/jwt-auth.guard';
import { VehicleService } from './vehicle.service';

@UseGuards(JwtAuthGuard)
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
