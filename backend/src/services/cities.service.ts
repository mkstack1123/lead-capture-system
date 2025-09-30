import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { City } from '../entities/city.entity';
import { GeoNamesService } from './geonames.service';

@Injectable()
export class CitiesService {
  constructor(
    @InjectRepository(City)
    private citiesRepository: Repository<City>,
    private geoNamesService: GeoNamesService,
  ) {}

  async searchCities(query: string) {
    // First search in local database
    const localCities = await this.citiesRepository
      .createQueryBuilder('city')
      .where('city.name ILIKE :query', { query: `%${query}%` })
      .orderBy('city.population', 'DESC')
      .limit(5)
      .getMany();

    if (localCities.length >= 5) {
      return localCities;
    }

    // If not enough results, search GeoNames API
    const geoNamesCities = await this.geoNamesService.searchCities(query);
    
    // Convert GeoNames results to our format and save new cities
    const newCities: City[] = [];
    for (const geoNamesCity of geoNamesCities) {
      let city = await this.citiesRepository.findOne({
        where: { geoname_id: geoNamesCity.geonameId },
      });

      if (!city) {
        city = this.citiesRepository.create({
          geoname_id: geoNamesCity.geonameId,
          name: geoNamesCity.name,
          country_code: geoNamesCity.countryCode,
          admin_code1: geoNamesCity.adminCode1,
          admin_code2: geoNamesCity.adminCode2,
          latitude: geoNamesCity.lat,
          longitude: geoNamesCity.lng,
          population: geoNamesCity.population,
        });

        city = await this.citiesRepository.save(city);
      }

      newCities.push(city);
    }

    // Combine and deduplicate results by city name
    const allCities = [...localCities, ...newCities];
    const uniqueCities = allCities.filter((city, index, self) => 
      index === self.findIndex(c => c.name === city.name)
    );
    
    return uniqueCities.slice(0, 10);
  }

}