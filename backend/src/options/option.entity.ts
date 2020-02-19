import {
  Column,
  Entity,
  PrimaryGeneratedColumn,
  ManyToOne,
  JoinColumn
} from 'typeorm';
import { Ring } from '../rings/ring.entity';

@Entity()
export class Option {
  @PrimaryGeneratedColumn()
  id: number;

  @Column('varchar', { length: 250 })
  strictName: string;

  @Column('varchar', { length: 250 })
  friendlyName: string;

  @Column('varchar', { length: 250, nullable: true })
  key: string;

  @Column('int', { default: 0, unsigned: true })
  position: number;

  @ManyToOne(
    (type) => Ring,
    (ring) => ring.options
  )
  ring: Ring;
}
