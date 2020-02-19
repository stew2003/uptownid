import {
  IsBoolean,
  IsString,
  IsNotEmpty,
  IsInt,
  Min,
  ValidateNested
} from 'class-validator';

class EditRingInput {
  @IsString()
  @IsNotEmpty()
  friendlyName: string;

  @IsBoolean()
  isFinished: boolean;
}

// tslint:disable-next-line: max-classes-per-file
export class EditRingDto {
  @IsInt()
  @Min(1)
  id: number;

  @ValidateNested()
  input: EditRingInput;
}
