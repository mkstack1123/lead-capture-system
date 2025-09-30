import { Test, TestingModule } from '@nestjs/testing';
import { ValidationPipe } from '@nestjs/common';
import { CitiesController } from '../controllers/cities.controller';
import { CitiesService } from '../services/cities.service';
import { City } from '../entities/city.entity';
import { mockCities } from './mocks/mock-data-simple';

describe('CitiesController', () => {
  let controller: CitiesController;
  let citiesService: jest.Mocked<CitiesService>;

  beforeEach(async () => {
    const mockCitiesService = {
      searchCities: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      controllers: [CitiesController],
      providers: [
        {
          provide: CitiesService,
          useValue: mockCitiesService,
        },
      ],
    }).compile();

    controller = module.get<CitiesController>(CitiesController);
    citiesService = module.get(CitiesService);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  describe('searchCities', () => {
    it('should return cities from service', async () => {
      const query = 'Oslo';
      const expectedCities = [mockCities[0]];

      citiesService.searchCities.mockResolvedValue(expectedCities);

      const result = await controller.searchCities({ query });

      expect(citiesService.searchCities).toHaveBeenCalledWith(query);
      expect(result).toEqual(expectedCities);
    });

    it('should handle empty results', async () => {
      const query = 'NonExistentCity';
      const expectedCities: City[] = [];

      citiesService.searchCities.mockResolvedValue(expectedCities);

      const result = await controller.searchCities({ query });

      expect(citiesService.searchCities).toHaveBeenCalledWith(query);
      expect(result).toEqual([]);
    });

    it('should handle service errors', async () => {
      const query = 'Oslo';
      const error = new Error('Service error');

      citiesService.searchCities.mockRejectedValue(error);

      await expect(controller.searchCities({ query })).rejects.toThrow('Service error');
      expect(citiesService.searchCities).toHaveBeenCalledWith(query);
    });

    it('should pass query parameter correctly', async () => {
      const query = 'Bergen';
      const expectedCities = [mockCities[1]];

      citiesService.searchCities.mockResolvedValue(expectedCities);

      await controller.searchCities({ query });

      expect(citiesService.searchCities).toHaveBeenCalledWith(query);
    });

    it('should handle special characters in query', async () => {
      const query = 'Ålesund';
      const expectedCities = [mockCities[0]];

      citiesService.searchCities.mockResolvedValue(expectedCities);

      await controller.searchCities({ query });

      expect(citiesService.searchCities).toHaveBeenCalledWith(query);
    });

    it('should handle long query strings', async () => {
      const query = 'VeryLongCityNameThatMightCauseIssues';
      const expectedCities: City[] = [];

      citiesService.searchCities.mockResolvedValue(expectedCities);

      await controller.searchCities({ query });

      expect(citiesService.searchCities).toHaveBeenCalledWith(query);
    });
  });
});