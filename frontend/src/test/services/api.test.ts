import { describe, it, expect } from 'vitest'
import { server } from '../mocks/server'
import { http, HttpResponse } from 'msw'
import { citiesApi, leadsApi } from '../../services/api'
import { CreateLeadRequest } from '../../types'

describe('API Services', () => {
  describe('citiesApi', () => {
    it('should search cities successfully', async () => {
      const result = await citiesApi.search('Oslo')
      
      expect(result).toHaveLength(1)
      expect(result[0]?.name).toBe('Oslo')
    })

    it('should return empty array for no results', async () => {
      const result = await citiesApi.search('NonExistentCity')
      
      expect(result).toHaveLength(0)
    })

    it('should handle API errors', async () => {
      server.use(
        http.get('http://localhost:5000/api/cities/search', () => {
          return HttpResponse.json(
            { message: 'Internal Server Error' },
            { status: 500 }
          )
        })
      )

      await expect(citiesApi.search('Oslo')).rejects.toThrow()
    })
  })

  describe('leadsApi', () => {
    const validLeadData: CreateLeadRequest = {
      full_name: 'John Doe',
      phone: '+47 41234567',
      email: 'john.doe@example.com',
      city: 'Oslo',
      comment: 'Looking for a house',
    }

    it('should create lead successfully', async () => {
      const result = await leadsApi.create(validLeadData)
      
      expect(result.lead.full_name).toBe('John Doe')
      expect(result.lead.phone).toBe('+47 41234567')
      expect(result.lead.email).toBe('john.doe@example.com')
      expect(result.city.name).toBe('Oslo')
      expect(result.broker_offices).toHaveLength(1)
      expect(result.has_local_offices).toBe(true)
      expect(result.total_offices).toBe(1)
      expect(result.search_radius).toBe(0)
    })

    it('should handle validation errors', async () => {
      const invalidData: CreateLeadRequest = {
        full_name: '',
        phone: '',
        email: '',
        city: '',
      }

      await expect(leadsApi.create(invalidData)).rejects.toThrow()
    })

    it('should assign broker successfully', async () => {
      const result = await leadsApi.assignBroker(1, 1)
      
      expect(result.lead.id).toBe(1)
      expect(result.broker_office.id).toBe(1)
      expect(result.message).toBe('Lead successfully assigned to broker office')
    })

    it('should handle invalid broker assignment', async () => {
      await expect(leadsApi.assignBroker(999, 1)).rejects.toThrow()
    })
  })
})