import { IsString, IsNotEmpty } from 'class-validator';

export class CreateRingDto {
  @IsString()
  @IsNotEmpty()
  friendlyName: string;
}
