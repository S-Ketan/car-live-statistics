import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateSensorDto } from './dto/create-sensor.dto';
import { UpdateSensorDto } from './dto/update-sensor.dto';


@Injectable()
export class SensorService {
    constructor(private prisma: PrismaService) {}
    create(dto: CreateSensorDto) {
    return this.prisma.sensor.create({ data: dto });
  }
  findAll(vehicleId?: number) {
    return this.prisma.sensor.findMany({
      where: vehicleId ? { vehicleId } : undefined,
      include: { vehicle: { select: { name: true } } },
    });
  }
  findOne(id: number) {
    return this.prisma.sensor.findUniqueOrThrow({
      where: { id },
      include: { measurement: { orderBy: { date: 'desc' } } },
    });
  }
  update(id: number, dto: UpdateSensorDto) {
    return this.prisma.sensor.update({ where: { id }, data: dto });
  }
  remove(id: number) {
    return this.prisma.sensor.delete({ where: { id } });
  }
}
