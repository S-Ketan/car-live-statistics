import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from 'src/prisma/prisma.service';

@Injectable()
export class SensorService {
  constructor(private prisma: PrismaService) {}

  async create(dto: any) {
    return this.prisma.sensor.create({ data: dto });
  }

  async findAll(vehicleId?: number) {
    return this.prisma.sensor.findMany({
      where: vehicleId ? { vehicleId } : undefined,
      include: { vehicle: { select: { name: true } } },
    });
  }

  async findOne(id: number) {
    const sensor = await this.prisma.sensor.findUnique({
      where: { id },
      include: { measurement: { orderBy: { date: 'desc' } } },
    });
    if (!sensor) throw new NotFoundException('Sensor not found');
    return sensor;
  }

  async update(id: number, dto: any) {
    await this.findOne(id); // throws if not exists
    return this.prisma.sensor.update({ where: { id }, data: dto });
  }

  async remove(id: number) {
    await this.findOne(id);
    return this.prisma.sensor.delete({ where: { id } });
  }

  async export(id: number, from?: string, to?: string) {
    const sensor = await this.prisma.sensor.findUnique({
      where: { id },
      select: { name: true, unit: true, vehicle: { select: { name: true } } },
    });
    if (!sensor) throw new NotFoundException('Sensor not found');

    const where: any = { sensorId: id };
    if (from || to) {
      where.date = {};
      if (from) where.date.gte = new Date(from);
      if (to) where.date.lte = new Date(to);
    }

    const measurements = await this.prisma.measurement.findMany({
      where,
      orderBy: { date: 'asc' },
    });

    return {
      sensor: `${sensor.name} [${sensor.unit}]`,
      vehicle: sensor.vehicle.name,
      exportedAt: new Date().toISOString(),
      filter: from || to ? { from, to } : null,
      measurements: measurements.map(m => ({
        timestamp: m.date.toISOString(),
        value: m.value,
      })),
    };
  }
}