export const config = {
  // Toggle between 'mock' and 'production' for API calls
  API_MODE: 'mock', // Change to 'production' when real APIs are ready
  
  // Production API configuration
  API_BASE_URL: process.env.REACT_APP_API_BASE_URL || 'https://api.example.com/v1',
  
  // API endpoints
  endpoints: {
    verifyAadhaar: '/kyc/verify-aadhaar',
    fetchUserDetails: '/kyc/fetch-details',
    verifySelfie: '/kyc/verify-selfie',
    submitKyc: '/kyc/submit',
    getStatus: '/kyc/status'
  },
  
  // API request timeout (in milliseconds)
  REQUEST_TIMEOUT: 30000,
  
  // Authentication headers (if needed)
  headers: {
    'Content-Type': 'application/json',
    'X-API-Key': process.env.REACT_APP_API_KEY || '',
  }
};