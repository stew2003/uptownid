import {
  Resolver,
  Query,
  Args,
  Mutation,
  ResolveProperty,
  Parent
} from '@nestjs/graphql';
import { RingsService } from './rings.service';
import { CreateRingDto } from './dto/create-ring.dto';
import { DeleteRingDto } from './dto/delete-ring.dto';
import { EditRingDto } from './dto/edit-ring.dto';
import { OptionsService } from '../options/options.service';
import { Ring } from './ring.entity';

@Resolver('Ring')
export class RingsResolver {
  constructor(
    private readonly ringService: RingsService,
    private readonly optionService: OptionsService
  ) {}

  @Query('rings')
  async getRings(@Args('all') all: boolean = false) {
    return this.ringService.find(all);
  }

  @Query('ring')
  async getRing(@Args('rid') rid: number) {
    return this.ringService.findOne(rid);
  }

  @Mutation()
  async createRing(@Args() createRingDto: CreateRingDto) {
    return this.ringService.create(createRingDto);
  }

  @Mutation()
  async deleteRing(@Args() deleteRingDto: DeleteRingDto) {
    return this.ringService.delete(deleteRingDto);
  }

  @Mutation()
  async editRing(@Args() editRingDto: EditRingDto) {
    return this.ringService.edit(editRingDto);
  }

  @ResolveProperty('options')
  async options(@Parent() ring: Ring) {
    return this.optionService.findByRing(ring.id);
  }
}
