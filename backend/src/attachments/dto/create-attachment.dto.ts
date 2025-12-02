import { IsBase64, IsNumber, IsString } from 'class-validator';

export class CreateAttachmentDto {
  @IsBase64()
  data!: string;
  @IsString()
  name!: string;
  @IsString()
  attachementType!: string;
}
