import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { LeadsController } from '../controllers/leads.controller';
import { LeadsService } from '../services/leads.service';
import { CitiesService } from '../services/cities.service';
import { GeoNamesService } from '../services/geonames.service';
import { Lead } from '../entities/lead.entity';
import { City } from '../entities/city.entity';
import { BrokerOffice } from '../entities/broker-office.entity';

@Module({
  imports: [TypeOrmModule.forFeature([Lead, City, BrokerOffice])],
  controllers: [LeadsController],
  providers: [LeadsService, CitiesService, GeoNamesService],
  exports: [LeadsService],
})
export class LeadsModule {}