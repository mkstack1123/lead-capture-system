import { Injectable, HttpException, HttpStatus } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import axios from 'axios';

export interface GeoNamesCity {
  geonameId: number;
  name: string;
  countryCode: string;
  adminCode1: string;
  adminCode2: string;
  lat: number;
  lng: number;
  population: number;
}

export interface GeoNamesResponse {
  geonames: GeoNamesCity[];
}

@Injectable()
export class GeoNamesService {
  private readonly baseUrl = 'http://api.geonames.org';
  private readonly username: string;

  constructor(private configService: ConfigService) {
    this.username = this.configService.get<string>('GEO_NAMES_USERNAME', 'demo');
  }

  async searchCities(query: string, countryCode: string = 'NO'): Promise<GeoNamesCity[]> {
    try {
      const response = await axios.get<GeoNamesResponse>(`${this.baseUrl}/searchJSON`, {
        params: {
          q: query,
          country: countryCode,
          maxRows: 10,
          username: this.username,
          featureClass: 'P', // Populated places
          orderby: 'population',
        },
      });

      return response.data.geonames || [];
    } catch (error) {
      // Log error in development only
      if (process.env.NODE_ENV === 'development') {
        console.error('GeoNames API error:', error.message);
      }
      throw new HttpException(
        'Failed to fetch city data from GeoNames API',
        HttpStatus.SERVICE_UNAVAILABLE,
      );
    }
  }

  async getCityById(geonameId: number): Promise<GeoNamesCity | null> {
    try {
      const response = await axios.get<GeoNamesCity>(`${this.baseUrl}/getJSON`, {
        params: {
          geonameId,
          username: this.username,
        },
      });

      return response.data;
    } catch (error) {
      // Log error in development only
      if (process.env.NODE_ENV === 'development') {
        console.error('GeoNames API error:', error.message);
      }
      return null;
    }
  }

  calculateDistance(lat1: number, lon1: number, lat2: number, lon2: number): number {
    const R = 6371; // Earth's radius in kilometers
    const dLat = this.toRadians(lat2 - lat1);
    const dLon = this.toRadians(lon2 - lon1);
    const a =
      Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos(this.toRadians(lat1)) * Math.cos(this.toRadians(lat2)) *
      Math.sin(dLon / 2) * Math.sin(dLon / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return R * c;
  }

  private toRadians(degrees: number): number {
    return degrees * (Math.PI / 180);
  }
}