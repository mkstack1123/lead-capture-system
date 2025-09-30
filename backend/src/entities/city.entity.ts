import { Entity, PrimaryGeneratedColumn, Column, OneToMany, CreateDateColumn, UpdateDateColumn } from 'typeorm';
import { BrokerOffice } from './broker-office.entity';
import { Lead } from './lead.entity';

@Entity('cities')
export class City {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ unique: true })
  geoname_id: number;

  @Column()
  name: string;

  @Column({ length: 2 })
  country_code: string;

  @Column({ length: 20, nullable: true })
  admin_code1: string;

  @Column({ length: 80, nullable: true })
  admin_code2: string;

  @Column({ type: 'decimal', precision: 10, scale: 8 })
  latitude: number;

  @Column({ type: 'decimal', precision: 11, scale: 8 })
  longitude: number;

  @Column({ nullable: true })
  population: number;

  @OneToMany(() => BrokerOffice, brokerOffice => brokerOffice.city)
  broker_offices: BrokerOffice[];

  @OneToMany(() => Lead, lead => lead.city)
  leads: Lead[];

  @CreateDateColumn()
  created_at: Date;

  @UpdateDateColumn()
  updated_at: Date;
}