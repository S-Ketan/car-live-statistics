import { Module } from '@nestjs/common';
import { AttachmentsService } from './attachments.service';
import { AttachmentsController } from './attachments.controller';
import { PrismaModule } from 'src/prisma/prisma.module';

@Module({
  controllers: [AttachmentsController],
  providers: [AttachmentsService],
  imports: [PrismaModule],
})
export class AttachmentsModule {}
