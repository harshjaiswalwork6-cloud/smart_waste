import api from './axios'

export const getCategories = () => api.get('/scrap/categories')
export const getCategoryById = (id) => api.get(`/scrap/categories/${id}`)
export const createListing = (data) => api.post('/scrap/listings', data)
export const getMyListings = (params) => api.get('/scrap/listings/my', { params })
export const getListingById = (id) => api.get(`/scrap/listings/${id}`)
