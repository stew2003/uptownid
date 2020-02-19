import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Ring } from './ring.entity';
import { CreateRingDto } from './dto/create-ring.dto';
import { DeleteRingDto } from './dto/delete-ring.dto';
import { EditRingDto } from './dto/edit-ring.dto';
import { toStrictName } from '../shared/utils/strictName';

@Injectable()
export class RingsService {
  constructor(
    @InjectRepository(Ring)
    private readonly ringRepository: Repository<Ring>
  ) {}

  // Find all rings. If all is false, find just the finished rings
  async find(all: boolean): Promise<Ring[]> {
    return this.ringRepository.find(
      all ? null : { where: { isFinished: true } }
    );
  }

  // Find one ring by its id.
  async findOne(id: number): Promise<Ring> {
    return this.ringRepository.findOne(id);
  }

  // Create a new ring
  async create(createRingDto: CreateRingDto): Promise<Ring> {
    const createdRing = this.ringRepository.create({
      strictName: toStrictName(createRingDto.friendlyName),
      friendlyName: createRingDto.friendlyName
    });
    return this.ringRepository.save(createdRing);
  }

  // Edit an existing ring
  async edit(editRingDto: EditRingDto): Promise<Ring> {
    await this.ringRepository.update(editRingDto.id, {
      friendlyName: editRingDto.input.friendlyName,
      strictName: toStrictName(editRingDto.input.friendlyName),
      isFinished: editRingDto.input.isFinished
    });
    return this.findOne(editRingDto.id);
  }

  // Delete an existing ring
  async delete(deleteRingDto: DeleteRingDto): Promise<Ring> {
    const deletedRing = await this.findOne(deleteRingDto.id);
    await this.ringRepository.delete(deleteRingDto.id);
    return deletedRing;
  }
}
