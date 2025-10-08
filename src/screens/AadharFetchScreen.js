import React, { useEffect, useState } from 'react';
import { motion } from 'motion/react';
import { AlertCircle } from 'lucide-react';
import Header from '../components/Header';
import Button from '../components/Button';
import { kycService, kycFlow } from '../services/kycService';

const AadharFetchScreen = ({ onComplete, onBack, aadharData }) => {
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [retryCount, setRetryCount] = useState(0);

  const fetchUserDetails = async () => {
    setIsLoading(true);
    setError(null);

    try {
      console.log('🔄 Fetching user details from mock service...');
      
      // Get Aadhaar number from the verification result
      const aadharNumber = aadharData?.verificationResult?.aadharNumber || 
                          aadharData?.aadharData?.number || 
                          '123456789012'; // fallback for demo
      
      // Call mock service to fetch user details
      const userDetails = await kycService.fetchUserDetails(aadharNumber);
      
      if (userDetails.success) {
        console.log('✅ User details fetched successfully:', userDetails);
        
        // Update KYC flow state
        kycFlow.updateUserDetails(userDetails);
        
        // Keep loading state true and proceed to next screen after delay
        setTimeout(() => {
          setIsLoading(false);
          onComplete(userDetails);
        }, 2000); // Show loading for 2 seconds to match reference behavior
      } else {
        throw new Error('Failed to fetch user details');
      }

    } catch (error) {
      console.error('❌ Error fetching user details:', error);
      setError(error.message || 'Failed to fetch Aadhaar details. Please try again.');
      setIsLoading(false);
    }
  };

  const handleRetry = () => {
    setRetryCount(prev => prev + 1);
    fetchUserDetails();
  };

  useEffect(() => {
    // Start fetching when component mounts
    fetchUserDetails();
  }, []); // Empty dependency array since fetchUserDetails is stable

  if (error) {
    return (
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="min-h-screen bg-white flex flex-col"
      >
        <Header title="Aadhar Verification" onBack={onBack} />

        <div className="flex-1 flex items-center justify-center p-6">
          <div className="text-center max-w-sm">
            <AlertCircle size={48} color="#ef4444" style={{ margin: '0 auto 16px auto' }} />
            
            <h2 className="text-xl font-medium text-gray-900 mb-4">
              Unable to Fetch Details
            </h2>
            
            <p className="text-gray-600 mb-6 leading-relaxed">
              {error}
            </p>

            <div className="space-y-3">
              <Button
                onClick={handleRetry}
                className="w-full"
              >
                Try Again {retryCount > 0 && `(${retryCount + 1})`}
              </Button>
              
              <Button
                onClick={onBack}
                variant="outline"
                className="w-full"
              >
                Go Back
              </Button>
            </div>

            {retryCount > 2 && (
              <div className="mt-6 p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
                <p className="text-sm text-yellow-800">
                  If the problem persists, please contact support or try again later.
                </p>
              </div>
            )}
          </div>
        </div>
      </motion.div>
    );
  }

  // Loading state
  if (isLoading) {
    return (
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="min-h-screen bg-white flex flex-col"
      >
        <Header title="Aadhar Verification" onBack={onBack} />

        <div className="flex-1 flex items-center justify-center p-6">
          <div className="text-center">
            {/* Loading animation - exact match to reference */}
            <div className="loading-spinner">
              <div className="spinner-bg"></div>
              <div className="spinner-primary"></div>
            </div>
            
            <h2 className="text-xl font-medium text-gray-900 mb-2">
              Fetching Aadhar Details
            </h2>
            <p className="text-gray-600">
              Please wait while we securely retrieve your information...
            </p>
          </div>
        </div>
      </motion.div>
    );
  }

  // This should never be reached since we handle loading and error states above
  return null;
};

export default AadharFetchScreen;