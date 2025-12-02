
import { Injectable, NotFoundException } from '@nestjs/common';
import { CreateVehicleDto } from './dto/create-vehicle.dto';
import { UpdateVehicleDto } from './dto/update-vehicle.dto';

@Injectable()
export class VehicleService {
  private vehicles = [];
  private idCounter = 1;

  create(dto: CreateVehicleDto) {
    const newVehicle = {
      id: this.idCounter++,
      name: dto.name,
      attachments: [],
      sensors: [],
      drives: [],
    };

    this.vehicles.push(newVehicle);
    return newVehicle;
  }

  findAll() {
    return this.vehicles;
  }

  findOne(id: number) {
    const vehicle = this.vehicles.find((v) => v.id === id);
    if (!vehicle) {
      throw new NotFoundException(`Vehicle with ID ${id} not found`);
    }
    return vehicle;
  }

  update(id: number, dto: UpdateVehicleDto) {
    const vehicle = this.findOne(id);
    Object.assign(vehicle, dto);
    return vehicle;
  }

  remove(id: number) {
    const index = this.vehicles.findIndex((v) => v.id === id);
    if (index === -1) {
      throw new NotFoundException(`Vehicle with ID ${id} not found`);
    }

    this.vehicles.splice(index, 1);
    return { deleted: true };
  }
}