import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { LeadsService } from '../services/leads.service';
import { CitiesService } from '../services/cities.service';
import { GeoNamesService } from '../services/geonames.service';
import { Lead } from '../entities/lead.entity';
import { City } from '../entities/city.entity';
import { BrokerOffice } from '../entities/broker-office.entity';
import { CreateLeadDto } from '../dto/create-lead.dto';
import {
  mockCities,
  mockBrokerOffices,
  mockLeads,
  mockUpdatedLead,
  mockCreateLeadDtos,
  mockGeoNamesResponses,
  getMockCity,
  getMockBrokerOffices,
  getMockCreateLeadDto,
  getMockGeoNamesResponse,
  createMockRepository,
} from './mocks/mock-data-simple';

describe('LeadsService', () => {
  let service: LeadsService;
  let leadsRepository: Repository<Lead>;
  let citiesRepository: Repository<City>;
  let brokerOfficesRepository: Repository<BrokerOffice>;
  let geoNamesService: jest.Mocked<GeoNamesService>;

  // Use mock data from centralized file
  const mockCity = mockCities[0]; // Oslo
  const mockBrokerOffice = mockBrokerOffices[0]; // Oslo Real Estate
  const mockLead = mockLeads[0]; // John Doe's lead

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        LeadsService,
        {
          provide: getRepositoryToken(Lead),
          useValue: createMockRepository(mockLeads),
        },
        {
          provide: getRepositoryToken(City),
          useValue: createMockRepository(mockCities),
        },
        {
          provide: getRepositoryToken(BrokerOffice),
          useValue: createMockRepository(mockBrokerOffices),
        },
        {
          provide: CitiesService,
          useValue: {
            searchCities: jest.fn(),
          },
        },
        {
          provide: GeoNamesService,
          useValue: {
            searchCities: jest.fn(),
            calculateDistance: jest.fn(),
          },
        },
      ],
    }).compile();

    service = module.get<LeadsService>(LeadsService);
    leadsRepository = module.get<Repository<Lead>>(getRepositoryToken(Lead));
    citiesRepository = module.get<Repository<City>>(getRepositoryToken(City));
    brokerOfficesRepository = module.get<Repository<BrokerOffice>>(getRepositoryToken(BrokerOffice));
    geoNamesService = module.get(GeoNamesService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('createLead', () => {
    it('should create a lead successfully', async () => {
      const createLeadDto = getMockCreateLeadDto(0); // John Doe's data

      // Mock repository responses
      jest.spyOn(citiesRepository, 'findOne').mockResolvedValue(mockCity);
      jest.spyOn(brokerOfficesRepository, 'find').mockResolvedValue([mockBrokerOffice]);
      jest.spyOn(leadsRepository, 'create').mockReturnValue(mockLead);
      jest.spyOn(leadsRepository, 'save').mockResolvedValue(mockLead);

      const result = await service.createLead(createLeadDto);

      expect(result.lead).toEqual(mockLead);
      expect(result.city).toEqual(mockCity);
      expect(result.broker_offices).toEqual([mockBrokerOffice]);
      expect(result.has_local_offices).toBe(true);
      expect(result.total_offices).toBe(1);
    });

    it('should create city if not found', async () => {
      const createLeadDto = getMockCreateLeadDto(1); // Jane Smith's data (Bergen)
      const geoNamesCity = getMockGeoNamesResponse('Bergen')[0];
      const bergenCity = getMockCity('Bergen')!;

      // Mock repository responses
      jest.spyOn(citiesRepository, 'findOne').mockResolvedValue(null);
      jest.spyOn(geoNamesService, 'searchCities').mockResolvedValue([geoNamesCity]);
      jest.spyOn(citiesRepository, 'create').mockReturnValue(bergenCity);
      jest.spyOn(citiesRepository, 'save').mockResolvedValue(bergenCity);
      jest.spyOn(brokerOfficesRepository, 'find').mockResolvedValue([]);
      jest.spyOn(leadsRepository, 'create').mockReturnValue(mockLead);
      jest.spyOn(leadsRepository, 'save').mockResolvedValue(mockLead);

      const result = await service.createLead(createLeadDto);

      expect(geoNamesService.searchCities).toHaveBeenCalledWith('Bergen');
      expect(citiesRepository.create).toHaveBeenCalled();
      expect(result.lead).toEqual(mockLead);
      expect(result.city).toEqual(bergenCity);
      expect(result.has_local_offices).toBe(false);
    });

    it('should throw error if city not found in GeoNames', async () => {
      const createLeadDto: CreateLeadDto = {
        full_name: 'John Doe',
        phone: '+47 41234567',
        email: 'john.doe@example.com',
        city: 'NonExistentCity',
        comment: 'Looking for a house',
      };

      jest.spyOn(citiesRepository, 'findOne').mockResolvedValue(null);
      jest.spyOn(geoNamesService, 'searchCities').mockResolvedValue([]);

      await expect(service.createLead(createLeadDto)).rejects.toThrow();
    });

    it('should return all Norwegian offices when no local offices exist', async () => {
      const createLeadDto = getMockCreateLeadDto(2); // Erik Hansen's data (Trondheim)
      const trondheimCity = getMockCity('Trondheim')!;
      const allOffices = getMockBrokerOffices(1); // Bergen offices as example

      jest.spyOn(citiesRepository, 'findOne').mockResolvedValue(trondheimCity);
      jest.spyOn(brokerOfficesRepository, 'find').mockResolvedValueOnce([]); // No local offices
      jest.spyOn(brokerOfficesRepository, 'find').mockResolvedValueOnce(allOffices); // All Norwegian offices
      jest.spyOn(leadsRepository, 'create').mockReturnValue(mockLead);
      jest.spyOn(leadsRepository, 'save').mockResolvedValue(mockLead);

      const result = await service.createLead(createLeadDto);

      expect(result.has_local_offices).toBe(false);
      expect(result.broker_offices.length).toBeGreaterThan(0);
      expect(result.total_offices).toBe(allOffices.length);
    });
  });

  describe('assignBroker', () => {
    it('should assign broker to lead successfully', async () => {
      const leadId = 1;
      const brokerOfficeId = 1;

      jest.spyOn(leadsRepository, 'findOne').mockResolvedValue(mockLead);
      jest.spyOn(brokerOfficesRepository, 'findOne').mockResolvedValue(mockBrokerOffice);
      jest.spyOn(leadsRepository, 'save').mockResolvedValue(mockUpdatedLead);

      const result = await service.assignBroker(leadId, brokerOfficeId);

      expect(result.lead).toEqual(mockUpdatedLead);
      expect(result.broker_office).toEqual(mockBrokerOffice);
      expect(result.message).toContain('successfully assigned');
    });

    it('should throw error if lead not found', async () => {
      const leadId = 999;
      const brokerOfficeId = 1;

      jest.spyOn(leadsRepository, 'findOne').mockResolvedValue(null);

      await expect(service.assignBroker(leadId, brokerOfficeId)).rejects.toThrow();
    });

    it('should throw error if broker office not found', async () => {
      const leadId = 1;
      const brokerOfficeId = 999;

      jest.spyOn(leadsRepository, 'findOne').mockResolvedValue(mockLead);
      jest.spyOn(brokerOfficesRepository, 'findOne').mockResolvedValue(null);

      await expect(service.assignBroker(leadId, brokerOfficeId)).rejects.toThrow();
    });
  });

});