import { Allow, IsDateString, IsNumber } from 'class-validator';

export class CreateProtocolDto {
  @Allow()
  data!: PrismaJson.ProtocolData;
  @IsDateString()
  date!: string;
  @IsNumber()
  userId!: number;
}
