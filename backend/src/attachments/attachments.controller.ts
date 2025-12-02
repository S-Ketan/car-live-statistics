import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
} from '@nestjs/common';
import { AttachmentsService } from './attachments.service';
import { CreateAttachmentDto } from './dto/create-attachment.dto';
import { UpdateAttachmentDto } from './dto/update-attachment.dto';

@Controller('attachments')
export class AttachmentsController {
  constructor(private readonly attachmentsService: AttachmentsService) {}

  @Post('/vehicle/:id')
  attachVehicle(
    @Param('id') vehicleId: number,
    @Body() createAttachmentDto: CreateAttachmentDto,
  ) {
    return this.attachmentsService.attachVehicle(
      vehicleId,
      createAttachmentDto,
    );
  }

  @Post('/protocol/:id')
  attachProtocol(
    @Param('id') protocolId: number,
    @Body() createAttachmentDto: CreateAttachmentDto,
  ) {
    return this.attachmentsService.attachProtocol(
      protocolId,
      createAttachmentDto,
    );
  }

  @Patch(':id')
  update(
    @Param('id') id: string,
    @Body() updateAttachmentDto: UpdateAttachmentDto,
  ) {
    return this.attachmentsService.update(+id, updateAttachmentDto);
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.attachmentsService.remove(+id);
  }
}
