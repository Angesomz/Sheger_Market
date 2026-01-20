// utils/constants/app.js
export const APP_CONFIG = {
  name: 'Sheger Market',
  description: 'Your premier online marketplace',
  version: '1.0.0',
}

export const ROUTES = {
  HOME: '/',
  PRODUCTS: '/products',
  LOGIN: '/login',
  REGISTER: '/register',
  CART: '/cart',
  PROFILE: '/profile',
}

// utils/constants/api.js
export const API_ENDPOINTS = {
  AUTH: {
    LOGIN: '/auth/login/',
    REGISTER: '/auth/register/',
    PROFILE: '/auth/profile/',
    LOGOUT: '/auth/logout/',
  },
  PRODUCTS: {
    LIST: '/products/',
    DETAIL: '/products/:id/',
    CATEGORIES: '/categories/',
    SEARCH: '/products/search/',
  },
  CART: {
    LIST: '/cart/',
    ADD: '/cart/add/',
    UPDATE: '/cart/update/',
    REMOVE: '/cart/remove/',
    CLEAR: '/cart/clear/',
  },
}

// utils/index.js
export * from './constants/app'
export * from './constants/api'
export * from './helpers/formatters'
export * from './helpers/validators'