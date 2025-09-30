import { Test, TestingModule } from '@nestjs/testing';
import { ValidationPipe, ParseIntPipe } from '@nestjs/common';
import { LeadsController } from '../controllers/leads.controller';
import { LeadsService } from '../services/leads.service';
import { CreateLeadDto } from '../dto/create-lead.dto';
import {
  mockLeads,
  mockCities,
  mockBrokerOffices,
  mockCreateLeadDtos,
  getMockCreateLeadDto,
} from './mocks/mock-data-simple';

describe('LeadsController', () => {
  let controller: LeadsController;
  let leadsService: jest.Mocked<LeadsService>;

  beforeEach(async () => {
    const mockLeadsService = {
      createLead: jest.fn(),
      assignBroker: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      controllers: [LeadsController],
      providers: [
        {
          provide: LeadsService,
          useValue: mockLeadsService,
        },
      ],
    }).compile();

    controller = module.get<LeadsController>(LeadsController);
    leadsService = module.get(LeadsService);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  describe('createLead', () => {
    it('should create a lead successfully', async () => {
      const createLeadDto = getMockCreateLeadDto(0);
      const expectedResponse = {
        lead: mockLeads[0],
        city: mockCities[0],
        broker_offices: [mockBrokerOffices[0]],
        has_local_offices: true,
        total_offices: 1,
        search_radius: 0,
      };

      leadsService.createLead.mockResolvedValue(expectedResponse);

      const result = await controller.createLead(createLeadDto);

      expect(leadsService.createLead).toHaveBeenCalledWith(createLeadDto);
      expect(result).toEqual(expectedResponse);
    });

    it('should handle validation errors', async () => {
      const invalidDto = {
        full_name: '',
        phone: 'invalid-phone',
        email: 'invalid-email',
        city: '',
        comment: '',
      } as CreateLeadDto;

      const error = new Error('Validation failed');
      leadsService.createLead.mockRejectedValue(error);

      await expect(controller.createLead(invalidDto)).rejects.toThrow('Validation failed');
      expect(leadsService.createLead).toHaveBeenCalledWith(invalidDto);
    });

    it('should handle city not found error', async () => {
      const createLeadDto = getMockCreateLeadDto(0);
      const error = new Error('City "NonExistentCity" not found');

      leadsService.createLead.mockRejectedValue(error);

      await expect(controller.createLead(createLeadDto)).rejects.toThrow('City "NonExistentCity" not found');
      expect(leadsService.createLead).toHaveBeenCalledWith(createLeadDto);
    });

    it('should handle service errors', async () => {
      const createLeadDto = getMockCreateLeadDto(0);
      const error = new Error('Database connection failed');

      leadsService.createLead.mockRejectedValue(error);

      await expect(controller.createLead(createLeadDto)).rejects.toThrow('Database connection failed');
      expect(leadsService.createLead).toHaveBeenCalledWith(createLeadDto);
    });

    it('should pass DTO correctly to service', async () => {
      const createLeadDto = getMockCreateLeadDto(1);
      const expectedResponse = {
        lead: mockLeads[0],
        city: mockCities[1],
        broker_offices: [],
        has_local_offices: false,
        total_offices: 0,
        search_radius: 50,
      };

      leadsService.createLead.mockResolvedValue(expectedResponse);

      await controller.createLead(createLeadDto);

      expect(leadsService.createLead).toHaveBeenCalledWith(createLeadDto);
    });
  });

  describe('assignBroker', () => {
    it('should assign broker successfully', async () => {
      const leadId = 1;
      const brokerOfficeId = 1;
      const expectedResponse = {
        lead: mockLeads[0],
        broker_office: mockBrokerOffices[0],
        message: 'Broker successfully assigned to lead',
      };

      leadsService.assignBroker.mockResolvedValue(expectedResponse);

      const result = await controller.assignBroker(leadId, brokerOfficeId);

      expect(leadsService.assignBroker).toHaveBeenCalledWith(leadId, brokerOfficeId);
      expect(result).toEqual(expectedResponse);
    });

    it('should handle lead not found error', async () => {
      const leadId = 999;
      const brokerOfficeId = 1;
      const error = new Error('Lead not found');

      leadsService.assignBroker.mockRejectedValue(error);

      await expect(controller.assignBroker(leadId, brokerOfficeId))
        .rejects.toThrow('Lead not found');
      expect(leadsService.assignBroker).toHaveBeenCalledWith(leadId, brokerOfficeId);
    });

    it('should handle broker office not found error', async () => {
      const leadId = 1;
      const brokerOfficeId = 999;
      const error = new Error('Broker office not found');

      leadsService.assignBroker.mockRejectedValue(error);

      await expect(controller.assignBroker(leadId, brokerOfficeId))
        .rejects.toThrow('Broker office not found');
      expect(leadsService.assignBroker).toHaveBeenCalledWith(leadId, brokerOfficeId);
    });

    it('should handle invalid lead ID', async () => {
      const leadId = -1;
      const brokerOfficeId = 1;
      const error = new Error('Invalid lead ID');

      leadsService.assignBroker.mockRejectedValue(error);

      await expect(controller.assignBroker(leadId, brokerOfficeId))
        .rejects.toThrow('Invalid lead ID');
      expect(leadsService.assignBroker).toHaveBeenCalledWith(leadId, brokerOfficeId);
    });

    it('should handle invalid broker office ID', async () => {
      const leadId = 1;
      const brokerOfficeId = -1;
      const error = new Error('Invalid broker office ID');

      leadsService.assignBroker.mockRejectedValue(error);

      await expect(controller.assignBroker(leadId, brokerOfficeId))
        .rejects.toThrow('Invalid broker office ID');
      expect(leadsService.assignBroker).toHaveBeenCalledWith(leadId, brokerOfficeId);
    });

    it('should pass parameters correctly to service', async () => {
      const leadId = 2;
      const brokerOfficeId = 3;
      const expectedResponse = {
        lead: mockLeads[1],
        broker_office: mockBrokerOffices[2],
        message: 'Broker successfully assigned to lead',
      };

      leadsService.assignBroker.mockResolvedValue(expectedResponse);

      await controller.assignBroker(leadId, brokerOfficeId);

      expect(leadsService.assignBroker).toHaveBeenCalledWith(leadId, brokerOfficeId);
    });
  });
});