import { Injectable } from '@nestjs/common';
import { CreateProtocolDto } from './dto/create-protocol.dto';
import { UpdateProtocolDto } from './dto/update-protocol.dto';
import { PrismaService } from 'src/prisma/prisma.service';

@Injectable()
export class ProtocolsService {
  constructor(private prismaService: PrismaService) {}

  create(dto: CreateProtocolDto) {
    return this.prismaService.protocol.create({
      data: dto,
    });
  }

  findAll() {
    return this.prismaService.protocol.findMany();
  }

  findOne(id: number) {
    return this.prismaService.protocol.findUniqueOrThrow({ where: { id: id } });
  }

  update(id: number, updateProtocolDto: UpdateProtocolDto) {
    return this.prismaService.protocol.update({
      where: { id: id },
      data: updateProtocolDto,
    });
  }

  remove(id: number) {
    this.prismaService.protocol.delete({ where: { id: id } });
  }
}
