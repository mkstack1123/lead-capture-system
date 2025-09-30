import { Entity, PrimaryGeneratedColumn, Column, ManyToOne, JoinColumn, CreateDateColumn, UpdateDateColumn } from 'typeorm';
import { City } from './city.entity';
import { BrokerOffice } from './broker-office.entity';

@Entity('leads')
export class Lead {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  full_name: string;

  @Column({ length: 20 })
  phone: string;

  @Column()
  email: string;

  @Column({ nullable: true })
  city_id: number;

  @ManyToOne(() => City, city => city.leads)
  @JoinColumn({ name: 'city_id' })
  city: City;

  @Column({ type: 'text', nullable: true })
  comment: string;

  @Column({ nullable: true })
  broker_office_id?: number;

  @ManyToOne(() => BrokerOffice, brokerOffice => brokerOffice.leads)
  @JoinColumn({ name: 'broker_office_id' })
  broker_office: BrokerOffice;

  @Column({ default: 'pending' })
  status: string;

  @CreateDateColumn()
  created_at: Date;

  @UpdateDateColumn()
  updated_at: Date;
}