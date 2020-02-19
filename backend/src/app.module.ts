import { Module } from '@nestjs/common';
import { GraphQLModule } from '@nestjs/graphql';
import { TypeOrmModule } from '@nestjs/typeorm';
import { RingsModule } from './rings/rings.module';
import { Ring } from './rings/ring.entity';
import { OptionsModule } from './options/options.module';
import { Option } from './options/option.entity';
import { Upload } from './shared/scalars/upload.scalar';

@Module({
  imports: [
    Upload,
    GraphQLModule.forRoot({
      typePaths: ['./**/*.graphql'],
      uploads: {
        maxFieldSize: 10000000, // 10MB
        maxFiles: 1
      }
    }),
    TypeOrmModule.forRoot({
      type: 'mysql',
      host: process.env.MYSQL_HOST_IP,
      port: 3306,
      username: process.env.MYSQL_USER,
      password: process.env.MYSQL_PASSWORD,
      database: process.env.MYSQL_DATABASE,
      entities: [Ring, Option],
      synchronize: true
    }),
    RingsModule,
    OptionsModule
  ]
})
export class AppModule {}
