import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { CitiesController } from '../controllers/cities.controller';
import { CitiesService } from '../services/cities.service';
import { GeoNamesService } from '../services/geonames.service';
import { City } from '../entities/city.entity';

@Module({
  imports: [TypeOrmModule.forFeature([City])],
  controllers: [CitiesController],
  providers: [CitiesService, GeoNamesService],
  exports: [CitiesService],
})
export class CitiesModule {}