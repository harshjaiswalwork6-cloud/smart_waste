import api from './axios'

export const createPayment = (data) => api.post('/payments', data)
export const getPaymentHistory = (params) => api.get('/payments/history', { params })
export const getWallet = () => api.get('/payments/wallet')
export const requestWithdrawal = (data) => api.post('/payments/withdraw', data)
