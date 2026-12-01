
import api from './axios'

// Customer APIs
export const createPickup = (data) => api.post('/pickups', data)
export const getMyPickups = (params) =>
  api.get('/pickups/my-pickups', { params })

// Agent APIs
export const getAgentPickups = (params) =>
  api.get('/pickups/agent-pickups', { params })

// Search available pickups by selected scrap category IDs
export const getAvailablePickups = (categories) =>
  api.get('/pickups/available', {
    params: { categories: categories.join(',') }
  })

// Accept and assign a pickup to the logged-in agent
export const acceptPickup = (id) =>
  api.post(`/pickups/${id}/accept`)

// Common pickup APIs
export const getPickupById = (id) =>
  api.get(`/pickups/${id}`)

export const updatePickupStatus = (id, status) =>
  api.patch(`/pickups/${id}/status`, { status })

export const updateWeight = (id, weightData) =>
  api.patch(`/pickups/${id}/weight`, weightData)

export const uploadVerificationImages = (id, formData) =>
  api.post(`/pickups/${id}/images`, formData, {
    headers: { 'Content-Type': 'multipart/form-data' }
  })
