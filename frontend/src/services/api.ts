import axios, { AxiosError, AxiosResponse } from 'axios';
import { 
  City, 
  CreateLeadRequest, 
  CreateLeadResponse, 
  AssignBrokerResponse,
  ApiError
} from '../types';

const API_BASE_URL = (import.meta as ImportMeta & { env: Record<string, string> }).env['VITE_API_URL'] || 'http://localhost:5000/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 10000, // 10 second timeout
});

// Type-safe error handling
const handleApiError = (error: unknown): never => {
  if (axios.isAxiosError(error)) {
    const axiosError = error as AxiosError<ApiError>;
    const message = axiosError.response?.data?.message || axiosError.message || 'An unexpected error occurred';
    const statusCode = axiosError.response?.status || 500;
    
    throw new Error(`${statusCode}: ${message}`);
  }
  
  throw new Error('An unexpected error occurred');
};

// Type-safe response wrapper
const handleResponse = <T>(response: AxiosResponse<T>): T => {
  if (response.status >= 200 && response.status < 300) {
    return response.data;
  }
  throw new Error(`HTTP ${response.status}: ${response.statusText}`);
};

export const citiesApi = {
  search: async (query: string): Promise<readonly City[]> => {
    if (!query.trim()) {
      return [];
    }
    
    try {
      const response = await api.get<readonly City[]>(`/cities/search?query=${encodeURIComponent(query)}`);
      return handleResponse(response);
    } catch (error) {
      return handleApiError(error);
    }
  },
} as const;

export const leadsApi = {
  create: async (data: CreateLeadRequest): Promise<CreateLeadResponse> => {
    // Validate required fields
    if (!data.full_name?.trim()) {
      throw new Error('Full name is required');
    }
    if (!data.phone?.trim()) {
      throw new Error('Phone number is required');
    }
    if (!data.email?.trim()) {
      throw new Error('Email is required');
    }
    if (!data.city?.trim()) {
      throw new Error('City is required');
    }
    
    try {
      const response = await api.post<CreateLeadResponse>('/leads', data);
      return handleResponse(response);
    } catch (error) {
      return handleApiError(error);
    }
  },

  assignBroker: async (leadId: number, brokerOfficeId: number): Promise<AssignBrokerResponse> => {
    if (!Number.isInteger(leadId) || leadId <= 0) {
      throw new Error('Invalid lead ID');
    }
    if (!Number.isInteger(brokerOfficeId) || brokerOfficeId <= 0) {
      throw new Error('Invalid broker office ID');
    }
    
    try {
      const response = await api.patch(`/leads/${leadId}/assign-broker`, { broker_office_id: brokerOfficeId });
      return handleResponse(response);
    } catch (error) {
      return handleApiError(error);
    }
  },
} as const;