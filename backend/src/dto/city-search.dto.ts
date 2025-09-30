import { IsString, IsNotEmpty, Length } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class CitySearchDto {
  @ApiProperty({
    description: 'Search term for city name',
    example: 'Oslo',
    minLength: 2,
    maxLength: 100
  })
  @IsString()
  @IsNotEmpty()
  @Length(2, 100)
  query: string;
}