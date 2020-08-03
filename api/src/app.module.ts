import { Module } from '@nestjs/common';

import { ConfigModule, ConfigService } from '@nestjs/config';
import configuration from './config/configuration';

import {TypeOrmModule } from '@nestjs/typeorm'

import { AdminsModule } from './admins/admins.module';

@Module({
  imports: [ConfigModule.forRoot({ load: [configuration] }), TypeOrmModule.forRootAsync({
    imports: [ConfigModule],
    useFactory: (configService: ConfigService) => configService.get('database'),
    inject: [ConfigService]
  }), AdminsModule],
})
export class AppModule {}
