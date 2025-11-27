// backend/src/drive/drive.controller.ts
import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  Query,
} from '@nestjs/common';
import { DriveService } from './drive.service';
import { CreateDriveDto } from './dto/create-drive.dto';
import { UpdateDriveDto } from './dto/update-drive.dto';

@Controller('drives')
export class DriveController {
  constructor(private readonly driveService: DriveService) {}

  @Post()
  create(@Body() dto: CreateDriveDto) {
    return this.driveService.create(dto);
  }

  // /drives?userId=1&vehicleId=2&from=2025-01-01&to=2025-01-31
  @Get()
  findAll(
    @Query('userId') userId?: string,
    @Query('vehicleId') vehicleId?: string,
    @Query('from') from?: string,
    @Query('to') to?: string,
  ) {
    return this.driveService.findAll({
      userId: userId ? Number(userId) : undefined,
      vehicleId: vehicleId ? Number(vehicleId) : undefined,
      from: from ? new Date(from) : undefined,
      to: to ? new Date(to) : undefined,
    });
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.driveService.findOne(+id);
  }

  // /drives/:id/measurements?from=...&to=...
  @Get(':id/measurements')
  findWithMeasurements(
    @Param('id') id: string,
    @Query('from') from?: string,
    @Query('to') to?: string,
  ) {
    return this.driveService.findWithMeasurements(
      +id,
      from ? new Date(from) : undefined,
      to ? new Date(to) : undefined,
    );
  }

  // grouping API: drives per vehicle
  @Get('group/by-vehicle')
  groupByVehicle() {
    return this.driveService.groupByVehicle();
  }

  @Patch(':id')
  update(@Param('id') id: string, @Body() dto: UpdateDriveDto) {
    return this.driveService.update(+id, dto);
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.driveService.remove(+id);
  }
}
