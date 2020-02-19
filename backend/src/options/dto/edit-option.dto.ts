import {
  IsBoolean,
  IsString,
  IsNotEmpty,
  IsInt,
  Min,
  ValidateNested
} from 'class-validator';

class EditOptionInput {
  @IsString()
  @IsNotEmpty()
  friendlyName: string;

  @IsString()
  @IsNotEmpty()
  key: string;

  @IsInt()
  @Min(0)
  position: number;

  @IsInt()
  @Min(1)
  ringId: number;
}

// tslint:disable-next-line: max-classes-per-file
export class EditOptionDto {
  @IsInt()
  @Min(1)
  id: number;

  @ValidateNested()
  input: EditOptionInput;
}
