import { IsString, IsNotEmpty, IsInt, Min } from 'class-validator';

export class CreateOptionDto {
  @IsString()
  @IsNotEmpty()
  friendlyName: string;

  @IsInt()
  @Min(1)
  ringId: number;
}
