import { Module } from '@nestjs/common';
import { ProtocolsService } from './protocols.service';
import { ProtocolsController } from './protocols.controller';
import { PrismaModule } from 'src/prisma/prisma.module';

@Module({
  controllers: [ProtocolsController],
  providers: [ProtocolsService],
  imports: [PrismaModule],
})
export class ProtocolsModule {}
