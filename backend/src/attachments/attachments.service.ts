import { Injectable } from '@nestjs/common';
import { CreateAttachmentDto } from './dto/create-attachment.dto';
import { UpdateAttachmentDto } from './dto/update-attachment.dto';
import { PrismaService } from 'src/prisma/prisma.service';
import { Attachement } from '@prisma/client';

@Injectable()
export class AttachmentsService {
  constructor(private prisma: PrismaService) {}

  attachVehicle(vehicleId: number, createAttachmentDto: CreateAttachmentDto) {
    const x = {
      ...this.mapType(createAttachmentDto),
      vehicleId: vehicleId,
    };
    this.prisma.attachement.create({ data: x });
  }
  attachProtocol(protocolId: number, createAttachmentDto: CreateAttachmentDto) {
    const x = {
      ...this.mapType(createAttachmentDto),
      protocolId: protocolId,
    };
    this.prisma.attachement.create({ data: x });
  }

  update(id: number, updateAttachmentDto: UpdateAttachmentDto) {
    const update = {
      name: updateAttachmentDto.name,
      attachementType: updateAttachmentDto.attachementType,
      data: updateAttachmentDto.data
        ? Uint8Array.from(atob(updateAttachmentDto.data), (c) =>
            c.charCodeAt(0),
          )
        : undefined,
    };
    this.prisma.attachement.update({ where: { id: id }, data: update });
  }

  remove(id: number) {
    this.prisma.attachement.delete({ where: { id: id } });
  }

  private mapType(
    dto: CreateAttachmentDto,
  ): Omit<Attachement, 'id' | 'vehicleId' | 'protocolId'> {
    return {
      name: dto.name,
      attachementType: dto.attachementType,
      // https://stackoverflow.com/a/41106346
      data: Uint8Array.from(atob(dto.data), (c) => c.charCodeAt(0)),
    };
  }
}
