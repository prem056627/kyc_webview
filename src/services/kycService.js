// KYC Service - Business logic layer that uses the mock API
// This layer can be easily updated to use real APIs without changing components

import mockApiService from './mockApi';

// Service to handle all KYC-related operations
export const kycService = {
  
  // Step 1: Verify Aadhaar number or image
  verifyAadhaar: async (aadharData) => {
    try {
      console.log('🔄 KYC Service: Starting Aadhaar verification...');
      
      // Validate input
      if (!aadharData || (!aadharData.number && !aadharData.imageUploaded)) {
        throw new Error('Please provide Aadhaar number or upload image');
      }
      
      // Call mock API
      const result = await mockApiService.verifyAadhar(aadharData);
      
      console.log('✅ KYC Service: Aadhaar verification successful', result);
      return result;
      
    } catch (error) {
      console.error('❌ KYC Service: Aadhaar verification failed', error);
      throw error;
    }
  },

  // Step 2: Fetch user details from verified Aadhaar
  fetchUserDetails: async (aadharNumber) => {
    try {
      console.log('🔄 KYC Service: Fetching user details...');
      
      if (!aadharNumber) {
        throw new Error('Aadhaar number is required');
      }
      
      // Call mock API to fetch details
      const result = await mockApiService.fetchAadharDetails(aadharNumber);
      
      // console.log('✅ KYC Service: User details fetched successfully', result);
      return result;
      
    } catch (error) {
      console.error('❌ KYC Service: Failed to fetch user details', error);
      throw error;
    }
  },

  // Step 3: Process selfie verification
  processSelfieVerification: async (selfieData, userDetails) => {
    try {
      console.log('🔄 KYC Service: Processing selfie verification...');
      
      // Call mock API for face matching
      const result = await mockApiService.processSelfie(selfieData, userDetails);
      
      console.log('✅ KYC Service: Selfie processing completed', result);
      return result;
      
    } catch (error) {
      console.error('❌ KYC Service: Selfie processing failed', error);
      throw error;
    }
  },

  // Step 4: Submit complete KYC data
  submitKycApplication: async (kycData) => {
    try {
      console.log('🔄 KYC Service: Submitting KYC application...');
      
      // Validate KYC data completeness
      if (!kycData.aadharData || !kycData.userDetails) {
        throw new Error('Incomplete KYC data');
      }
      
      // Prepare submission data
      const submissionData = {
        aadharVerified: !!kycData.aadharData.verified,
        detailsFetched: !!kycData.userDetails.data,
        selfieVerified: !!kycData.selfieResult?.matched,
        withSelfie: kycData.withSelfie,
        timestamp: new Date().toISOString(),
        ...kycData
      };
      
      // Submit to mock API
      const result = await mockApiService.submitKycData(submissionData);
      
      console.log('✅ KYC Service: KYC application submitted successfully', result);
      return result;
      
    } catch (error) {
      console.error('❌ KYC Service: KYC submission failed', error);
      throw error;
    }
  },

  // Utility: Get service status
  getServiceStatus: async () => {
    try {
      return await mockApiService.getApiStatus();
    } catch (error) {
      console.error('❌ KYC Service: Failed to get service status', error);
      throw error;
    }
  }
};

// KYC State Management - Track the entire flow
export class KycFlowManager {
  constructor() {
    this.reset();
  }

  reset() {
    this.state = {
      currentStep: 1,
      totalSteps: 3,
      aadharData: null,
      userDetails: null,
      selfieResult: null,
      finalResult: null,
      startedAt: new Date().toISOString(),
      completedAt: null
    };
  }

  // Update state for each step
  updateAadharData(data) {
    this.state.aadharData = data;
    this.state.currentStep = Math.max(this.state.currentStep, 1);
  }

  updateUserDetails(data) {
    this.state.userDetails = data;
    this.state.currentStep = Math.max(this.state.currentStep, 2);
  }

  updateSelfieResult(data) {
    this.state.selfieResult = data;
    this.state.currentStep = Math.max(this.state.currentStep, 3);
  }

  updateFinalResult(data) {
    this.state.finalResult = data;
    this.state.completedAt = new Date().toISOString();
  }

  // Get current progress
  getProgress() {
    const percentage = Math.round((this.state.currentStep / this.state.totalSteps) * 100);
    return {
      currentStep: this.state.currentStep,
      totalSteps: this.state.totalSteps,
      percentage: percentage
    };
  }

  // Get complete state
  getState() {
    return { ...this.state };
  }

  // Check if flow is complete
  isComplete() {
    return this.state.currentStep >= this.state.totalSteps && this.state.finalResult;
  }
}

// Create a singleton instance for the entire app
export const kycFlow = new KycFlowManager();

export default kycService;