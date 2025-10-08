// Mock API service layer to simulate real API calls
// This can be easily replaced with real API endpoints later

// Simulate network delay
const delay = (ms) => new Promise(resolve => setTimeout(resolve, ms));

// Mock database of users (simulate server-side data)
const mockUserDatabase = {
  '123456789012': {
    name: "JOHN DOE",
    dateOfBirth: "15/03/1985",
    gender: "MALE",
    address: "123 Main Street, Apartment 4B, Mumbai, Maharashtra - 400001",
    aadharNumber: "123456789012",
    isValid: true
  },
  '987654321098': {
    name: "JANE SMITH",
    dateOfBirth: "22/07/1990",
    gender: "FEMALE", 
    address: "456 Park Avenue, Floor 2, Delhi, NCR - 110001",
    aadharNumber: "987654321098",
    isValid: true
  },
  '111222333444': {
    name: "RAJESH KUMAR",
    dateOfBirth: "10/12/1988",
    gender: "MALE",
    address: "789 Gandhi Road, Sector 15, Bangalore, Karnataka - 560001",
    aadharNumber: "111222333444", 
    isValid: true
  }
};

// Mock API responses
export const mockApiService = {
  
  // Verify Aadhaar number or uploaded image
  verifyAadhar: async (aadharData) => {
    console.log('🔍 Mock API: Verifying Aadhaar...', aadharData);
    await delay(1500); // Simulate API call delay
    
    if (aadharData.number) {
      // Validate Aadhaar number format
      const cleanNumber = aadharData.number.replace(/\s/g, '');
      if (!/^\d{12}$/.test(cleanNumber)) {
        throw new Error('Invalid Aadhaar number format');
      }
      
      // Check if number exists in our mock database
      if (!mockUserDatabase[cleanNumber]) {
        // For demo purposes, use the first user for any valid 12-digit number
        return {
          success: true,
          verified: true,
          method: 'number',
          aadharNumber: cleanNumber,
          message: 'Aadhaar number verified successfully'
        };
      }
      
      return {
        success: true,
        verified: true,
        method: 'number',
        aadharNumber: cleanNumber,
        message: 'Aadhaar number verified successfully'
      };
    }
    
    if (aadharData.imageUploaded) {
      // Simulate image processing
      return {
        success: true,
        verified: true,
        method: 'image',
        message: 'Aadhaar card image processed successfully',
        confidence: 0.95
      };
    }
    
    throw new Error('No Aadhaar data provided');
  },

  // Fetch user details from Aadhaar
  fetchAadharDetails: async (aadharNumber) => {
    console.log('📡 Mock API: Fetching Aadhaar details...', aadharNumber);
    await delay(2000); // Simulate government API delay
    
    const cleanNumber = aadharNumber?.replace(/\s/g, '');
    
    // Return mock user data (in real app, this would come from government API)
    const userData = mockUserDatabase[cleanNumber] || Object.values(mockUserDatabase)[0];
    
    if (!userData) {
      throw new Error('User data not found');
    }
    
    // Mask the Aadhaar number for security
    const maskedAadhar = `XXXX XXXX ${cleanNumber.slice(-4)}`;
    
    return {
      success: true,
      data: {
        ...userData,
        aadharNumber: maskedAadhar,
        fetchedAt: new Date().toISOString(),
        source: 'UIDAI_MOCK'
      },
      message: 'User details fetched successfully'
    };
  },

  // Process selfie for verification
  processSelfie: async (selfieData, userDetails) => {
    console.log('📷 Mock API: Processing selfie...', selfieData);
    await delay(1800); // Simulate AI processing delay
    
    // Simulate face matching algorithm
    const matchScore = Math.random() * 0.3 + 0.7; // Random score between 0.7-1.0
    const isMatch = matchScore > 0.75;
    
    return {
      success: true,
      matched: isMatch,
      confidence: Math.round(matchScore * 100),
      message: isMatch 
        ? 'Face verification successful' 
        : 'Face verification failed - please retake photo',
      processedAt: new Date().toISOString()
    };
  },

  // Submit final KYC data
  submitKycData: async (kycData) => {
    console.log('📄 Mock API: Submitting KYC data...', kycData);
    await delay(1200); // Simulate submission delay
    
    // Calculate KYC score based on completion and selfie status
    let score = 60; // Base score
    
    if (kycData.aadharVerified) score += 20;
    if (kycData.detailsFetched) score += 10;
    
    // Score based on selfie usage
    if (kycData.withSelfie && kycData.selfieVerified) {
      score = 95; // High score with successful selfie verification
    } else if (kycData.withSelfie === false) {
      score = 75; // Lower score without selfie
    } else if (kycData.selfieVerified) {
      score += 10; // Add points for selfie if withSelfie status unknown
    }
    
    score = Math.min(100, Math.max(50, score)); // Keep between 50-100
    
    return {
      success: true,
      kycId: `KYC_${Date.now()}`,
      score: score,
      status: score >= 70 ? 'APPROVED' : 'PENDING_REVIEW',
      submittedAt: new Date().toISOString(),
      expiresAt: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000).toISOString(), // 1 year
      message: score >= 70 
        ? 'KYC verification completed successfully' 
        : 'KYC submitted for manual review'
    };
  },

  // Utility function to check API status
  getApiStatus: async () => {
    await delay(500);
    return {
      status: 'operational',
      services: {
        aadhar_verification: 'online',
        data_fetch: 'online', 
        face_match: 'online',
        kyc_submission: 'online'
      },
      lastUpdated: new Date().toISOString()
    };
  }
};

// Error simulation (for testing error handling)
export const mockApiErrors = {
  networkError: () => {
    throw new Error('Network connection failed. Please check your internet connection.');
  },
  
  serverError: () => {
    throw new Error('Server temporarily unavailable. Please try again later.');
  },
  
  validationError: (message) => {
    throw new Error(message || 'Validation failed. Please check your input.');
  },
  
  timeoutError: () => {
    throw new Error('Request timeout. Please try again.');
  }
};

// Export default service
export default mockApiService;