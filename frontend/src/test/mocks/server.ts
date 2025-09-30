import { setupServer } from 'msw/node'
import { http, HttpResponse } from 'msw'
import { City, CreateLeadResponse, Lead, CreateLeadRequest, AssignBrokerResponse } from '../../types'

// Mock data
const mockCities: City[] = [
  {
    id: 1,
    geoname_id: 3143244,
    name: 'Oslo',
    country_code: 'NO',
    admin_code1: '12',
    latitude: 59.91273000,
    longitude: 10.74609000,
    population: 1082575,
    created_at: '2025-09-25T18:17:45.034Z',
    updated_at: '2025-09-25T18:17:45.034Z',
  },
  {
    id: 2,
    geoname_id: 3143245,
    name: 'Bergen',
    country_code: 'NO',
    admin_code1: '12',
    latitude: 60.3913,
    longitude: 5.3221,
    population: 286930,
    created_at: '2025-09-25T18:17:45.034Z',
    updated_at: '2025-09-25T18:17:45.034Z',
  },
]

const mockBrokerOffices = [
  {
    id: 1,
    name: 'Oslo Real Estate',
    city_id: 1,
    address: 'Karl Johans gate 1, 0154 Oslo',
    phone: '+47 22 00 00 00',
    email: 'oslo@realestate.no',
    website: 'https://oslo-realestate.no',
    latitude: 59.91273000,
    longitude: 10.74609000,
    is_active: true,
    created_at: '2025-09-25T18:17:45.034Z',
    updated_at: '2025-09-25T18:17:45.034Z',
    distance: 0.5,
  },
]

const mockLead: Lead = {
  id: 1,
  full_name: 'John Doe',
  phone: '+47 41234567',
  email: 'john.doe@example.com',
  city_id: 1,
  city: mockCities[0]!,
  comment: 'Looking for a 3-bedroom apartment',
  broker_office_id: 1,
  broker_office: mockBrokerOffices[0]!,
  status: 'new',
  created_at: '2025-09-25T18:17:45.034Z',
  updated_at: '2025-09-25T18:17:45.034Z',
}

const mockCreateLeadResponse: CreateLeadResponse = {
  lead: mockLead,
  city: mockCities[0]!,
  broker_offices: mockBrokerOffices,
  has_local_offices: true,
  total_offices: 1,
  search_radius: 0,
}

// Define handlers
export const handlers = [
  // Cities API
  http.get('http://localhost:5000/api/cities/search', ({ request }) => {
    const url = new URL(request.url)
    const query = url.searchParams.get('query')
    
    if (!query) {
      return HttpResponse.json([])
    }
    
    const filteredCities = mockCities.filter(city =>
      city.name.toLowerCase().includes(query.toLowerCase())
    )
    
    return HttpResponse.json(filteredCities)
  }),

  http.get('http://localhost:5000/api/cities', () => {
    return HttpResponse.json(mockCities)
  }),

  // Leads API
  http.post('http://localhost:5000/api/leads', async ({ request }) => {
    const body = (await request.json()) as CreateLeadRequest
    
    // Simulate validation
    if (!body.full_name || !body.phone || !body.email || !body.city) {
      return HttpResponse.json(
        { message: 'Missing required fields' },
        { status: 400 }
      )
    }
    
    return HttpResponse.json(mockCreateLeadResponse)
  }),

  http.patch('http://localhost:5000/api/leads/:id/assign-broker', async ({ params, request }) => {
    const id = params['id']
    const body = (await request.json()) as { broker_office_id: number }
    
    if (id === '1' && body.broker_office_id === 1) {
      const mockAssignResponse: AssignBrokerResponse = {
        lead: mockLead,
        broker_office: mockBrokerOffices[0]!,
        message: 'Lead successfully assigned to broker office',
      }
      return HttpResponse.json(mockAssignResponse)
    }
    
    return HttpResponse.json(
      { message: 'Lead or broker office not found' },
      { status: 404 }
    )
  }),
]

// Setup server
export const server = setupServer(...handlers)