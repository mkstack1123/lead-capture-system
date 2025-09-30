import { Injectable, HttpException, HttpStatus } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Lead } from '../entities/lead.entity';
import { City } from '../entities/city.entity';
import { BrokerOffice } from '../entities/broker-office.entity';
import { CreateLeadDto } from '../dto/create-lead.dto';
import { GeoNamesService } from './geonames.service';

export interface BrokerOfficeWithDistance extends BrokerOffice {
  distance?: number;
}

@Injectable()
export class LeadsService {
  constructor(
    @InjectRepository(Lead)
    private leadsRepository: Repository<Lead>,
    @InjectRepository(City)
    private citiesRepository: Repository<City>,
    @InjectRepository(BrokerOffice)
    private brokerOfficesRepository: Repository<BrokerOffice>,
    private geoNamesService: GeoNamesService,
  ) {}

  async createLead(createLeadDto: CreateLeadDto) {
    // Find or create city
    let city = await this.citiesRepository.findOne({
      where: { name: createLeadDto.city },
    });

    if (!city) {
      // Search for city in GeoNames API
      const geoNamesCities = await this.geoNamesService.searchCities(createLeadDto.city);
      
      if (geoNamesCities.length === 0) {
        throw new HttpException(
          `City "${createLeadDto.city}" not found`,
          HttpStatus.BAD_REQUEST,
        );
      }

      const geoNamesCity = geoNamesCities[0];
      
      if (!geoNamesCity) {
        throw new HttpException(
          `City "${createLeadDto.city}" not found`,
          HttpStatus.BAD_REQUEST,
        );
      }
      
      // Create city in database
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

    // Find broker offices in the same city
    let brokerOffices: BrokerOfficeWithDistance[] = await this.brokerOfficesRepository.find({
      where: { 
        city_id: city.id,
        is_active: true,
      },
      relations: ['city'],
    });

    let hasLocalOffices = brokerOffices.length > 0;

    // If no offices in the same city, find ALL Norwegian offices
    if (brokerOffices.length === 0) {
      const allOffices = await this.brokerOfficesRepository.find({
        where: { is_active: true },
        relations: ['city'],
      });

      // Calculate distances and sort by proximity, limit to top 3
      brokerOffices = allOffices.map(office => ({
        ...office,
        distance: this.geoNamesService.calculateDistance(
          city.latitude,
          city.longitude,
          office.latitude || office.city.latitude,
          office.longitude || office.city.longitude,
        ),
      })).sort((a, b) => a.distance - b.distance).slice(0, 3);
    }

    // Create lead
    const leadData: Partial<Lead> = {
      full_name: createLeadDto.full_name,
      phone: createLeadDto.phone,
      email: createLeadDto.email,
      city_id: city.id,
      comment: createLeadDto.comment || '',
    };
    
    if (brokerOffices.length > 0 && brokerOffices[0]?.id) {
      leadData.broker_office_id = brokerOffices[0].id;
    }
    
    const lead = this.leadsRepository.create(leadData);

    const savedLead = await this.leadsRepository.save(lead);

    return {
      lead: savedLead,
      city,
      broker_offices: brokerOffices,
      has_local_offices: hasLocalOffices,
      total_offices: brokerOffices.length,
      search_radius: hasLocalOffices ? 0 : Math.round(brokerOffices[brokerOffices.length - 1]?.distance || 0),
    };
  }

  async assignBroker(leadId: number, brokerOfficeId: number) {
    // Find the lead
    const lead = await this.leadsRepository.findOne({
      where: { id: leadId },
      relations: ['city', 'broker_office'],
    });

    if (!lead) {
      throw new HttpException('Lead not found', HttpStatus.NOT_FOUND);
    }

    // Verify the broker office exists
    const brokerOffice = await this.brokerOfficesRepository.findOne({
      where: { id: brokerOfficeId, is_active: true },
      relations: ['city'],
    });

    if (!brokerOffice) {
      throw new HttpException('Broker office not found or inactive', HttpStatus.NOT_FOUND);
    }

    // Update the lead with the selected broker
    lead.broker_office_id = brokerOfficeId;
    const updatedLead = await this.leadsRepository.save(lead);

    // Send notification to broker (mock implementation)
    await this.sendBrokerNotification(updatedLead, brokerOffice);

    return {
      lead: updatedLead,
      broker_office: brokerOffice,
      message: 'Lead successfully assigned to broker office',
    };
  }

  private async sendBrokerNotification(lead: Lead, brokerOffice: BrokerOffice) {
    // Mock notification implementation
    // In production, this would integrate with:
    // - Email service (SendGrid, AWS SES, etc.)
    // - SMS service (Twilio, etc.)
    // - Webhook notifications
    // - Message queues (RabbitMQ, AWS SQS, etc.)
    
    const notificationData = {
      brokerOffice: {
        name: brokerOffice.name,
        email: brokerOffice.email,
        phone: brokerOffice.phone,
      },
      lead: {
        name: lead.full_name,
        email: lead.email,
        phone: lead.phone,
        city: lead.city.name,
        comment: lead.comment || 'No comment',
        assignedAt: new Date().toISOString(),
      },
    };

    // TODO: Implement actual notification service
    // await this.notificationService.sendEmail(brokerOffice.email, 'New Lead Assignment', notificationData);
    // await this.notificationService.sendSMS(brokerOffice.phone, `New lead: ${lead.full_name}`);
  }

}