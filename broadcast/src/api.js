import axios from 'axios'

const TOKEN_KEY = 'broadcast_token'
const REFRESH_TOKEN_KEY = 'broadcast_refresh_token'
const CSRF_TOKEN_KEY = 'csrftoken'

// Helper to get CSRF token from cookies
function getCookie(name) {
  let cookieValue = null
  if (document.cookie && document.cookie !== '') {
    const cookies = document.cookie.split(';')
    for (let i = 0; i < cookies.length; i++) {
      const cookie = cookies[i].trim()
      if (cookie.substring(0, name.length + 1) === (name + '=')) {
        cookieValue = decodeURIComponent(cookie.substring(name.length + 1))
        break
      }
    }
  }
  return cookieValue
}

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:8000/api/',
  withCredentials: true, // Allow cookies to be sent
})

// Attach token from localStorage and CSRF token to each request
api.interceptors.request.use((config) => {
  const token = localStorage.getItem(TOKEN_KEY)
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  
  // Add CSRF token if available
  const csrfToken = getCookie('csrftoken')
  if (csrfToken) {
    config.headers['X-CSRFToken'] = csrfToken
  }
  
  return config
})

// Enhanced response error handling
api.interceptors.response.use(
  (response) => response,
  (error) => {
    console.error('API Error:', {
      status: error.response?.status,
      data: error.response?.data,
      message: error.message,
    })
    return Promise.reject(error)
  }
)

console.log('API baseURL:', api.defaults.baseURL)

export function setAuthToken(token, refreshToken = null){
  if(token) {
    localStorage.setItem(TOKEN_KEY, token)
    if(refreshToken) localStorage.setItem(REFRESH_TOKEN_KEY, refreshToken)
  } else {
    localStorage.removeItem(TOKEN_KEY)
    localStorage.removeItem(REFRESH_TOKEN_KEY)
  }
}

export function getToken(){
  return localStorage.getItem(TOKEN_KEY)
}

export const authAPI = {
  login: (username, password) => api.post('users/login/', { username, password }),
  register: (username, password, password2, email, first_name = '', last_name = '') => 
    api.post('users/register/', { username, password, password2, email, first_name, last_name }),
  me: () => api.get('users/me/'),
  changePassword: (current_password, new_password, confirm_password) =>
    api.put('users/change-password/', { current_password, new_password, confirm_password }),
}

export const messagesAPI = {
  list: (params = {}) => api.get('messages/', { params }),
  create: (data) => api.post('messages/', data),
  get: (id) => api.get(`messages/${id}/`),
  update: (id, data) => api.put(`messages/${id}/`, data),
  delete: (id) => api.delete(`messages/${id}/`),
  drafts: () => api.get('messages/drafts/'),
  scheduled: () => api.get('messages/scheduled/'),
  posted: () => api.get('messages/posted/'),
  publishNow: (id) => api.post(`messages/${id}/publish_now/`, {}),
  schedule: (id, scheduled_time) => api.post(`messages/${id}/schedule_message/`, { scheduled_time }),
  cancel: (id) => api.delete(`messages/${id}/cancel/`),
  dashboard: () => api.get('messages/dashboard/'),
}

export const clientsAPI = {
  list: (params = {}) => api.get('clients/', { params }),
  create: (data) => api.post('clients/', data),
  get: (id) => api.get(`clients/${id}/`),
  update: (id, data) => api.put(`clients/${id}/`, data),
  delete: (id) => api.delete(`clients/${id}/`),
}

export const socialAPI = {
  list: () => api.get('social/'),
  create: (data) => api.post('social/', data),
  get: (id) => api.get(`social/${id}/`),
  update: (id, data) => api.put(`social/${id}/`, data),
  delete: (id) => api.delete(`social/${id}/`),
  disconnect: (id) => api.post(`social/${id}/disconnect/`, {}),
  reconnect: (id) => api.post(`social/${id}/reconnect/`, {}),
}

export const analyticsAPI = {
  list: () => api.get('analytics/'),
  get: (id) => api.get(`analytics/${id}/`),
}

export const notificationsAPI = {
  list: () => api.get('notifications/'),
  get: (id) => api.get(`notifications/${id}/`),
  markAsRead: (id) => api.post(`notifications/${id}/mark_as_read/`, {}),
}

export default api
