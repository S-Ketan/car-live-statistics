import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  Copy,
  ParseIntPipe,
  HttpException,
  HttpStatus,
  Logger,
  UseGuards,
} from '@nestjs/common';
import { ProtocolsService } from './protocols.service';
import { CreateProtocolDto } from './dto/create-protocol.dto';
import { UpdateProtocolDto } from './dto/update-protocol.dto';
import { JwtAuthGuard } from 'src/auth/guards/jwt-auth.guard';

@UseGuards(JwtAuthGuard)
@Controller('protocols')
export class ProtocolsController {
  constructor(private readonly protocolsService: ProtocolsService) {}

  @Post()
  create(@Body() createProtocolDto: CreateProtocolDto) {
    return this.protocolsService.create(createProtocolDto);
  }
  @Copy(':id')
  duplicate(@Param('id', ParseIntPipe) id: number) {
    return this.protocolsService.duplicate(+id);
  }

  @Get()
  findAll() {
    return this.protocolsService.findAll();
  }

  @Get(':id')
  async findOne(@Param('id', ParseIntPipe) id: number) {
    const res = await this.protocolsService.findOne(+id);
    if (!res) {
      throw new HttpException('not found', HttpStatus.NOT_FOUND)
    }
    return res;
  }

  @Patch(':id')
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body() updateProtocolDto: UpdateProtocolDto,
  ) {
    return this.protocolsService.update(+id, updateProtocolDto);
  }

  @Delete(':id')
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.protocolsService.remove(+id);
  }
}
