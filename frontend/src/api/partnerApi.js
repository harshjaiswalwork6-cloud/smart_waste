import api from './axios'

export const createPartner = (data) => api.post('/partners', data)
export const getPartners = () => api.get('/partners')
export const getPartnerById = (id) => api.get(`/partners/${id}`)
export const updatePartner = (id, data) => api.put(`/partners/${id}`, data)
export const verifyPartner = (id) => api.patch(`/partners/${id}/verify`)
export const createBulkOrder = (data) => api.post('/partners/bulk-orders', data)
export const getBulkOrders = () => api.get('/partners/bulk-orders')
export const updateBulkOrderStatus = (id, status) => api.patch(`/partners/bulk-orders/${id}/status`, { status })
