import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { RingsService } from './rings.service';
import { RingsResolver } from './rings.resolver';
import { Ring } from './ring.entity';
import { OptionsModule } from '../options/options.module';

@Module({
  imports: [ConfigModule, TypeOrmModule.forFeature([Ring]), OptionsModule],
  providers: [RingsService, RingsResolver],
  exports: [RingsService]
})
export class RingsModule {}
