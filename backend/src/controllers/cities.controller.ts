import { Controller, Get, Query, ValidationPipe } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiQuery } from '@nestjs/swagger';
import { CitiesService } from '../services/cities.service';
import { CitySearchDto } from '../dto/city-search.dto';

@ApiTags('cities')
@Controller('api/cities')
export class CitiesController {
  constructor(private readonly citiesService: CitiesService) {}

  @Get('search')
  @ApiOperation({
    summary: 'Search for Norwegian cities',
    description: 'Searches for Norwegian cities with autocomplete functionality. Returns cities from local database first, then falls back to GeoNames API for additional results.'
  })
  @ApiQuery({
    name: 'query',
    description: 'Search term for city name',
    type: 'string',
    example: 'Oslo',
    required: true
  })
  @ApiResponse({
    status: 200,
    description: 'List of matching cities',
    schema: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          id: { type: 'number', example: 1 },
          geoname_id: { type: 'number', example: 3143244 },
          name: { type: 'string', example: 'Oslo' },
          country_code: { type: 'string', example: 'NO' },
          admin_code1: { type: 'string', example: '03' },
          admin_code2: { type: 'string', example: '0301' },
          latitude: { type: 'number', example: 59.9139 },
          longitude: { type: 'number', example: 10.7522 },
          population: { type: 'number', example: 1082575 },
          created_at: { type: 'string', format: 'date-time' },
          updated_at: { type: 'string', format: 'date-time' }
        }
      }
    }
  })
  @ApiResponse({
    status: 400,
    description: 'Validation error',
    schema: {
      type: 'object',
      properties: {
        statusCode: { type: 'number', example: 400 },
        message: { type: 'array', items: { type: 'string' }, example: ['query should not be empty'] },
        error: { type: 'string', example: 'Bad Request' }
      }
    }
  })
  async searchCities(@Query(ValidationPipe) citySearchDto: CitySearchDto) {
    return this.citiesService.searchCities(citySearchDto.query);
  }
}