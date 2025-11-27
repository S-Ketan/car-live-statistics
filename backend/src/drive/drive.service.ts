import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateDriveDto } from './dto/create-drive.dto';
import { UpdateDriveDto } from './dto/update-drive.dto';

@Injectable()
export class DriveService {
  constructor(private prisma: PrismaService) {}

  create(dto: CreateDriveDto) {
    return this.prisma.drive.create({
      data: {
        track: dto.track,
        startTime: new Date(dto.startTime),
        endTime: new Date(dto.endTime),
        conditions: dto.conditions ?? {},
        vehicleId: dto.vehicleId,
        userId: dto.userId,
      },
    });
  }

  // list drives, filterable
  findAll(params: {
    userId?: number;
    vehicleId?: number;
    from?: Date;
    to?: Date;
  }) {
    const { userId, vehicleId, from, to } = params;

    return this.prisma.drive.findMany({
      where: {
        userId,
        vehicleId,
        startTime: from || to
          ? {
              gte: from,
              lte: to,
            }
          : undefined,
      },
      orderBy: { startTime: 'desc' },
    });
  }

  async findOne(id: number) {
    const drive = await this.prisma.drive.findUnique({
      where: { id },
    });

    if (!drive) {
      throw new NotFoundException('Drive not found');
    }
    return drive;
  }

  // Drive + measurements in time range
  async findWithMeasurements(id: number, from?: Date, to?: Date) {
    // 1) get drive
    const drive = await this.prisma.drive.findUnique({
      where: { id },
    });

    if (!drive) {
      throw new NotFoundException('Drive not found');
    }

    // 2) all sensors for that vehicle
    const sensors = await this.prisma.sensor.findMany({
      where: { vehicleId: drive.vehicleId },
      select: { id: true },
    });

    const sensorIds = sensors.map((s: { id: number }) => s.id);


    // 3) measurements in time range
    const measurements = await this.prisma.measurement.findMany({
      where: {
        sensorId: { in: sensorIds },
        date: from || to
          ? {
              gte: from ?? drive.startTime,
              lte: to ?? drive.endTime,
            }
          : {
              gte: drive.startTime,
              lte: drive.endTime,
            },
      },
      orderBy: { date: 'asc' },
    });

    return {
      drive,
      measurements,
    };
  }

  // grouping example
  groupByVehicle() {
    return this.prisma.drive.groupBy({
      by: ['vehicleId'],
      _count: { _all: true },
      _min: { startTime: true },
      _max: { endTime: true },
    });
  }

  update(id: number, dto: UpdateDriveDto) {
    return this.prisma.drive.update({
      where: { id },
      data: {
        ...dto,
        startTime: dto.startTime ? new Date(dto.startTime) : undefined,
        endTime: dto.endTime ? new Date(dto.endTime) : undefined,
      },
    });
  }

  remove(id: number) {
    return this.prisma.drive.delete({
      where: { id },
    });
  }
}
