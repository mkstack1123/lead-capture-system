// Simple mock data without importing actual entities to avoid TypeORM dependencies

// Mock City data
export const mockCities = [
  {
    id: 1,
    geoname_id: 3143244,
    name: 'Oslo',
    country_code: 'NO',
    admin_code1: '03',
    admin_code2: '0301',
    latitude: 59.9139,
    longitude: 10.7522,
    population: 697010,
    broker_offices: [],
    leads: [],
    created_at: new Date('2024-01-01'),
    updated_at: new Date('2024-01-01'),
  },
  {
    id: 2,
    geoname_id: 3161732,
    name: 'Bergen',
    country_code: 'NO',
    admin_code1: '12',
    admin_code2: '1201',
    latitude: 60.3913,
    longitude: 5.3221,
    population: 286930,
    broker_offices: [],
    leads: [],
    created_at: new Date('2024-01-01'),
    updated_at: new Date('2024-01-01'),
  },
  {
    id: 3,
    geoname_id: 3133895,
    name: 'Trondheim',
    country_code: 'NO',
    admin_code1: '50',
    admin_code2: '5001',
    latitude: 63.4305,
    longitude: 10.3951,
    population: 205332,
    broker_offices: [],
    leads: [],
    created_at: new Date('2024-01-01'),
    updated_at: new Date('2024-01-01'),
  },
];

// Mock BrokerOffice data
export const mockBrokerOffices = [
  {
    id: 1,
    name: 'Oslo Real Estate',
    city_id: 1,
    city: mockCities[0],
    address: 'Karl Johans gate 1, 0154 Oslo',
    phone: '+47 22 123 4567',
    email: 'oslo@realestate.no',
    website: 'https://oslo-realestate.no',
    latitude: 59.9139,
    longitude: 10.7522,
    is_active: true,
    leads: [],
    created_at: new Date('2024-01-01'),
    updated_at: new Date('2024-01-01'),
  },
  {
    id: 2,
    name: 'Bergen Properties',
    city_id: 2,
    city: mockCities[1],
    address: 'Bryggen 1, 5003 Bergen',
    phone: '+47 55 123 4567',
    email: 'bergen@properties.no',
    website: 'https://bergen-properties.no',
    latitude: 60.3913,
    longitude: 5.3221,
    is_active: true,
    leads: [],
    created_at: new Date('2024-01-01'),
    updated_at: new Date('2024-01-01'),
  },
  {
    id: 3,
    name: 'Trondheim Homes',
    city_id: 3,
    city: mockCities[2],
    address: 'Nidaros Cathedral Square 1, 7030 Trondheim',
    phone: '+47 73 123 4567',
    email: 'trondheim@homes.no',
    website: 'https://trondheim-homes.no',
    latitude: 63.4305,
    longitude: 10.3951,
    is_active: true,
    leads: [],
    created_at: new Date('2024-01-01'),
    updated_at: new Date('2024-01-01'),
  },
];

// Mock Lead data
export const mockLeads = [
  {
    id: 1,
    full_name: 'John Doe',
    phone: '+47 41234567',
    email: 'john.doe@example.com',
    city_id: 1,
    city: mockCities[0],
    comment: 'Looking for a house in Oslo',
    broker_office_id: undefined,
    broker_office: mockBrokerOffices[0],
    status: 'pending',
    created_at: new Date('2024-01-01'),
    updated_at: new Date('2024-01-01'),
  },
  {
    id: 2,
    full_name: 'Jane Smith',
    phone: '+47 98765432',
    email: 'jane.smith@example.com',
    city_id: 2,
    city: mockCities[1],
    comment: 'Interested in Bergen properties',
    broker_office_id: undefined,
    broker_office: mockBrokerOffices[0],
    status: 'pending',
    created_at: new Date('2024-01-01'),
    updated_at: new Date('2024-01-01'),
  },
  {
    id: 3,
    full_name: 'Erik Hansen',
    phone: '+47 55555555',
    email: 'erik.hansen@example.com',
    city_id: 3,
    city: mockCities[2],
    comment: 'Looking for apartment in Trondheim',
    broker_office_id: undefined,
    broker_office: mockBrokerOffices[0],
    status: 'pending',
    created_at: new Date('2024-01-01'),
    updated_at: new Date('2024-01-01'),
  },
];

// Mock CreateLeadDto data
export const mockCreateLeadDtos = [
  {
    full_name: 'John Doe',
    phone: '+47 41234567',
    email: 'john.doe@example.com',
    city: 'Oslo',
    comment: 'Looking for a house in Oslo',
  },
  {
    full_name: 'Jane Smith',
    phone: '+47 98765432',
    email: 'jane.smith@example.com',
    city: 'Bergen',
    comment: 'Interested in Bergen properties',
  },
  {
    full_name: 'Erik Hansen',
    phone: '+47 55555555',
    email: 'erik.hansen@example.com',
    city: 'Trondheim',
    comment: 'Looking for apartment in Trondheim',
  },
];

// Mock GeoNames response data
export const mockGeoNamesResponses = {
  'Oslo': [
    {
      geonameId: 3143244,
      name: 'Oslo',
      countryName: 'Norway',
      lat: '59.9139',
      lng: '10.7522',
      population: 697010,
    },
  ],
  'Bergen': [
    {
      geonameId: 3161732,
      name: 'Bergen',
      countryName: 'Norway',
      lat: '60.3913',
      lng: '5.3221',
      population: 286930,
    },
  ],
  'Trondheim': [
    {
      geonameId: 3133895,
      name: 'Trondheim',
      countryName: 'Norway',
      lat: '63.4305',
      lng: '10.3951',
      population: 205332,
    },
  ],
};

// Mock updated lead with broker assignment
export const mockUpdatedLead = {
  id: 1,
  full_name: 'John Doe',
  phone: '+47 41234567',
  email: 'john.doe@example.com',
  city_id: 1,
  city: mockCities[0],
  comment: 'Looking for a house in Oslo',
  broker_office_id: 1,
  broker_office: mockBrokerOffices[0],
  status: 'pending',
  created_at: new Date('2024-01-01'),
  updated_at: new Date('2024-01-01'),
};

// Helper functions
export const getMockCity = (name: string) => {
  return mockCities.find(city => city.name === name);
};

export const getMockBrokerOffices = (cityId: number) => {
  return mockBrokerOffices.filter(office => office.city_id === cityId);
};

export const getMockCreateLeadDto = (index: number) => {
  return mockCreateLeadDtos[index];
};

export const getMockGeoNamesResponse = (cityName: string) => {
  return (mockGeoNamesResponses as any)[cityName] || [];
};

// Mock repository factory
export const createMockRepository = (data: any[]) => ({
  find: jest.fn().mockResolvedValue(data),
  findOne: jest.fn().mockResolvedValue(data[0]),
  create: jest.fn().mockImplementation((entity) => ({ ...entity, id: Date.now() })),
  save: jest.fn().mockResolvedValue(data[0]),
  update: jest.fn().mockResolvedValue({ affected: 1 }),
  delete: jest.fn().mockResolvedValue({ affected: 1 }),
  createQueryBuilder: jest.fn().mockReturnValue({
    where: jest.fn().mockReturnThis(),
    orderBy: jest.fn().mockReturnThis(),
    limit: jest.fn().mockReturnThis(),
    getMany: jest.fn().mockResolvedValue(data),
  }),
});