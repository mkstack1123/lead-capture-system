import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { CitiesService } from '../services/cities.service';
import { GeoNamesService } from '../services/geonames.service';
import { City } from '../entities/city.entity';
import {
  mockCities,
  mockGeoNamesResponses,
  getMockGeoNamesResponse,
  createMockRepository,
} from './mocks/mock-data-simple';

describe('CitiesService', () => {
  let service: CitiesService;
  let citiesRepository: Repository<City>;
  let geoNamesService: jest.Mocked<GeoNamesService>;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        CitiesService,
        {
          provide: getRepositoryToken(City),
          useValue: createMockRepository(mockCities),
        },
        {
          provide: GeoNamesService,
          useValue: {
            searchCities: jest.fn(),
          },
        },
      ],
    }).compile();

    service = module.get<CitiesService>(CitiesService);
    citiesRepository = module.get<Repository<City>>(getRepositoryToken(City));
    geoNamesService = module.get(GeoNamesService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('searchCities', () => {
    it('should return local cities when enough results found', async () => {
      const query = 'Oslo';
      const mockLocalCities = [mockCities[0], mockCities[1], mockCities[2], mockCities[0], mockCities[1]]; // 5 results

      jest.spyOn(citiesRepository, 'createQueryBuilder').mockReturnValue({
        where: jest.fn().mockReturnThis(),
        orderBy: jest.fn().mockReturnThis(),
        limit: jest.fn().mockReturnThis(),
        getMany: jest.fn().mockResolvedValue(mockLocalCities),
      } as any);

      const result = await service.searchCities(query);

      expect(result).toEqual(mockLocalCities);
      expect(geoNamesService.searchCities).not.toHaveBeenCalled();
    });

    it('should search GeoNames API when not enough local results', async () => {
      const query = 'Bergen';
      const mockLocalCities = [mockCities[0]]; // Only 1 result
      const geoNamesCities = getMockGeoNamesResponse('Bergen');

      jest.spyOn(citiesRepository, 'createQueryBuilder').mockReturnValue({
        where: jest.fn().mockReturnThis(),
        orderBy: jest.fn().mockReturnThis(),
        limit: jest.fn().mockReturnThis(),
        getMany: jest.fn().mockResolvedValue(mockLocalCities),
      } as any);

      jest.spyOn(geoNamesService, 'searchCities').mockResolvedValue(geoNamesCities);
      jest.spyOn(citiesRepository, 'findOne').mockResolvedValue(null);
      jest.spyOn(citiesRepository, 'create').mockReturnValue(mockCities[1] as any);
      jest.spyOn(citiesRepository, 'save').mockResolvedValue(mockCities[1]);

      const result = await service.searchCities(query);

      expect(geoNamesService.searchCities).toHaveBeenCalledWith(query);
      expect(result.length).toBeGreaterThan(1);
    });

    it('should create new city when not found in database', async () => {
      const query = 'Trondheim';
      const mockLocalCities: City[] = [];
      const geoNamesCities = getMockGeoNamesResponse('Trondheim');

      jest.spyOn(citiesRepository, 'createQueryBuilder').mockReturnValue({
        where: jest.fn().mockReturnThis(),
        orderBy: jest.fn().mockReturnThis(),
        limit: jest.fn().mockReturnThis(),
        getMany: jest.fn().mockResolvedValue(mockLocalCities),
      } as any);

      jest.spyOn(geoNamesService, 'searchCities').mockResolvedValue(geoNamesCities);
      jest.spyOn(citiesRepository, 'findOne').mockResolvedValue(null);
      jest.spyOn(citiesRepository, 'create').mockReturnValue(mockCities[2] as any);
      jest.spyOn(citiesRepository, 'save').mockResolvedValue(mockCities[2]);

      const result = await service.searchCities(query);

      expect(citiesRepository.create).toHaveBeenCalled();
      expect(citiesRepository.save).toHaveBeenCalled();
      expect(result.length).toBeGreaterThan(0);
    });

    it('should use existing city when found in database', async () => {
      const query = 'Oslo';
      const mockLocalCities: City[] = [];
      const geoNamesCities = getMockGeoNamesResponse('Oslo');

      jest.spyOn(citiesRepository, 'createQueryBuilder').mockReturnValue({
        where: jest.fn().mockReturnThis(),
        orderBy: jest.fn().mockReturnThis(),
        limit: jest.fn().mockReturnThis(),
        getMany: jest.fn().mockResolvedValue(mockLocalCities),
      } as any);

      jest.spyOn(geoNamesService, 'searchCities').mockResolvedValue(geoNamesCities);
      jest.spyOn(citiesRepository, 'findOne').mockResolvedValue(mockCities[0]);
      jest.spyOn(citiesRepository, 'create').mockReturnValue(mockCities[0] as any);
      jest.spyOn(citiesRepository, 'save').mockResolvedValue(mockCities[0]);

      const result = await service.searchCities(query);

      expect(citiesRepository.create).not.toHaveBeenCalled();
      expect(citiesRepository.save).not.toHaveBeenCalled();
      expect(result.length).toBeGreaterThan(0);
    });

    it('should deduplicate cities by name', async () => {
      const query = 'Oslo';
      const mockLocalCities = [mockCities[0]];
      const geoNamesCities = getMockGeoNamesResponse('Oslo');
      const duplicateCity = { ...mockCities[0], id: 999 }; // Same name, different ID

      jest.spyOn(citiesRepository, 'createQueryBuilder').mockReturnValue({
        where: jest.fn().mockReturnThis(),
        orderBy: jest.fn().mockReturnThis(),
        limit: jest.fn().mockReturnThis(),
        getMany: jest.fn().mockResolvedValue(mockLocalCities),
      } as any);

      jest.spyOn(geoNamesService, 'searchCities').mockResolvedValue(geoNamesCities);
      jest.spyOn(citiesRepository, 'findOne').mockResolvedValue(duplicateCity);

      const result = await service.searchCities(query);

      // Should deduplicate by name
      const uniqueNames = result.map(city => city.name);
      const uniqueNamesSet = new Set(uniqueNames);
      expect(uniqueNames.length).toBe(uniqueNamesSet.size);
    });

    it('should limit results to 10 cities', async () => {
      const query = 'Test';
      const mockLocalCities: City[] = [];
      const manyGeoNamesCities = Array(15).fill(null).map((_, i) => ({
        geonameId: i + 1000,
        name: `TestCity${i}`,
        countryCode: 'NO',
        adminCode1: '01',
        adminCode2: '0101',
        lat: 59.0 + i,
        lng: 10.0 + i,
        population: 1000 + i,
      }));

      jest.spyOn(citiesRepository, 'createQueryBuilder').mockReturnValue({
        where: jest.fn().mockReturnThis(),
        orderBy: jest.fn().mockReturnThis(),
        limit: jest.fn().mockReturnThis(),
        getMany: jest.fn().mockResolvedValue(mockLocalCities),
      } as any);

      jest.spyOn(geoNamesService, 'searchCities').mockResolvedValue(manyGeoNamesCities);
      jest.spyOn(citiesRepository, 'findOne').mockResolvedValue(null);
      jest.spyOn(citiesRepository, 'create').mockReturnValue(mockCities[0] as any);
      jest.spyOn(citiesRepository, 'save').mockResolvedValue(mockCities[0]);

      const result = await service.searchCities(query);

      expect(result.length).toBeLessThanOrEqual(10);
    });
  });
});