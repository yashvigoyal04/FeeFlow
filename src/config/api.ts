// API Configuration for EduPay Frontend

export const API_CONFIG = {
  // Backend API Base URL
  BACKEND_URL: import.meta.env.VITE_BACKEND_URL || 'https://edupay-backend-route-mailpit.apps.6874b89c8a3a4d1edcbc3a95.am1.techzone.ibm.com',
  
  // API Connect Gateway URL (when using IBM API Connect)
  API_CONNECT_URL: import.meta.env.VITE_API_CONNECT_URL || '',
  
  // API Connect Authentication
  API_CONNECT_CLIENT_ID: import.meta.env.VITE_API_CONNECT_CLIENT_ID || '',
  API_CONNECT_CLIENT_SECRET: import.meta.env.VITE_API_CONNECT_CLIENT_SECRET || '',
  
  // Use API Connect Gateway if available, otherwise use direct backend
  get BASE_URL() {
    return this.API_CONNECT_URL || this.BACKEND_URL;
  },
  
  // API Endpoints
  ENDPOINTS: {
    HEALTH: '/api/health',
    INFO: '/api/info',
    CREATE_ORDER: '/api/create-order'
  },
  
  // Razorpay Configuration
  RAZORPAY: {
    TEST_KEY: 'rzp_test_aEVXtHkM2In0aJ',
    LIVE_KEY: import.meta.env.VITE_RAZORPAY_KEY || 'rzp_test_aEVXtHkM2In0aJ'
  }
};

// Helper function to get full API URL
export const getApiUrl = (endpoint: string): string => {
  return `${API_CONFIG.BASE_URL}${endpoint}`;
};

// Helper function to check if API Connect is being used
export const isUsingApiConnect = (): boolean => {
  return !!API_CONFIG.API_CONNECT_URL;
};

// Helper function to get API Connect headers
export const getApiConnectHeaders = (): Record<string, string> => {
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
  };
  
  if (isUsingApiConnect() && API_CONFIG.API_CONNECT_CLIENT_ID) {
    headers['X-IBM-Client-Id'] = API_CONFIG.API_CONNECT_CLIENT_ID;
    if (API_CONFIG.API_CONNECT_CLIENT_SECRET) {
      headers['X-IBM-Client-Secret'] = API_CONFIG.API_CONNECT_CLIENT_SECRET;
    }
  }
  
  return headers;
};

export default API_CONFIG;
