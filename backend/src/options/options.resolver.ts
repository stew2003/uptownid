import {
  Resolver,
  Query,
  Args,
  Parent,
  Mutation,
  ResolveProperty
} from '@nestjs/graphql';
import { OptionsService } from './options.service';
import { CreateOptionDto } from './dto/create-option.dto';
import { EditOptionDto } from './dto/edit-option.dto';
import { DeleteOptionDto } from './dto/delete-option.dto';

@Resolver('Options')
export class OptionsResolver {
  constructor(private readonly optionService: OptionsService) {}

  @Query('options')
  async getOptions(@Args('ringId') ringId: number) {
    if (ringId) {
      return this.optionService.findByRing(ringId);
    } else {
      return this.optionService.find();
    }
  }

  @Query('option')
  async getOption(@Args('id') id: number) {
    return this.optionService.findOne(id);
  }

  @Mutation()
  async createOption(@Args() createRingDto: CreateOptionDto) {
    return this.optionService.create(createRingDto);
  }

  @Mutation()
  async editOption(@Args() editOptionDto: EditOptionDto) {
    return this.optionService.edit(editOptionDto);
  }

  @Mutation()
  async deleteOption(@Args() deleteOptionDto: DeleteOptionDto) {
    return this.optionService.delete(deleteOptionDto);
  }
}
