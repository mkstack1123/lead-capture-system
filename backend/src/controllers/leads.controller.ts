import { Controller, Post, Body, ValidationPipe, Patch, Param, ParseIntPipe } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiParam, ApiBody } from '@nestjs/swagger';
import { LeadsService } from '../services/leads.service';
import { CreateLeadDto } from '../dto/create-lead.dto';

@ApiTags('leads')
@Controller('api/leads')
export class LeadsController {
  constructor(private readonly leadsService: LeadsService) {}

  @Post()
  @ApiOperation({
    summary: 'Create a new lead',
    description: 'Creates a new lead and returns matching broker offices based on geographic intelligence. If local offices exist, returns them. Otherwise, returns the top 3 closest offices nationwide.'
  })
  @ApiResponse({
    status: 201,
    description: 'Lead created successfully with broker office recommendations',
    schema: {
      type: 'object',
      properties: {
        lead: {
          type: 'object',
          properties: {
            id: { type: 'number', example: 1 },
            full_name: { type: 'string', example: 'Erik Hansen' },
            phone: { type: 'string', example: '+47 41234567' },
            email: { type: 'string', example: 'erik@example.com' },
            city_id: { type: 'number', example: 1 },
            broker_office_id: { type: 'number', example: 1 },
            comment: { type: 'string', example: 'Looking for a 3-bedroom apartment' },
            status: { type: 'string', example: 'pending' },
            created_at: { type: 'string', format: 'date-time' },
            updated_at: { type: 'string', format: 'date-time' }
          }
        },
        city: {
          type: 'object',
          properties: {
            id: { type: 'number' },
            name: { type: 'string', example: 'Oslo' },
            latitude: { type: 'number', example: 59.9139 },
            longitude: { type: 'number', example: 10.7522 },
            population: { type: 'number', example: 1082575 }
          }
        },
        broker_offices: {
          type: 'array',
          items: {
            type: 'object',
            properties: {
              id: { type: 'number' },
              name: { type: 'string' },
              address: { type: 'string' },
              phone: { type: 'string' },
              email: { type: 'string' },
              distance: { type: 'number', description: 'Distance in km (only for non-local offices)' }
            }
          }
        },
        has_local_offices: { type: 'boolean', example: true },
        total_offices: { type: 'number', example: 2 },
        search_radius: { type: 'number', example: 0, description: 'Search radius in km (0 for local offices)' }
      }
    }
  })
  @ApiResponse({
    status: 400,
    description: 'Validation error or city not found',
    schema: {
      type: 'object',
      properties: {
        statusCode: { type: 'number', example: 400 },
        message: { type: 'string', example: 'Phone number must be a valid Norwegian phone number (+47 XXXX XXXX)' },
        error: { type: 'string', example: 'Bad Request' }
      }
    }
  })
  async createLead(@Body(ValidationPipe) createLeadDto: CreateLeadDto) {
    return this.leadsService.createLead(createLeadDto);
  }

  @Patch(':id/assign-broker')
  @ApiOperation({
    summary: 'Assign broker to lead',
    description: 'Assigns a specific broker office to a lead and sends notification to the broker.'
  })
  @ApiParam({
    name: 'id',
    description: 'Lead ID',
    type: 'number',
    example: 1
  })
  @ApiBody({
    schema: {
      type: 'object',
      properties: {
        broker_office_id: {
          type: 'number',
          description: 'ID of the broker office to assign',
          example: 1
        }
      },
      required: ['broker_office_id']
    }
  })
  @ApiResponse({
    status: 200,
    description: 'Lead successfully assigned to broker office',
    schema: {
      type: 'object',
      properties: {
        lead: {
          type: 'object',
          properties: {
            id: { type: 'number' },
            full_name: { type: 'string' },
            broker_office_id: { type: 'number' }
          }
        },
        broker_office: {
          type: 'object',
          properties: {
            id: { type: 'number' },
            name: { type: 'string' },
            email: { type: 'string' }
          }
        },
        message: { type: 'string', example: 'Lead successfully assigned to broker office' }
      }
    }
  })
  @ApiResponse({
    status: 404,
    description: 'Lead or broker office not found',
    schema: {
      type: 'object',
      properties: {
        statusCode: { type: 'number', example: 404 },
        message: { type: 'string', example: 'Lead not found' },
        error: { type: 'string', example: 'Not Found' }
      }
    }
  })
  async assignBroker(
    @Param('id', ParseIntPipe) id: number,
    @Body('broker_office_id', ParseIntPipe) brokerOfficeId: number,
  ) {
    return this.leadsService.assignBroker(id, brokerOfficeId);
  }
}