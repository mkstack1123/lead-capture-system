import { validate } from 'class-validator';
import { CreateLeadDto } from '../dto/create-lead.dto';
import { CitySearchDto } from '../dto/city-search.dto';

describe('DTOs', () => {
  describe('CreateLeadDto', () => {
    it('should validate a valid lead', async () => {
      const dto = new CreateLeadDto();
      dto.full_name = 'Erik Hansen';
      dto.phone = '+47 41234567';
      dto.email = 'erik@example.com';
      dto.city = 'Oslo';
      dto.comment = 'Looking for a 3-bedroom apartment';

      const errors = await validate(dto);
      expect(errors).toHaveLength(0);
    });

    it('should fail validation for empty full_name', async () => {
      const dto = new CreateLeadDto();
      dto.full_name = '';
      dto.phone = '+47 41234567';
      dto.email = 'erik@example.com';
      dto.city = 'Oslo';
      dto.comment = 'Looking for a 3-bedroom apartment';

      const errors = await validate(dto);
      expect(errors).toHaveLength(1);
      expect(errors[0].property).toBe('full_name');
    });

    it('should fail validation for invalid phone', async () => {
      const dto = new CreateLeadDto();
      dto.full_name = 'Erik Hansen';
      dto.phone = '123-456-789';
      dto.email = 'erik@example.com';
      dto.city = 'Oslo';
      dto.comment = 'Looking for a 3-bedroom apartment';

      const errors = await validate(dto);
      expect(errors).toHaveLength(1);
      expect(errors[0].property).toBe('phone');
    });

    it('should fail validation for invalid email', async () => {
      const dto = new CreateLeadDto();
      dto.full_name = 'Erik Hansen';
      dto.phone = '+47 41234567';
      dto.email = 'invalid-email';
      dto.city = 'Oslo';
      dto.comment = 'Looking for a 3-bedroom apartment';

      const errors = await validate(dto);
      expect(errors).toHaveLength(1);
      expect(errors[0].property).toBe('email');
    });

    it('should fail validation for empty city', async () => {
      const dto = new CreateLeadDto();
      dto.full_name = 'Erik Hansen';
      dto.phone = '+47 41234567';
      dto.email = 'erik@example.com';
      dto.city = '';
      dto.comment = 'Looking for a 3-bedroom apartment';

      const errors = await validate(dto);
      expect(errors).toHaveLength(1);
      expect(errors[0].property).toBe('city');
    });

    it('should validate Norwegian phone numbers correctly', async () => {
      const validPhones = [
        '+47 41234567',
        '+4741234567',
        '41234567',
        '+47 21234567',
        '+4721234567',
        '21234567',
      ];

      for (const phone of validPhones) {
        const dto = new CreateLeadDto();
        dto.full_name = 'Erik Hansen';
        dto.phone = phone;
        dto.email = 'erik@example.com';
        dto.city = 'Oslo';
        dto.comment = 'Looking for a 3-bedroom apartment';

        const errors = await validate(dto);
        expect(errors).toHaveLength(0);
      }
    });

    it('should reject invalid Norwegian phone numbers', async () => {
      const invalidPhones = [
        '+46 12345678', // Swedish number
        '+47 01234567', // Starts with 0
        '+47 1234567',  // Too short
        '+47 123456789', // Too long
        '123-456-789',  // Wrong format
        'abc-def-ghij', // Non-numeric
      ];

      for (const phone of invalidPhones) {
        const dto = new CreateLeadDto();
        dto.full_name = 'Erik Hansen';
        dto.phone = phone;
        dto.email = 'erik@example.com';
        dto.city = 'Oslo';
        dto.comment = 'Looking for a 3-bedroom apartment';

        const errors = await validate(dto);
        expect(errors).toHaveLength(1);
        expect(errors[0].property).toBe('phone');
      }
    });

    it('should validate optional comment field', async () => {
      const dto = new CreateLeadDto();
      dto.full_name = 'Erik Hansen';
      dto.phone = '+47 41234567';
      dto.email = 'erik@example.com';
      dto.city = 'Oslo';
      dto.comment = ''; // Empty comment should be valid

      const errors = await validate(dto);
      expect(errors).toHaveLength(0);
    });

    it('should validate long comment', async () => {
      const dto = new CreateLeadDto();
      dto.full_name = 'Erik Hansen';
      dto.phone = '+47 41234567';
      dto.email = 'erik@example.com';
      dto.city = 'Oslo';
      dto.comment = 'A'.repeat(500); // Max length comment

      const errors = await validate(dto);
      expect(errors).toHaveLength(0);
    });
  });

  describe('CitySearchDto', () => {
    it('should validate a valid query', async () => {
      const dto = new CitySearchDto();
      dto.query = 'Oslo';

      const errors = await validate(dto);
      expect(errors).toHaveLength(0);
    });

    it('should fail validation for empty query', async () => {
      const dto = new CitySearchDto();
      dto.query = '';

      const errors = await validate(dto);
      expect(errors).toHaveLength(1);
      expect(errors[0].property).toBe('query');
    });

    it('should validate query with special characters', async () => {
      const dto = new CitySearchDto();
      dto.query = 'Ålesund';

      const errors = await validate(dto);
      expect(errors).toHaveLength(0);
    });

    it('should validate query with spaces', async () => {
      const dto = new CitySearchDto();
      dto.query = 'New York';

      const errors = await validate(dto);
      expect(errors).toHaveLength(0);
    });

    it('should validate query with numbers', async () => {
      const dto = new CitySearchDto();
      dto.query = 'City123';

      const errors = await validate(dto);
      expect(errors).toHaveLength(0);
    });

    it('should validate long query', async () => {
      const dto = new CitySearchDto();
      dto.query = 'A'.repeat(100);

      const errors = await validate(dto);
      expect(errors).toHaveLength(0);
    });
  });
});