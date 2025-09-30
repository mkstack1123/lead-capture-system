import { City } from '../entities/city.entity';
import { BrokerOffice } from '../entities/broker-office.entity';
import { Lead } from '../entities/lead.entity';

describe('Entities', () => {
  describe('City Entity', () => {
    it('should create a city instance', () => {
      const city = new City();
      city.name = 'Oslo';
      city.country_code = 'NO';
      city.latitude = 59.9139;
      city.longitude = 10.7522;
      city.population = 697010;

      expect(city.name).toBe('Oslo');
      expect(city.country_code).toBe('NO');
      expect(city.latitude).toBe(59.9139);
      expect(city.longitude).toBe(10.7522);
      expect(city.population).toBe(697010);
    });

    it('should handle optional fields', () => {
      const city = new City();
      city.name = 'Oslo';
      city.country_code = 'NO';

      expect(city.name).toBe('Oslo');
      expect(city.country_code).toBe('NO');
      expect(city.latitude).toBeUndefined();
      expect(city.longitude).toBeUndefined();
      expect(city.population).toBeUndefined();
    });

    it('should handle relationships', () => {
      const city = new City();
      city.name = 'Oslo';
      city.broker_offices = [];
      city.leads = [];

      expect(city.broker_offices).toEqual([]);
      expect(city.leads).toEqual([]);
    });
  });

  describe('BrokerOffice Entity', () => {
    it('should create a broker office instance', () => {
      const office = new BrokerOffice();
      office.name = 'Oslo Real Estate';
      office.address = 'Karl Johans gate 1, 0154 Oslo';
      office.phone = '+47 22 123456';
      office.email = 'oslo@realestate.no';
      office.website = 'https://oslo.realestate.no';
      office.latitude = 59.9139;
      office.longitude = 10.7522;
      office.is_active = true;

      expect(office.name).toBe('Oslo Real Estate');
      expect(office.address).toBe('Karl Johans gate 1, 0154 Oslo');
      expect(office.phone).toBe('+47 22 123456');
      expect(office.email).toBe('oslo@realestate.no');
      expect(office.website).toBe('https://oslo.realestate.no');
      expect(office.latitude).toBe(59.9139);
      expect(office.longitude).toBe(10.7522);
      expect(office.is_active).toBe(true);
    });

    it('should handle optional fields', () => {
      const office = new BrokerOffice();
      office.name = 'Oslo Real Estate';
      office.is_active = true;

      expect(office.name).toBe('Oslo Real Estate');
      expect(office.is_active).toBe(true);
      expect(office.address).toBeUndefined();
      expect(office.phone).toBeUndefined();
      expect(office.email).toBeUndefined();
      expect(office.website).toBeUndefined();
    });

    it('should handle relationships', () => {
      const office = new BrokerOffice();
      office.name = 'Oslo Real Estate';
      office.leads = [];

      expect(office.leads).toEqual([]);
    });
  });

  describe('Lead Entity', () => {
    it('should create a lead instance', () => {
      const lead = new Lead();
      lead.full_name = 'Erik Hansen';
      lead.phone = '+47 41234567';
      lead.email = 'erik@example.com';
      lead.comment = 'Looking for a 3-bedroom apartment';
      lead.status = 'pending';

      expect(lead.full_name).toBe('Erik Hansen');
      expect(lead.phone).toBe('+47 41234567');
      expect(lead.email).toBe('erik@example.com');
      expect(lead.comment).toBe('Looking for a 3-bedroom apartment');
      expect(lead.status).toBe('pending');
    });

    it('should handle optional fields', () => {
      const lead = new Lead();
      lead.full_name = 'Erik Hansen';
      lead.phone = '+47 41234567';
      lead.email = 'erik@example.com';

      expect(lead.full_name).toBe('Erik Hansen');
      expect(lead.phone).toBe('+47 41234567');
      expect(lead.email).toBe('erik@example.com');
      expect(lead.comment).toBeUndefined();
      expect(lead.status).toBeUndefined();
    });

    it('should handle relationships', () => {
      const lead = new Lead();
      lead.full_name = 'Erik Hansen';
      lead.phone = '+47 41234567';
      lead.email = 'erik@example.com';

      // Test that relationships can be set
      expect(lead.city).toBeUndefined();
      expect(lead.broker_office).toBeUndefined();
    });

    it('should handle different status values', () => {
      const statuses = ['pending', 'contacted', 'qualified', 'converted', 'lost'];
      
      statuses.forEach(status => {
        const lead = new Lead();
        lead.status = status as any;
        expect(lead.status).toBe(status);
      });
    });
  });

  describe('Entity Validation', () => {
    it('should handle Norwegian phone numbers', () => {
      const lead = new Lead();
      const validPhones = [
        '+47 41234567',
        '+4741234567',
        '41234567',
        '+47 21234567',
        '+4721234567',
        '21234567',
      ];

      validPhones.forEach(phone => {
        lead.phone = phone;
        expect(lead.phone).toBe(phone);
      });
    });

    it('should handle Norwegian cities', () => {
      const cities = [
        { name: 'Oslo', code: 'NO' },
        { name: 'Bergen', code: 'NO' },
        { name: 'Trondheim', code: 'NO' },
        { name: 'Ålesund', code: 'NO' },
      ];

      cities.forEach(cityData => {
        const city = new City();
        city.name = cityData.name;
        city.country_code = cityData.code;
        expect(city.name).toBe(cityData.name);
        expect(city.country_code).toBe(cityData.code);
      });
    });

    it('should handle broker office coordinates', () => {
      const office = new BrokerOffice();
      const coordinates = [
        { lat: 59.9139, lng: 10.7522 }, // Oslo
        { lat: 60.3913, lng: 5.3221 },  // Bergen
        { lat: 63.4305, lng: 10.3951 }, // Trondheim
      ];

      coordinates.forEach(coord => {
        office.latitude = coord.lat;
        office.longitude = coord.lng;
        expect(office.latitude).toBe(coord.lat);
        expect(office.longitude).toBe(coord.lng);
      });
    });
  });
});