import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from 'src/prisma/prisma.service';
import { CreateVehicleDto } from './dto/create-vehicle.dto';
import { UpdateVehicleDto } from './dto/update-vehicle.dto';

@Injectable()
export class VehicleService {
  constructor(private prisma: PrismaService) {}

  findAll() {
    return this.prisma.vehicle.findMany({
      include: {
        attachments: true,
        sensors: true,
        drives: true,
      },
    });
  }

  async findOne(id: number) {
    const vehicle = await this.prisma.vehicle.findUnique({
      where: { id },
      include: {
        attachments: true,
        sensors: true,
        drives: true,
      },
    });

    if (!vehicle) throw new NotFoundException('Vehicle not found');
    return vehicle;
  }

  create(dto: CreateVehicleDto) {
    return this.prisma.vehicle.create({
      data: {
        name: dto.name,
      },
    });
  }

  update(id: number, dto: UpdateVehicleDto) {
    return this.prisma.vehicle.update({
      where: { id },
      data: dto,
    });
  }

  remove(id: number) {
    return this.prisma.vehicle.delete({
      where: { id },
    });
  }

  // neue Daten
  async getDashboard(vehicleId: number, period: 'month' | 'year') {
    const now = new Date();
    const from = new Date();

    if (period === 'month') {
      from.setMonth(now.getMonth() - 1);
    } else {
      from.setFullYear(now.getFullYear() - 1);
    }

    return this.prisma.measurement.findMany({
      where: {
        date: { gte: from },
        sensor: {
          vehicleId,
        },
      },
      include: {
        sensor: true,
      },
      orderBy: {
        date: 'asc',
      },
    });
  }
}
