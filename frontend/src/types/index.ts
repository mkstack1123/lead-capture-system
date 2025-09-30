export interface City {
  readonly id: number;
  readonly geoname_id: number;
  readonly name: string;
  readonly country_code: string;
  readonly admin_code1?: string;
  readonly admin_code2?: string;
  readonly latitude: number;
  readonly longitude: number;
  readonly population?: number;
  readonly created_at: string;
  readonly updated_at: string;
}

export interface BrokerOffice {
  readonly id: number;
  readonly name: string;
  readonly city_id?: number;
  readonly city?: City;
  readonly address?: string;
  readonly phone?: string;
  readonly email?: string;
  readonly website?: string;
  readonly latitude?: number;
  readonly longitude?: number;
  readonly is_active: boolean;
  readonly created_at: string;
  readonly updated_at: string;
  readonly distance?: number;
}

export interface Lead {
  readonly id: number;
  readonly full_name: string;
  readonly phone: string;
  readonly email: string;
  readonly city_id?: number;
  readonly city?: City;
  readonly comment?: string;
  readonly broker_office_id?: number;
  readonly broker_office?: BrokerOffice;
  readonly status: LeadStatus;
  readonly created_at: string;
  readonly updated_at: string;
}

export type LeadStatus = 'new' | 'contacted' | 'qualified' | 'converted' | 'closed';

export interface CreateLeadRequest {
  readonly full_name: string;
  readonly phone: string;
  readonly email: string;
  readonly city: string;
  readonly comment?: string;
}

export interface CreateLeadResponse {
  readonly lead: Lead;
  readonly city: City;
  readonly broker_offices: readonly BrokerOffice[];
  readonly has_local_offices: boolean;
  readonly total_offices: number;
  readonly search_radius: number;
}

// Lead Assignment Types
export interface AssignBrokerResponse {
  readonly lead: Lead;
  readonly broker_office: BrokerOffice;
  readonly message: string;
}

// API Error Types
export interface ApiError {
  readonly message: string;
  readonly statusCode: number;
  readonly error?: string;
}