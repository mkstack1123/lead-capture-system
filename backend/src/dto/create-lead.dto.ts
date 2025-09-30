import { IsString, IsEmail, IsOptional, IsNotEmpty, Length, Matches } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class CreateLeadDto {
  @ApiProperty({
    description: 'Full name of the lead',
    example: 'Erik Hansen',
    minLength: 2,
    maxLength: 100
  })
  @IsString()
  @IsNotEmpty()
  @Length(2, 100)
  full_name: string;

  @ApiProperty({
    description: 'Norwegian phone number in format +47 XXXX XXXX or XXXX XXXX',
    example: '+47 41234567',
    pattern: '^(\\+47\\s?)?([2-9]\\d{7})$'
  })
  @IsString()
  @IsNotEmpty()
  @Matches(/^(\+47\s?)?([2-9]\d{7})$/, {
    message: 'Phone number must be a valid Norwegian phone number (+47 XXXX XXXX)'
  })
  phone: string;

  @ApiProperty({
    description: 'Email address of the lead',
    example: 'erik@example.com',
    format: 'email'
  })
  @IsEmail()
  @IsNotEmpty()
  email: string;

  @ApiProperty({
    description: 'City name where the lead is located',
    example: 'Oslo',
    minLength: 2
  })
  @IsString()
  @IsNotEmpty()
  city: string;

  @ApiPropertyOptional({
    description: 'Additional comments or requirements from the lead',
    example: 'Looking for a 3-bedroom apartment in the city center',
    maxLength: 500
  })
  @IsString()
  @IsOptional()
  @Length(0, 500)
  comment?: string;
}