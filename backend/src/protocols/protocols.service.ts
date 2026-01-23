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
    return this.prismaService.protocol.findMany({
      include: { User: { select: { name: true, id: true } } },
      orderBy: { date: 'desc' },
    });
  }

  findOne(id: number) {
    return this.prismaService.protocol.findUnique({
      where: { id: id },
      include: {
        User: { select: { name: true, id: true } },
        attachments: { select: { attachmentType: true, id: true, name: true } },
      },
    });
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

  async duplicate(id: number) {
    let old = await this.prismaService.protocol.findUniqueOrThrow({
      where: { id: id },
    });
    old.data.data.forEach((element) => {
      switch (element.type) {
        case 'checkBox': {
          element.checked = false;
          break;
        }
        case 'number': {
          element.value = undefined;
          break;
        }
        case 'text': {
          element.value = '';
          break;
        }
      }
    });
    old.data.comment += '_COPY'
    return this.prismaService.protocol.create({
      data: {
        date: old.date,
        data: old.data,
        userId: old.userId,
      },
    });
  }
}
