import { describe, it, expect, vi, beforeEach } from 'vitest'
import { screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { render } from '../utils/test-utils'
import { LeadForm } from '../../components/LeadForm'
import { citiesApi, leadsApi } from '../../services/api'

// Mock the API services
const mockCitiesApi = vi.mocked(citiesApi)
const mockLeadsApi = vi.mocked(leadsApi)

vi.mock('../../services/api', () => ({
  citiesApi: {
    search: vi.fn(),
    getAll: vi.fn(),
  },
  leadsApi: {
    create: vi.fn(),
    getAll: vi.fn(),
    getById: vi.fn(),
    updateStatus: vi.fn(),
  },
}))

describe('LeadForm - Basic Functionality', () => {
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

  it('validates international phone number format', async () => {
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

  it('formats phone number correctly', async () => {
    render(<LeadForm />)
    
    const phoneInput = screen.getByLabelText(/phone number/i)
    await user.type(phoneInput, '41234567')
    
    expect(phoneInput).toHaveValue('+47 41234567')
  })
})