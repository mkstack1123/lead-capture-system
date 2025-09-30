import { Test, TestingModule } from '@nestjs/testing';
import { ConfigService } from '@nestjs/config';
import { HttpException, HttpStatus } from '@nestjs/common';
import { GeoNamesService, GeoNamesCity } from '../services/geonames.service';
import axios from 'axios';

// Mock axios
jest.mock('axios');
const mockedAxios = axios as jest.Mocked<typeof axios>;

describe('GeoNamesService', () => {
  let service: GeoNamesService;
  let configService: ConfigService;

  const mockGeoNamesResponse = {
    geonames: [
      {
        geonameId: 3143244,
        name: 'Oslo',
        countryCode: 'NO',
        adminCode1: '03',
        adminCode2: '0301',
        lat: 59.9139,
        lng: 10.7522,
        population: 697010,
      },
      {
        geonameId: 3161732,
        name: 'Bergen',
        countryCode: 'NO',
        adminCode1: '12',
        adminCode2: '1201',
        lat: 60.3913,
        lng: 5.3221,
        population: 286930,
      },
    ],
  };

  const mockCityResponse = {
    geonameId: 3143244,
    name: 'Oslo',
    countryCode: 'NO',
    adminCode1: '03',
    adminCode2: '0301',
    lat: 59.9139,
    lng: 10.7522,
    population: 697010,
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        GeoNamesService,
        {
          provide: ConfigService,
          useValue: {
            get: jest.fn().mockReturnValue('test-username'),
          },
        },
      ],
    }).compile();

    service = module.get<GeoNamesService>(GeoNamesService);
    configService = module.get<ConfigService>(ConfigService);

    // Clear all mocks
    jest.clearAllMocks();
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('searchCities', () => {
    it('should search cities successfully', async () => {
      mockedAxios.get.mockResolvedValue({ data: mockGeoNamesResponse });

      const result = await service.searchCities('Oslo');

      expect(mockedAxios.get).toHaveBeenCalledWith('http://api.geonames.org/searchJSON', {
        params: {
          q: 'Oslo',
          country: 'NO',
          maxRows: 10,
          username: 'test-username',
          featureClass: 'P',
          orderby: 'population',
        },
      });

      expect(result).toEqual(mockGeoNamesResponse.geonames);
    });

    it('should search cities with custom country code', async () => {
      mockedAxios.get.mockResolvedValue({ data: mockGeoNamesResponse });

      const result = await service.searchCities('Oslo', 'SE');

      expect(mockedAxios.get).toHaveBeenCalledWith('http://api.geonames.org/searchJSON', {
        params: {
          q: 'Oslo',
          country: 'SE',
          maxRows: 10,
          username: 'test-username',
          featureClass: 'P',
          orderby: 'population',
        },
      });

      expect(result).toEqual(mockGeoNamesResponse.geonames);
    });

    it('should return empty array when no results', async () => {
      mockedAxios.get.mockResolvedValue({ data: { geonames: [] } });

      const result = await service.searchCities('NonExistentCity');

      expect(result).toEqual([]);
    });

    it('should return empty array when geonames is undefined', async () => {
      mockedAxios.get.mockResolvedValue({ data: {} });

      const result = await service.searchCities('Oslo');

      expect(result).toEqual([]);
    });

    it('should throw HttpException when API call fails', async () => {
      const error = new Error('Network error');
      mockedAxios.get.mockRejectedValue(error);

      await expect(service.searchCities('Oslo')).rejects.toThrow(HttpException);
      await expect(service.searchCities('Oslo')).rejects.toThrow('Failed to fetch city data from GeoNames API');
    });

    it('should use demo username when not configured', async () => {
      const module: TestingModule = await Test.createTestingModule({
        providers: [
          GeoNamesService,
          {
            provide: ConfigService,
            useValue: {
              get: jest.fn().mockReturnValue(undefined),
            },
          },
        ],
      }).compile();

      const serviceWithDemo = module.get<GeoNamesService>(GeoNamesService);
      mockedAxios.get.mockResolvedValue({ data: mockGeoNamesResponse });

      await serviceWithDemo.searchCities('Oslo');

      expect(mockedAxios.get).toHaveBeenCalledWith('http://api.geonames.org/searchJSON', {
        params: {
          q: 'Oslo',
          country: 'NO',
          maxRows: 10,
          username: undefined,
          featureClass: 'P',
          orderby: 'population',
        },
      });
    });
  });

  describe('getCityById', () => {
    it('should get city by ID successfully', async () => {
      mockedAxios.get.mockResolvedValue({ data: mockCityResponse });

      const result = await service.getCityById(3143244);

      expect(mockedAxios.get).toHaveBeenCalledWith('http://api.geonames.org/getJSON', {
        params: {
          geonameId: 3143244,
          username: 'test-username',
        },
      });

      expect(result).toEqual(mockCityResponse);
    });

    it('should return null when API call fails', async () => {
      const error = new Error('Not found');
      mockedAxios.get.mockRejectedValue(error);

      const result = await service.getCityById(999999);

      expect(result).toBeNull();
    });

    it('should return null when city not found', async () => {
      mockedAxios.get.mockRejectedValue(new Error('404'));

      const result = await service.getCityById(999999);

      expect(result).toBeNull();
    });
  });

  describe('calculateDistance', () => {
    it('should calculate distance between two points correctly', () => {
      // Distance between Oslo and Bergen (approximately 300km)
      const osloLat = 59.9139;
      const osloLng = 10.7522;
      const bergenLat = 60.3913;
      const bergenLng = 5.3221;

      const distance = service.calculateDistance(osloLat, osloLng, bergenLat, bergenLng);

      // Should be approximately 300km (allowing 10km tolerance)
      expect(distance).toBeCloseTo(305, -1);
    });

    it('should return 0 for same coordinates', () => {
      const lat = 59.9139;
      const lng = 10.7522;

      const distance = service.calculateDistance(lat, lng, lat, lng);

      expect(distance).toBe(0);
    });

    it('should calculate distance for coordinates in different hemispheres', () => {
      // Distance between Oslo and a point in southern hemisphere
      const osloLat = 59.9139;
      const osloLng = 10.7522;
      const southLat = -33.9249;
      const southLng = 18.4241;

      const distance = service.calculateDistance(osloLat, osloLng, southLat, southLng);

      // Should be a large distance (approximately 10,000km)
      expect(distance).toBeGreaterThan(10000);
      expect(distance).toBeLessThan(12000);
    });

    it('should handle edge cases with extreme coordinates', () => {
      // Test with coordinates at the poles
      const northPoleLat = 90;
      const northPoleLng = 0;
      const southPoleLat = -90;
      const southPoleLng = 0;

      const distance = service.calculateDistance(northPoleLat, northPoleLng, southPoleLat, southPoleLng);

      // Distance between poles should be approximately half the Earth's circumference
      expect(distance).toBeCloseTo(20015, -2); // Half of Earth's circumference
    });
  });

  describe('toRadians', () => {
    it('should convert degrees to radians correctly', () => {
      // Access private method through any type
      const toRadians = (service as any).toRadians;

      expect(toRadians(0)).toBe(0);
      expect(toRadians(90)).toBeCloseTo(Math.PI / 2);
      expect(toRadians(180)).toBeCloseTo(Math.PI);
      expect(toRadians(360)).toBeCloseTo(2 * Math.PI);
      expect(toRadians(-90)).toBeCloseTo(-Math.PI / 2);
    });
  });
});