import { config } from './config';
import mockApiService from './mockApi';

class ApiClient {
  constructor() {
    this.baseURL = config.API_BASE_URL;
    this.headers = config.headers;
    this.timeout = config.REQUEST_TIMEOUT;
  }

  async request(endpoint, options = {}) {
    const url = `${this.baseURL}${endpoint}`;
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), this.timeout);

    try {
      const response = await fetch(url, {
        ...options,
        headers: {
          ...this.headers,
          ...options.headers,
        },
        signal: controller.signal,
      });

      clearTimeout(timeoutId);

      if (!response.ok) {
        throw new Error(`API Error: ${response.status} ${response.statusText}`);
      }

      return await response.json();
    } catch (error) {
      clearTimeout(timeoutId);
      
      if (error.name === 'AbortError') {
        throw new Error('Request timeout. Please try again.');
      }
      
      throw error;
    }
  }

  async post(endpoint, data) {
    return this.request(endpoint, {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  async get(endpoint) {
    return this.request(endpoint, {
      method: 'GET',
    });
  }
}

// Create API service that switches between mock and real based on config
const createApiService = () => {
  if (config.API_MODE === 'mock') {
    console.log('🔧 Using Mock API Service');
    return {
      verifyAadhaar: mockApiService.verifyAadhar,
      fetchUserDetails: mockApiService.fetchAadharDetails,
      verifySelfie: mockApiService.processSelfie,
      submitKyc: mockApiService.submitKycData,
      getStatus: mockApiService.getApiStatus,
    };
  }

  console.log('🌐 Using Production API Service');
  const client = new ApiClient();

  return {
    verifyAadhaar: async (aadharData) => {
      return client.post(config.endpoints.verifyAadhaar, aadharData);
    },

    fetchUserDetails: async (aadharNumber) => {
      return client.post(config.endpoints.fetchUserDetails, { aadharNumber });
    },

    verifySelfie: async (selfieData, userDetails) => {
      return client.post(config.endpoints.verifySelfie, {
        selfieData,
        userDetails,
      });
    },

    submitKyc: async (kycData) => {
      return client.post(config.endpoints.submitKyc, kycData);
    },

    getStatus: async () => {
      return client.get(config.endpoints.getStatus);
    },
  };
};

export const apiService = createApiService();
export default apiService;