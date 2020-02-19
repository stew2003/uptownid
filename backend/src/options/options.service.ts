import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Option } from './option.entity';
import { CreateOptionDto } from './dto/create-option.dto';
import { EditOptionDto } from './dto/edit-option.dto';
import { DeleteOptionDto } from './dto/delete-option.dto';
import { toStrictName } from '../shared/utils/strictName';

@Injectable()
export class OptionsService {
  constructor(
    @InjectRepository(Option)
    private readonly optionRepository: Repository<Option>
  ) {}

  // Find all options
  async find(): Promise<Option[]> {
    return this.optionRepository.find();
  }

  // Find an option by id
  async findOne(id: number): Promise<Option> {
    return this.optionRepository.findOne(id);
  }

  // Find all the options related to a ring
  async findByRing(ringId: number): Promise<Option[]> {
    return this.optionRepository.find({ ring: { id: ringId } });
  }

  // Create a new option
  async create(createOptionDto: CreateOptionDto): Promise<Option> {
    const createdOption = this.optionRepository.create({
      strictName: toStrictName(createOptionDto.friendlyName),
      friendlyName: createOptionDto.friendlyName,
      ring: { id: createOptionDto.ringId }
    });
    return this.optionRepository.save(createdOption);
  }

  // Edit an existing option
  async edit(editOptionDto: EditOptionDto): Promise<Option> {
    await this.optionRepository.update(editOptionDto.id, {
      friendlyName: editOptionDto.input.friendlyName,
      strictName: toStrictName(editOptionDto.input.friendlyName),
      key: editOptionDto.input.key,
      position: editOptionDto.input.position,
      ring: { id: editOptionDto.input.ringId }
    });
    return this.findOne(editOptionDto.id);
  }

  // Edit only the key of an existing option
  async editPath(id: number, key: string): Promise<Option> {
    await this.optionRepository.update(id, { key });
    return this.findOne(id);
  }

  // Delete an exisiting option
  async delete(deleteOptionDto: DeleteOptionDto): Promise<Option> {
    const deletedOption = this.findOne(deleteOptionDto.id);
    await this.optionRepository.delete(deleteOptionDto.id);
    return deletedOption;
  }
}
