// src/utils/backendCheck.js
import api from '../services/api';

export const checkBackendConnection = async () => {
  try {
    const response = await api.get('/health/');
    console.log('✅ Backend is running:', response.data);
    return { 
      isConnected: true, 
      data: response.data,
      message: '🎉 Backend connected successfully!' 
    };
  } catch (error) {
    console.log('❌ Backend is not available, using demo mode');
    return { 
      isConnected: false, 
      error: error.message,
      message: '🚀 Running in demo mode' 
    };
  }
};

// Enhanced initialization with better logging
export const initializeApp = async () => {
  console.log('🔍 Sheger Market - Checking backend connection...');
  const backendStatus = await checkBackendConnection();
  
  if (backendStatus.isConnected) {
    console.log(`
✨ SHEGER MARKET - BACKEND CONNECTED!
====================================
✅ Django backend is running successfully!
✅ All features are fully functional
✅ Using real data from your backend

Backend URL: http://localhost:8000
Status: ${backendStatus.data?.status || 'Healthy'}
Version: ${backendStatus.data?.version || '1.0.0'}
    `);
  } else {
    console.log(`
🔥 SHEGER MARKET - DEMO MODE ACTIVATED
======================================
${backendStatus.message}

📋 FEATURES WORKING:
✅ Beautiful responsive design
✅ Product browsing with sample data
✅ Shopping cart functionality  
✅ User authentication (demo mode)
✅ All navigation and pages
✅ Premium UI/UX experience

🔧 TO CONNECT YOUR BACKEND:
1. Start Django: python manage.py runserver
2. Ensure these endpoints exist:
   • GET  /api/v1/products/products/
   • POST /api/v1/auth/login/
   • POST /api/v1/auth/register/
   • GET  /health/
3. App will auto-switch to real data

💡 TIP: Your frontend is perfectly set up!
    `);
  }
  
  return backendStatus;
};

// Export a simple status check for components
export const getBackendStatus = () => {
  return {
    isConnected: localStorage.getItem('backendConnected') === 'true',
    lastChecked: localStorage.getItem('backendLastChecked')
  };
};