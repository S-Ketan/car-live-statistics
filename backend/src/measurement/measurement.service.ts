import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from 'src/prisma/prisma.service';
import { CreateMeasurementDto } from './dto/create-measurement.dto';
import { UpdateMeasurementDto } from './dto/update-measurement.dto';

@Injectable()
export class MeasurementService {
  constructor(private prisma: PrismaService) {}

  async create(sensorId: number, dto: CreateMeasurementDto) {
    const sensor = await this.prisma.sensor.findUnique({
      where: { id: sensorId },
    });
    if (!sensor) throw new NotFoundException('Sensor not found');

    return this.prisma.measurement.create({
      data: {
        ...dto,
        sensorId,
      },
      include: {
        sensor: {
          select: { name: true, unit: true, vehicle: { select: { name: true } } },
        },
      },
    });
  }

  async findBySensor(sensorId: number, from?: string, to?: string) {
    const where: any = { sensorId };
    if (from || to) {
      where.date = {};
      if (from) where.date.gte = new Date(from);
      if (to) where.date.lte = new Date(to);
    }

    return this.prisma.measurement.findMany({
      where,
      orderBy: { date: 'asc' },
      include: {
        sensor: { select: { name: true, unit: true } },
      },
    });
  }

  async update(id: number, dto: UpdateMeasurementDto) {
    await this.getOne(id); // throws if not exists
    return this.prisma.measurement.update({
      where: { id },
      data: dto,
    });
  }

  async remove(id: number) {
    await this.getOne(id);
    return this.prisma.measurement.delete({ where: { id } });
  }

  private async getOne(id: number) {
    const measurement = await this.prisma.measurement.findUnique({ where: { id } });
    if (!measurement) throw new NotFoundException('Measurement not found');
    return measurement;
  }
}