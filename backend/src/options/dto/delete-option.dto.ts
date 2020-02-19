import { IsInt, Min } from 'class-validator';

export class DeleteOptionDto {
  @IsInt()
  @Min(1)
  id: number;
}
