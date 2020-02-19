import { Entity, Column, PrimaryGeneratedColumn, OneToMany } from 'typeorm';
import { Option } from '../options/option.entity';

@Entity()
export class Ring {
  @PrimaryGeneratedColumn()
  id: number;

  @Column('varchar', { length: 250 })
  strictName: string;

  @Column('varchar', { length: 250 })
  friendlyName: string;

  @Column({ default: false })
  isFinished: boolean;

  @OneToMany(
    (type) => Option,
    (option) => option.ring
  )
  options: Option[];
}
