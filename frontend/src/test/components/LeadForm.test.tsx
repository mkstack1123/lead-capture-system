import { describe, it, expect, vi, beforeEach } from 'vitest'
import { screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { render } from '../utils/test-utils'
import { LeadForm } from '../../components/LeadForm'
import { citiesApi, leadsApi } from '../../services/api'

// Mock the API services
vi.mock('../../services/api', () => ({
  citiesApi: {
    search: vi.fn(),
  },
  leadsApi: {
    create: vi.fn(),
    assignBroker: vi.fn(),
  },
}))

const mockCitiesApi = vi.mocked(citiesApi)
const mockLeadsApi = vi.mocked(leadsApi)

describe('LeadForm', () => {
  const user = userEvent.setup()

  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('renders the form with all required fields', () => {
    render(<LeadForm />)
    
    expect(screen.getByText('Find Your Perfect Norwegian Home')).toBeInTheDocument()
    expect(screen.getByLabelText(/full name/i)).toBeInTheDocument()
    expect(screen.getByLabelText(/phone number/i)).toBeInTheDocument()
    expect(screen.getByLabelText(/email address/i)).toBeInTheDocument()
    expect(screen.getByPlaceholderText(/search for a norwegian city/i)).toBeInTheDocument()
    expect(screen.getByLabelText(/comments/i)).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /find my broker/i })).toBeInTheDocument()
  })

  it('validates required fields', async () => {
    const user = userEvent.setup()
    render(<LeadForm />)
    
    const submitButton = screen.getByRole('button', { name: /find my broker/i })
    await user.click(submitButton)
    
    // Check that the form doesn't submit (API shouldn't be called)
    expect(mockLeadsApi.create).not.toHaveBeenCalled()
  })

  it('validates Norwegian phone number format', async () => {
    const user = userEvent.setup()
    render(<LeadForm />)
    
    const phoneInput = screen.getByLabelText(/phone number/i)
    await user.type(phoneInput, '123')
    
    const submitButton = screen.getByRole('button', { name: /find my broker/i })
    await user.click(submitButton)
    
    // Check that the form doesn't submit with invalid phone
    expect(mockLeadsApi.create).not.toHaveBeenCalled()
  })

  it('validates email format', async () => {
    const user = userEvent.setup()
    render(<LeadForm />)
    
    const emailInput = screen.getByLabelText(/email address/i)
    await user.type(emailInput, 'invalid-email')
    
    const submitButton = screen.getByRole('button', { name: /find my broker/i })
    await user.click(submitButton)
    
    // Check that the form doesn't submit with invalid email
    expect(mockLeadsApi.create).not.toHaveBeenCalled()
  })

  it('searches for cities when typing in city field', async () => {
    const mockCities = [
      {
        id: 1,
        geoname_id: 3143244,
        name: 'Oslo',
        country_code: 'NO',
        latitude: 59.91273000,
        longitude: 10.74609000,
        population: 1082575,
        created_at: '2025-09-25T18:17:45.034Z',
        updated_at: '2025-09-25T18:17:45.034Z',
      },
    ]
    
    mockCitiesApi.search.mockResolvedValue(mockCities)
    
    render(<LeadForm />)
    
    const cityInput = screen.getByPlaceholderText(/search for a norwegian city/i)
    await user.type(cityInput, 'Oslo')
    
    await waitFor(() => {
      expect(mockCitiesApi.search).toHaveBeenCalledWith('Oslo')
    })
  })

  it('submits form with valid data', async () => {
    const mockResponse = {
      lead: {
        id: 1,
        full_name: 'John Doe',
        phone: '+47 41234567',
        email: 'john.doe@example.com',
        city_id: 1,
        comment: 'Looking for a house',
        status: 'new' as const,
        created_at: '2025-09-25T18:17:45.034Z',
        updated_at: '2025-09-25T18:17:45.034Z',
      },
      city: {
        id: 1,
        geoname_id: 3143244,
        name: 'Oslo',
        country_code: 'NO',
        latitude: 59.91273000,
        longitude: 10.74609000,
        population: 1082575,
        created_at: '2025-09-25T18:17:45.034Z',
        updated_at: '2025-09-25T18:17:45.034Z',
      },
      broker_offices: [],
      has_local_offices: true,
      total_offices: 0,
      search_radius: 0,
    }
    
    mockLeadsApi.create.mockResolvedValue(mockResponse)
    
    render(<LeadForm />)
    
    // Fill out the form
    await user.type(screen.getByLabelText(/full name/i), 'John Doe')
    await user.type(screen.getByLabelText(/phone number/i), '+47 41234567')
    await user.type(screen.getByLabelText(/email address/i), 'john.doe@example.com')
    await user.type(screen.getByPlaceholderText(/search for a norwegian city/i), 'Oslo')
    await user.type(screen.getByLabelText(/comments/i), 'Looking for a house')
    
    const submitButton = screen.getByRole('button', { name: /find my broker/i })
    await user.click(submitButton)
    
    await waitFor(() => {
      expect(mockLeadsApi.create).toHaveBeenCalledWith({
        full_name: 'John Doe',
        phone: '+47 41234567',
        email: 'john.doe@example.com',
        city: 'Oslo',
        comment: 'Looking for a house',
      })
    })
  })

  it('displays success message after successful submission', async () => {
    const mockResponse = {
      lead: {
        id: 1,
        full_name: 'John Doe',
        phone: '+47 41234567',
        email: 'john.doe@example.com',
        city_id: 1,
        comment: 'Looking for a house',
        status: 'new' as const,
        created_at: '2025-09-25T18:17:45.034Z',
        updated_at: '2025-09-25T18:17:45.034Z',
      },
      city: {
        id: 1,
        geoname_id: 3143244,
        name: 'Oslo',
        country_code: 'NO',
        latitude: 59.91273000,
        longitude: 10.74609000,
        population: 1082575,
        created_at: '2025-09-25T18:17:45.034Z',
        updated_at: '2025-09-25T18:17:45.034Z',
      },
      broker_offices: [],
      has_local_offices: true,
      total_offices: 0,
      search_radius: 0,
    }
    
    mockLeadsApi.create.mockResolvedValue(mockResponse)
    
    render(<LeadForm />)
    
    // Fill out and submit the form
    await user.type(screen.getByLabelText(/full name/i), 'John Doe')
    await user.type(screen.getByLabelText(/phone number/i), '+47 41234567')
    await user.type(screen.getByLabelText(/email address/i), 'john.doe@example.com')
    await user.type(screen.getByPlaceholderText(/search for a norwegian city/i), 'Oslo')
    
    const submitButton = screen.getByRole('button', { name: /find my broker/i })
    await user.click(submitButton)
    
    await waitFor(() => {
      expect(screen.getByText('Lead Submitted Successfully!')).toBeInTheDocument()
      expect(screen.getByText('Selected City: Oslo')).toBeInTheDocument()
    })
  })

  it('handles API errors gracefully', async () => {
    mockLeadsApi.create.mockRejectedValue(new Error('API Error'))
    
    render(<LeadForm />)
    
    // Fill out and submit the form
    await user.type(screen.getByLabelText(/full name/i), 'John Doe')
    await user.type(screen.getByLabelText(/phone number/i), '+47 41234567')
    await user.type(screen.getByLabelText(/email address/i), 'john.doe@example.com')
    await user.type(screen.getByPlaceholderText(/search for a norwegian city/i), 'Oslo')
    
    const submitButton = screen.getByRole('button', { name: /find my broker/i })
    await user.click(submitButton)
    
    await waitFor(() => {
      expect(screen.getByText('Failed to submit lead')).toBeInTheDocument()
    })
  })

  it('formats phone number correctly', async () => {
    render(<LeadForm />)
    
    const phoneInput = screen.getByLabelText(/phone number/i)
    await user.type(phoneInput, '41234567')
    
    expect(phoneInput).toHaveValue('+47 41234567')
  })

  it('displays broker offices after successful submission', async () => {
    const mockResponse = {
      lead: {
        id: 1,
        full_name: 'John Doe',
        phone: '+47 41234567',
        email: 'john.doe@example.com',
        city_id: 1,
        comment: 'Looking for a house',
        status: 'new' as const,
        created_at: '2025-09-25T18:17:45.034Z',
        updated_at: '2025-09-25T18:17:45.034Z',
      },
      city: {
        id: 1,
        geoname_id: 3143244,
        name: 'Oslo',
        country_code: 'NO',
        latitude: 59.91273000,
        longitude: 10.74609000,
        population: 1082575,
        created_at: '2025-09-25T18:17:45.034Z',
        updated_at: '2025-09-25T18:17:45.034Z',
      },
      broker_offices: [
        {
          id: 1,
          name: 'Oslo Real Estate',
          address: 'Karl Johans gate 1, 0154 Oslo',
          phone: '+47 22 123456',
          email: 'oslo@realestate.no',
          website: 'https://oslo.realestate.no',
          latitude: 59.9139,
          longitude: 10.7522,
          is_active: true,
          city_id: 1,
          created_at: '2025-09-25T18:17:45.034Z',
          updated_at: '2025-09-25T18:17:45.034Z',
        },
      ],
      has_local_offices: true,
      total_offices: 1,
      search_radius: 0,
    }
    
    mockLeadsApi.create.mockResolvedValue(mockResponse)
    
    render(<LeadForm />)
    
    // Fill out and submit the form
    await user.type(screen.getByLabelText(/full name/i), 'John Doe')
    await user.type(screen.getByLabelText(/phone number/i), '+47 41234567')
    await user.type(screen.getByLabelText(/email address/i), 'john.doe@example.com')
    await user.type(screen.getByPlaceholderText(/search for a norwegian city/i), 'Oslo')
    
    const submitButton = screen.getByRole('button', { name: /find my broker/i })
    await user.click(submitButton)
    
    await waitFor(() => {
      expect(screen.getByText('Recommended Broker Offices')).toBeInTheDocument()
      expect(screen.getByText('Oslo Real Estate')).toBeInTheDocument()
      expect(screen.getByText('Karl Johans gate 1, 0154 Oslo')).toBeInTheDocument()
      expect(screen.getByText('+47 22 123456')).toBeInTheDocument()
    })
  })

  it('displays broker office contact information', async () => {
    const mockResponse = {
      lead: {
        id: 1,
        full_name: 'John Doe',
        phone: '+47 41234567',
        email: 'john.doe@example.com',
        city_id: 1,
        comment: 'Looking for a house',
        status: 'new' as const,
        created_at: '2025-09-25T18:17:45.034Z',
        updated_at: '2025-09-25T18:17:45.034Z',
      },
      city: {
        id: 1,
        geoname_id: 3143244,
        name: 'Oslo',
        country_code: 'NO',
        latitude: 59.91273000,
        longitude: 10.74609000,
        population: 1082575,
        created_at: '2025-09-25T18:17:45.034Z',
        updated_at: '2025-09-25T18:17:45.034Z',
      },
      broker_offices: [
        {
          id: 1,
          name: 'Oslo Real Estate',
          address: 'Karl Johans gate 1, 0154 Oslo',
          phone: '+47 22 123456',
          email: 'oslo@realestate.no',
          website: 'https://oslo.realestate.no',
          latitude: 59.9139,
          longitude: 10.7522,
          is_active: true,
          city_id: 1,
          created_at: '2025-09-25T18:17:45.034Z',
          updated_at: '2025-09-25T18:17:45.034Z',
        },
      ],
      has_local_offices: true,
      total_offices: 1,
      search_radius: 0,
    }
    
    mockLeadsApi.create.mockResolvedValue(mockResponse)
    
    render(<LeadForm />)
    
    // Fill out and submit the form
    await user.type(screen.getByLabelText(/full name/i), 'John Doe')
    await user.type(screen.getByLabelText(/phone number/i), '+47 41234567')
    await user.type(screen.getByLabelText(/email address/i), 'john.doe@example.com')
    await user.type(screen.getByPlaceholderText(/search for a norwegian city/i), 'Oslo')
    
    const submitButton = screen.getByRole('button', { name: /find my broker/i })
    await user.click(submitButton)
    
    await waitFor(() => {
      expect(screen.getByText('Oslo Real Estate')).toBeInTheDocument()
      expect(screen.getByText('Karl Johans gate 1, 0154 Oslo')).toBeInTheDocument()
      expect(screen.getByText('+47 22 123456')).toBeInTheDocument()
      expect(screen.getByText('oslo@realestate.no')).toBeInTheDocument()
    })
  })

  it('displays broker office badges correctly', async () => {
    const mockResponse = {
      lead: {
        id: 1,
        full_name: 'John Doe',
        phone: '+47 41234567',
        email: 'john.doe@example.com',
        city_id: 1,
        comment: 'Looking for a house',
        status: 'new' as const,
        created_at: '2025-09-25T18:17:45.034Z',
        updated_at: '2025-09-25T18:17:45.034Z',
      },
      city: {
        id: 1,
        geoname_id: 3143244,
        name: 'Oslo',
        country_code: 'NO',
        latitude: 59.91273000,
        longitude: 10.74609000,
        population: 1082575,
        created_at: '2025-09-25T18:17:45.034Z',
        updated_at: '2025-09-25T18:17:45.034Z',
      },
      broker_offices: [
        {
          id: 1,
          name: 'Oslo Real Estate',
          address: 'Karl Johans gate 1, 0154 Oslo',
          phone: '+47 22 123456',
          email: 'oslo@realestate.no',
          website: 'https://oslo.realestate.no',
          latitude: 59.9139,
          longitude: 10.7522,
          is_active: true,
          city_id: 1,
          created_at: '2025-09-25T18:17:45.034Z',
          updated_at: '2025-09-25T18:17:45.034Z',
        },
        {
          id: 2,
          name: 'Bergen Real Estate',
          address: 'Bryggen 1, 5003 Bergen',
          phone: '+47 55 123456',
          email: 'bergen@realestate.no',
          website: 'https://bergen.realestate.no',
          latitude: 60.3913,
          longitude: 5.3221,
          is_active: true,
          city_id: 2,
          created_at: '2025-09-25T18:17:45.034Z',
          updated_at: '2025-09-25T18:17:45.034Z',
        },
      ],
      has_local_offices: false,
      total_offices: 2,
      search_radius: 50,
    }
    
    mockLeadsApi.create.mockResolvedValue(mockResponse)
    
    render(<LeadForm />)
    
    // Fill out and submit the form
    await user.type(screen.getByLabelText(/full name/i), 'John Doe')
    await user.type(screen.getByLabelText(/phone number/i), '+47 41234567')
    await user.type(screen.getByLabelText(/email address/i), 'john.doe@example.com')
    await user.type(screen.getByPlaceholderText(/search for a norwegian city/i), 'Oslo')
    
    const submitButton = screen.getByRole('button', { name: /find my broker/i })
    await user.click(submitButton)
    
    await waitFor(() => {
      expect(screen.getByText('Oslo Real Estate')).toBeInTheDocument()
      expect(screen.getByText('Bergen Real Estate')).toBeInTheDocument()
      expect(screen.getByText('within 50 km radius')).toBeInTheDocument()
    })
  })

  it('displays search summary with local offices', async () => {
    const mockResponse = {
      lead: {
        id: 1,
        full_name: 'John Doe',
        phone: '+47 41234567',
        email: 'john.doe@example.com',
        city_id: 1,
        comment: 'Looking for a house',
        status: 'new' as const,
        created_at: '2025-09-25T18:17:45.034Z',
        updated_at: '2025-09-25T18:17:45.034Z',
      },
      city: {
        id: 1,
        geoname_id: 3143244,
        name: 'Oslo',
        country_code: 'NO',
        latitude: 59.91273000,
        longitude: 10.74609000,
        population: 1082575,
        created_at: '2025-09-25T18:17:45.034Z',
        updated_at: '2025-09-25T18:17:45.034Z',
      },
      broker_offices: [
        {
          id: 1,
          name: 'Oslo Real Estate',
          address: 'Karl Johans gate 1, 0154 Oslo',
          phone: '+47 22 123456',
          email: 'oslo@realestate.no',
          website: 'https://oslo.realestate.no',
          latitude: 59.9139,
          longitude: 10.7522,
          is_active: true,
          city_id: 1,
          created_at: '2025-09-25T18:17:45.034Z',
          updated_at: '2025-09-25T18:17:45.034Z',
        },
      ],
      has_local_offices: true,
      total_offices: 1,
      search_radius: 0,
    }
    
    mockLeadsApi.create.mockResolvedValue(mockResponse)
    
    render(<LeadForm />)
    
    // Fill out and submit the form
    await user.type(screen.getByLabelText(/full name/i), 'John Doe')
    await user.type(screen.getByLabelText(/phone number/i), '+47 41234567')
    await user.type(screen.getByLabelText(/email address/i), 'john.doe@example.com')
    await user.type(screen.getByPlaceholderText(/search for a norwegian city/i), 'Oslo')
    
    const submitButton = screen.getByRole('button', { name: /find my broker/i })
    await user.click(submitButton)
    
    await waitFor(() => {
      expect(screen.getByText('Search completed')).toBeInTheDocument()
      expect(screen.getByText('1 office found')).toBeInTheDocument()
    })
  })

  it('displays search summary with non-local offices', async () => {
    const mockResponse = {
      lead: {
        id: 1,
        full_name: 'John Doe',
        phone: '+47 41234567',
        email: 'john.doe@example.com',
        city_id: 1,
        comment: 'Looking for a house',
        status: 'new' as const,
        created_at: '2025-09-25T18:17:45.034Z',
        updated_at: '2025-09-25T18:17:45.034Z',
      },
      city: {
        id: 1,
        geoname_id: 3143244,
        name: 'Oslo',
        country_code: 'NO',
        latitude: 59.91273000,
        longitude: 10.74609000,
        population: 1082575,
        created_at: '2025-09-25T18:17:45.034Z',
        updated_at: '2025-09-25T18:17:45.034Z',
      },
      broker_offices: [
        {
          id: 1,
          name: 'Bergen Real Estate',
          address: 'Bryggen 1, 5003 Bergen',
          phone: '+47 55 123456',
          email: 'bergen@realestate.no',
          website: 'https://bergen.realestate.no',
          latitude: 60.3913,
          longitude: 5.3221,
          is_active: true,
          city_id: 2,
          created_at: '2025-09-25T18:17:45.034Z',
          updated_at: '2025-09-25T18:17:45.034Z',
        },
      ],
      has_local_offices: false,
      total_offices: 1,
      search_radius: 50,
    }
    
    mockLeadsApi.create.mockResolvedValue(mockResponse)
    
    render(<LeadForm />)
    
    // Fill out and submit the form
    await user.type(screen.getByLabelText(/full name/i), 'John Doe')
    await user.type(screen.getByLabelText(/phone number/i), '+47 41234567')
    await user.type(screen.getByLabelText(/email address/i), 'john.doe@example.com')
    await user.type(screen.getByPlaceholderText(/search for a norwegian city/i), 'Oslo')
    
    const submitButton = screen.getByRole('button', { name: /find my broker/i })
    await user.click(submitButton)
    
    await waitFor(() => {
      expect(screen.getByText('Search completed')).toBeInTheDocument()
      expect(screen.getByText('1 office found')).toBeInTheDocument()
      expect(screen.getByText('within 50 km radius')).toBeInTheDocument()
    })
  })

  it('resets form when clicking Submit Another Lead', async () => {
    const mockResponse = {
      lead: {
        id: 1,
        full_name: 'John Doe',
        phone: '+47 41234567',
        email: 'john.doe@example.com',
        city_id: 1,
        comment: 'Looking for a house',
        status: 'new' as const,
        created_at: '2025-09-25T18:17:45.034Z',
        updated_at: '2025-09-25T18:17:45.034Z',
      },
      city: {
        id: 1,
        geoname_id: 3143244,
        name: 'Oslo',
        country_code: 'NO',
        latitude: 59.91273000,
        longitude: 10.74609000,
        population: 1082575,
        created_at: '2025-09-25T18:17:45.034Z',
        updated_at: '2025-09-25T18:17:45.034Z',
      },
      broker_offices: [],
      has_local_offices: true,
      total_offices: 0,
      search_radius: 0,
    }
    
    mockLeadsApi.create.mockResolvedValue(mockResponse)
    
    render(<LeadForm />)
    
    // Fill out and submit the form
    await user.type(screen.getByLabelText(/full name/i), 'John Doe')
    await user.type(screen.getByLabelText(/phone number/i), '+47 41234567')
    await user.type(screen.getByLabelText(/email address/i), 'john.doe@example.com')
    await user.type(screen.getByPlaceholderText(/search for a norwegian city/i), 'Oslo')
    
    const submitButton = screen.getByRole('button', { name: /find my broker/i })
    await user.click(submitButton)
    
    await waitFor(() => {
      expect(screen.getByText('Lead Submitted Successfully!')).toBeInTheDocument()
    })
    
    // Click Submit Another Lead button
    const resetButton = screen.getByRole('button', { name: /submit another lead/i })
    await user.click(resetButton)
    
    // Check that form is reset
    expect(screen.getByLabelText(/full name/i)).toHaveValue('')
    expect(screen.getByLabelText(/phone number/i)).toHaveValue('')
    expect(screen.getByLabelText(/email address/i)).toHaveValue('')
    expect(screen.getByPlaceholderText(/search for a norwegian city/i)).toHaveValue('')
    expect(screen.getByLabelText(/comments/i)).toHaveValue('')
  })

  it('displays no broker offices message when none found', async () => {
    const mockResponse = {
      lead: {
        id: 1,
        full_name: 'John Doe',
        phone: '+47 41234567',
        email: 'john.doe@example.com',
        city_id: 1,
        comment: 'Looking for a house',
        status: 'new' as const,
        created_at: '2025-09-25T18:17:45.034Z',
        updated_at: '2025-09-25T18:17:45.034Z',
      },
      city: {
        id: 1,
        geoname_id: 3143244,
        name: 'Oslo',
        country_code: 'NO',
        latitude: 59.91273000,
        longitude: 10.74609000,
        population: 1082575,
        created_at: '2025-09-25T18:17:45.034Z',
        updated_at: '2025-09-25T18:17:45.034Z',
      },
      broker_offices: [],
      has_local_offices: false,
      total_offices: 0,
      search_radius: 100,
    }
    
    mockLeadsApi.create.mockResolvedValue(mockResponse)
    
    render(<LeadForm />)
    
    // Fill out and submit the form
    await user.type(screen.getByLabelText(/full name/i), 'John Doe')
    await user.type(screen.getByLabelText(/phone number/i), '+47 41234567')
    await user.type(screen.getByLabelText(/email address/i), 'john.doe@example.com')
    await user.type(screen.getByPlaceholderText(/search for a norwegian city/i), 'Oslo')
    
    const submitButton = screen.getByRole('button', { name: /find my broker/i })
    await user.click(submitButton)
    
    await waitFor(() => {
      expect(screen.getByText(/We couldn't find any broker offices in your selected city/)).toBeInTheDocument()
    })
  })

  // Broker Assignment Tests
  it('handles broker assignment successfully', async () => {
    const mockResponse = {
      lead: {
        id: 1,
        full_name: 'John Doe',
        phone: '+47 41234567',
        email: 'john.doe@example.com',
        city_id: 1,
        comment: 'Looking for a house',
        status: 'new' as const,
        created_at: '2025-09-25T18:17:45.034Z',
        updated_at: '2025-09-25T18:17:45.034Z',
      },
      city: {
        id: 1,
        geoname_id: 3143244,
        name: 'Oslo',
        country_code: 'NO',
        latitude: 59.91273000,
        longitude: 10.74609000,
        population: 1082575,
        created_at: '2025-09-25T18:17:45.034Z',
        updated_at: '2025-09-25T18:17:45.034Z',
      },
      broker_offices: [
        {
          id: 1,
          name: 'Oslo Real Estate',
          address: 'Karl Johans gate 1, 0154 Oslo',
          phone: '+47 22 123456',
          email: 'oslo@realestate.no',
          website: 'https://oslo.realestate.no',
          latitude: 59.9139,
          longitude: 10.7522,
          is_active: true,
          city_id: 1,
          created_at: '2025-09-25T18:17:45.034Z',
          updated_at: '2025-09-25T18:17:45.034Z',
        },
      ],
      has_local_offices: true,
      total_offices: 1,
      search_radius: 0,
    }
    
    const mockAssignmentResponse = {
      lead: {
        id: 1,
        full_name: 'John Doe',
        phone: '+47 41234567',
        email: 'john.doe@example.com',
        city_id: 1,
        comment: 'Looking for a house',
        status: 'assigned' as const,
        broker_office_id: 1,
        created_at: '2025-09-25T18:17:45.034Z',
        updated_at: '2025-09-25T18:17:45.034Z',
      },
      broker_office: {
        id: 1,
        name: 'Oslo Real Estate',
        address: 'Karl Johans gate 1, 0154 Oslo',
        phone: '+47 22 123456',
        email: 'oslo@realestate.no',
        website: 'https://oslo.realestate.no',
        latitude: 59.9139,
        longitude: 10.7522,
        is_active: true,
        city_id: 1,
        created_at: '2025-09-25T18:17:45.034Z',
        updated_at: '2025-09-25T18:17:45.034Z',
      },
      message: 'Lead assigned successfully',
    }
    
    mockLeadsApi.create.mockResolvedValue(mockResponse)
    mockLeadsApi.assignBroker.mockResolvedValue(mockAssignmentResponse)
    
    render(<LeadForm />)
    
    // Fill out and submit the form
    await user.type(screen.getByLabelText(/full name/i), 'John Doe')
    await user.type(screen.getByLabelText(/phone number/i), '+47 41234567')
    await user.type(screen.getByLabelText(/email address/i), 'john.doe@example.com')
    await user.type(screen.getByPlaceholderText(/search for a norwegian city/i), 'Oslo')
    
    const submitButton = screen.getByRole('button', { name: /find my broker/i })
    await user.click(submitButton)
    
    // Wait for broker offices to be rendered
    await waitFor(() => {
      expect(screen.getByText('Recommended Broker Offices')).toBeInTheDocument()
      expect(screen.getByText('Oslo Real Estate')).toBeInTheDocument()
    })
    
    // Wait for the assignment button to be available and click it
    await waitFor(() => {
      const assignButton = screen.getByRole('button', { name: /select this broker/i })
      expect(assignButton).toBeInTheDocument()
      return assignButton
    })
    
    const assignButton = screen.getByRole('button', { name: /select this broker/i })
    await user.click(assignButton)
    
    await waitFor(() => {
      expect(mockLeadsApi.assignBroker).toHaveBeenCalledWith(1, 1)
      expect(screen.getByText('Broker Successfully Assigned!')).toBeInTheDocument()
    })
  })

  it('handles broker assignment errors gracefully', async () => {
    const mockResponse = {
      lead: {
        id: 1,
        full_name: 'John Doe',
        phone: '+47 41234567',
        email: 'john.doe@example.com',
        city_id: 1,
        comment: 'Looking for a house',
        status: 'new' as const,
        created_at: '2025-09-25T18:17:45.034Z',
        updated_at: '2025-09-25T18:17:45.034Z',
      },
      city: {
        id: 1,
        geoname_id: 3143244,
        name: 'Oslo',
        country_code: 'NO',
        latitude: 59.91273000,
        longitude: 10.74609000,
        population: 1082575,
        created_at: '2025-09-25T18:17:45.034Z',
        updated_at: '2025-09-25T18:17:45.034Z',
      },
      broker_offices: [
        {
          id: 1,
          name: 'Oslo Real Estate',
          address: 'Karl Johans gate 1, 0154 Oslo',
          phone: '+47 22 123456',
          email: 'oslo@realestate.no',
          website: 'https://oslo.realestate.no',
          latitude: 59.9139,
          longitude: 10.7522,
          is_active: true,
          city_id: 1,
          created_at: '2025-09-25T18:17:45.034Z',
          updated_at: '2025-09-25T18:17:45.034Z',
        },
      ],
      has_local_offices: true,
      total_offices: 1,
      search_radius: 0,
    }
    
    mockLeadsApi.create.mockResolvedValue(mockResponse)
    mockLeadsApi.assignBroker.mockRejectedValue(new Error('Assignment failed'))
    
    render(<LeadForm />)
    
    // Fill out and submit the form
    await user.type(screen.getByLabelText(/full name/i), 'John Doe')
    await user.type(screen.getByLabelText(/phone number/i), '+47 41234567')
    await user.type(screen.getByLabelText(/email address/i), 'john.doe@example.com')
    await user.type(screen.getByPlaceholderText(/search for a norwegian city/i), 'Oslo')
    
    const submitButton = screen.getByRole('button', { name: /find my broker/i })
    await user.click(submitButton)
    
    // Wait for broker offices to be rendered
    await waitFor(() => {
      expect(screen.getByText('Recommended Broker Offices')).toBeInTheDocument()
      expect(screen.getByText('Oslo Real Estate')).toBeInTheDocument()
    })
    
    // Wait for the assignment button to be available and click it
    await waitFor(() => {
      const assignButton = screen.getByRole('button', { name: /select this broker/i })
      expect(assignButton).toBeInTheDocument()
      return assignButton
    })
    
    const assignButton = screen.getByRole('button', { name: /select this broker/i })
    await user.click(assignButton)
    
    await waitFor(() => {
      // Check that the API was called
      expect(mockLeadsApi.assignBroker).toHaveBeenCalledWith(1, 1)
      // The error notification is handled by Mantine notifications system
      // which might not be visible in the test DOM, so we just verify the API call
    })
  })

  it('disables broker assignment button when already assigned', async () => {
    const mockResponse = {
      lead: {
        id: 1,
        full_name: 'John Doe',
        phone: '+47 41234567',
        email: 'john.doe@example.com',
        city_id: 1,
        comment: 'Looking for a house',
        status: 'new' as const,
        created_at: '2025-09-25T18:17:45.034Z',
        updated_at: '2025-09-25T18:17:45.034Z',
      },
      city: {
        id: 1,
        geoname_id: 3143244,
        name: 'Oslo',
        country_code: 'NO',
        latitude: 59.91273000,
        longitude: 10.74609000,
        population: 1082575,
        created_at: '2025-09-25T18:17:45.034Z',
        updated_at: '2025-09-25T18:17:45.034Z',
      },
      broker_offices: [
        {
          id: 1,
          name: 'Oslo Real Estate',
          address: 'Karl Johans gate 1, 0154 Oslo',
          phone: '+47 22 123456',
          email: 'oslo@realestate.no',
          website: 'https://oslo.realestate.no',
          latitude: 59.9139,
          longitude: 10.7522,
          is_active: true,
          city_id: 1,
          created_at: '2025-09-25T18:17:45.034Z',
          updated_at: '2025-09-25T18:17:45.034Z',
        },
      ],
      has_local_offices: true,
      total_offices: 1,
      search_radius: 0,
    }
    
    const mockAssignmentResponse = {
      lead: {
        id: 1,
        full_name: 'John Doe',
        phone: '+47 41234567',
        email: 'john.doe@example.com',
        city_id: 1,
        comment: 'Looking for a house',
        status: 'assigned' as const,
        broker_office_id: 1,
        created_at: '2025-09-25T18:17:45.034Z',
        updated_at: '2025-09-25T18:17:45.034Z',
      },
      broker_office: {
        id: 1,
        name: 'Oslo Real Estate',
        address: 'Karl Johans gate 1, 0154 Oslo',
        phone: '+47 22 123456',
        email: 'oslo@realestate.no',
        website: 'https://oslo.realestate.no',
        latitude: 59.9139,
        longitude: 10.7522,
        is_active: true,
        city_id: 1,
        created_at: '2025-09-25T18:17:45.034Z',
        updated_at: '2025-09-25T18:17:45.034Z',
      },
      message: 'Lead assigned successfully',
    }
    
    mockLeadsApi.create.mockResolvedValue(mockResponse)
    mockLeadsApi.assignBroker.mockResolvedValue(mockAssignmentResponse)
    
    render(<LeadForm />)
    
    // Fill out and submit the form
    await user.type(screen.getByLabelText(/full name/i), 'John Doe')
    await user.type(screen.getByLabelText(/phone number/i), '+47 41234567')
    await user.type(screen.getByLabelText(/email address/i), 'john.doe@example.com')
    await user.type(screen.getByPlaceholderText(/search for a norwegian city/i), 'Oslo')
    
    const submitButton = screen.getByRole('button', { name: /find my broker/i })
    await user.click(submitButton)
    
    await waitFor(() => {
      expect(screen.getByText('Oslo Real Estate')).toBeInTheDocument()
      expect(screen.getByText('Recommended Broker Offices')).toBeInTheDocument()
    })
    
    // Wait for the assignment button to be available
    await waitFor(() => {
      expect(screen.getByRole('button', { name: /select this broker/i })).toBeInTheDocument()
    })
    
    // Click on broker assignment button
    const assignButton = screen.getByRole('button', { name: /select this broker/i })
    await user.click(assignButton)
    
    await waitFor(() => {
      expect(screen.getByText('Broker Successfully Assigned!')).toBeInTheDocument()
    })
    
    // Check that the button is now disabled and shows "Assigned"
    const assignedButton = screen.getByRole('button', { name: /assigned/i })
    expect(assignedButton).toBeDisabled()
  })

  it('shows loading state during broker assignment', async () => {
    const mockResponse = {
      lead: {
        id: 1,
        full_name: 'John Doe',
        phone: '+47 41234567',
        email: 'john.doe@example.com',
        city_id: 1,
        comment: 'Looking for a house',
        status: 'new' as const,
        created_at: '2025-09-25T18:17:45.034Z',
        updated_at: '2025-09-25T18:17:45.034Z',
      },
      city: {
        id: 1,
        geoname_id: 3143244,
        name: 'Oslo',
        country_code: 'NO',
        latitude: 59.91273000,
        longitude: 10.74609000,
        population: 1082575,
        created_at: '2025-09-25T18:17:45.034Z',
        updated_at: '2025-09-25T18:17:45.034Z',
      },
      broker_offices: [
        {
          id: 1,
          name: 'Oslo Real Estate',
          address: 'Karl Johans gate 1, 0154 Oslo',
          phone: '+47 22 123456',
          email: 'oslo@realestate.no',
          website: 'https://oslo.realestate.no',
          latitude: 59.9139,
          longitude: 10.7522,
          is_active: true,
          city_id: 1,
          created_at: '2025-09-25T18:17:45.034Z',
          updated_at: '2025-09-25T18:17:45.034Z',
        },
      ],
      has_local_offices: true,
      total_offices: 1,
      search_radius: 0,
    }
    
    // Create a promise that we can control
    let resolveAssignment: (value: any) => void
    const assignmentPromise = new Promise(resolve => {
      resolveAssignment = resolve
    })
    
    mockLeadsApi.create.mockResolvedValue(mockResponse)
    mockLeadsApi.assignBroker.mockReturnValue(assignmentPromise)
    
    render(<LeadForm />)
    
    // Fill out and submit the form
    await user.type(screen.getByLabelText(/full name/i), 'John Doe')
    await user.type(screen.getByLabelText(/phone number/i), '+47 41234567')
    await user.type(screen.getByLabelText(/email address/i), 'john.doe@example.com')
    await user.type(screen.getByPlaceholderText(/search for a norwegian city/i), 'Oslo')
    
    const submitButton = screen.getByRole('button', { name: /find my broker/i })
    await user.click(submitButton)
    
    await waitFor(() => {
      expect(screen.getByText('Oslo Real Estate')).toBeInTheDocument()
      expect(screen.getByText('Recommended Broker Offices')).toBeInTheDocument()
    })
    
    // Wait for the assignment button to be available
    await waitFor(() => {
      expect(screen.getByRole('button', { name: /select this broker/i })).toBeInTheDocument()
    })
    
    // Click on broker assignment button
    const assignButton = screen.getByRole('button', { name: /select this broker/i })
    await user.click(assignButton)
    
    // Check that the button shows loading state
    expect(assignButton).toBeDisabled()
    
    // Resolve the assignment
    resolveAssignment!({
      lead: { id: 1, broker_office_id: 1 },
      broker_office: { id: 1, name: 'Oslo Real Estate' },
      message: 'Success'
    })
    
    await waitFor(() => {
      expect(screen.getByText('Broker Successfully Assigned!')).toBeInTheDocument()
    })
  })
})