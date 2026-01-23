import { Injectable } from '@nestjs/common';
import { CreateAttachmentDto } from './dto/create-attachment.dto';
import { UpdateAttachmentDto } from './dto/update-attachment.dto';
import { PrismaService } from 'src/prisma/prisma.service';
import { Attachment } from '@prisma/client';

@Injectable()
export class AttachmentsService {
  constructor(private prisma: PrismaService) {}

  attachVehicle(vehicleId: number, createAttachmentDto: CreateAttachmentDto) {
    const x = {
      ...this.mapType(createAttachmentDto),
      vehicleId: vehicleId,
    };
    this.prisma.attachment.create({ data: x });
  }
  attachProtocol(protocolId: number, createAttachmentDto: CreateAttachmentDto) {
    const x = {
      ...this.mapType(createAttachmentDto),
      protocolId: protocolId,
    };
    this.prisma.attachment.create({ data: x });
  }

  update(id: number, updateAttachmentDto: UpdateAttachmentDto) {
    const update = {
      name: updateAttachmentDto.name,
      attachmentType: updateAttachmentDto.attachmentType,
      data: updateAttachmentDto.data
        ? Uint8Array.from(atob(updateAttachmentDto.data), (c) =>
            c.charCodeAt(0),
          )
        : undefined,
    };
    this.prisma.attachment.update({ where: { id: id }, data: update });
  }

  remove(id: number) {
    this.prisma.attachment.delete({ where: { id: id } });
  }

  private mapType(
    dto: CreateAttachmentDto,
  ): Omit<Attachment, 'id' | 'vehicleId' | 'protocolId'> {
    return {
      name: dto.name,
      attachmentType: dto.attachmentType,
      // https://stackoverflow.com/a/41106346
      data: Uint8Array.from(atob(dto.data), (c) => c.charCodeAt(0)),
    };
  }

  find(id: number) {
    return this.prisma.attachment.findUniqueOrThrow({ where: { id: id } });
  }
}
