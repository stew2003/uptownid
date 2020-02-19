import { IsInt, Min } from 'class-validator';

export class DeleteRingDto {
  @IsInt()
  @Min(1)
  id: number;
}
