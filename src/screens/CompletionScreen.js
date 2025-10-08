import React, { useEffect, useState } from 'react';
import { motion } from 'motion/react';
import { CheckCircle, ArrowRight, AlertCircle, Shield, Award } from 'lucide-react';
import Button from '../components/Button';
import Header from '../components/Header';
import { kycService, kycFlow } from '../services/kycService';

const CompletionScreen = ({ onContinue, kycData, withSelfie = true }) => {
  const [isSubmitting, setIsSubmitting] = useState(true);
  const [submissionResult, setSubmissionResult] = useState(null);
  const [error, setError] = useState(null);

  const submitKycData = async () => {
    setIsSubmitting(true);
    setError(null);

    try {
      console.log('🔄 Submitting final KYC data to mock service...');
      
      // Get the complete KYC flow state
      const flowState = kycFlow.getState();
      
      // Prepare complete KYC data for submission
      const completeKycData = {
        ...kycData,
        ...flowState,
        withSelfie: withSelfie,
        submissionTimestamp: new Date().toISOString(),
        deviceInfo: {
          userAgent: navigator.userAgent,
          platform: navigator.platform,
          language: navigator.language
        }
      };

      // Submit to mock service
      const result = await kycService.submitKycApplication(completeKycData);

      if (result.success) {
        console.log('✅ KYC submission successful:', result);
        
        // Update KYC flow with final result
        kycFlow.updateFinalResult(result);
        
        setSubmissionResult(result);
      } else {
        throw new Error('KYC submission failed');
      }

    } catch (error) {
      console.error('❌ KYC submission error:', error);
      setError(error.message || 'Failed to submit KYC data. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  useEffect(() => {
    // Submit KYC data when component mounts
    submitKycData();
  }, []);

  // Submitting state
  if (isSubmitting) {
    return (
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="min-h-screen bg-white flex flex-col"
      >
        <Header title="Processing" showBackButton={false} />

        <div className="flex-1 flex items-center justify-center p-6">
          <div className="text-center">
            <div className="loading-spinner">
              <div className="spinner-bg"></div>
              <div className="spinner-primary"></div>
            </div>
            
            <h2 className="text-xl font-medium text-gray-900 mb-2">
              Finalizing KYC Verification
            </h2>
            <p className="text-gray-600 mb-4">
              Please wait while we process your complete verification data...
            </p>

        
          </div>
        </div>
      </motion.div>
    );
  }

  // Error state
  if (error) {
    return (
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="min-h-screen bg-white flex flex-col"
      >
        <Header title="Error" showBackButton={false} />

        <div className="flex-1 flex items-center justify-center p-6">
          <div className="text-center max-w-sm">
            <AlertCircle size={48} color="#ef4444" style={{ margin: '0 auto 16px auto' }} />
            
            <h2 className="text-xl font-medium text-gray-900 mb-4">
              Submission Failed
            </h2>
            
            <p className="text-gray-600 mb-6 leading-relaxed">
              {error}
            </p>

            <div className="space-y-3">
              <Button
                onClick={submitKycData}
                className="w-full"
              >
                Try Again
              </Button>
              
              <Button
                onClick={onContinue}
                variant="outline"
                className="w-full"
              >
                Continue Anyway
              </Button>
            </div>
          </div>
        </div>
      </motion.div>
    );
  }

  // Success state
  const kycScore = submissionResult?.score || (withSelfie ? 95 : 75);

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      className="min-h-screen bg-white flex flex-col"
    >
      <div className="pt-16 pb-8 text-center flex-1 flex flex-col justify-center px-6">
        {/* Success Icon */}
        <motion.div
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ delay: 0.2, duration: 0.5, type: "spring", stiffness: 200 }}
          className="w-24 h-24 bg-green-50 border-2 border-green-200 rounded-full flex items-center justify-center mx-auto mb-8"
        >
          <CheckCircle className="w-12 h-12 text-green-600" />
        </motion.div>
        
        {/* Success Message */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4, duration: 0.4 }}
        >
          <h1 className="text-[28px] md:text-[32px] font-semibold text-gray-900 mb-4 leading-tight px-4">
            KYC Verification Complete!
          </h1>
          <p className="text-[16px] text-gray-600 leading-relaxed max-w-sm mx-auto mb-6 px-4">
            Your identity has been successfully verified with high confidence.
          </p>
          
          {/* KYC Score */}
          <div className={`rounded-xl p-4 mb-8 mx-auto  max-w-sm ${
            kycScore >= 90 
              ? 'bg-green-50 border border-green-200' 
              : kycScore >= 70 
                ? 'bg-yellow-50 border border-yellow-200'
                : 'bg-red-50 border border-red-200'
          }`}>
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <Award className={`w-5 h-5 ${
                  kycScore >= 90 
                    ? 'text-green-600' 
                    : kycScore >= 70 
                      ? 'text-yellow-600'
                      : 'text-red-600'
                }`} />
                <span className={`text-sm font-medium ${
                  kycScore >= 90 
                    ? 'text-green-800' 
                    : kycScore >= 70 
                      ? 'text-yellow-800'
                      : 'text-red-800'
                }`}>KYC Score</span>
              </div>
              <span className={`text-2xl font-bold ${
                kycScore >= 90 
                  ? 'text-green-600' 
                  : kycScore >= 70 
                    ? 'text-yellow-600'
                    : 'text-red-600'
              }`}>{kycScore}%</span>
            </div>
            <p className={`text-xs mt-2 ${
              kycScore >= 90 
                ? 'text-green-700' 
                : kycScore >= 70 
                  ? 'text-yellow-700'
                  : 'text-red-700'
            }`}>
              {kycScore >= 90 
                ? 'Excellent match between Aadhar and selfie verification'
                : kycScore >= 70 
                  ? 'Good verification based on Aadhar details only'
                  : 'Basic verification completed'
              }
            </p>
          </div>
        </motion.div>

        {/* Next Steps */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.6, duration: 0.4 }}
          className="mx-auto w-full max-w-sm"
        >
          <div className="border border-gray-100 rounded-xl p-6 bg-gray-50/50">
            <div className="flex items-center space-x-3 mb-4">
              <Shield className="w-5 h-5 text-[#7C084B]" />
              <h3 className="text-[18px] font-semibold text-gray-900">
                Next Steps
              </h3>
            </div>
            <p className="text-[14px] text-gray-600 leading-relaxed">
              You'll now complete a quick enrollment form with your personal details, address information, and required documents to finalize your registration.
            </p>
          </div>
        </motion.div>

        {/* Security Note */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.8, duration: 0.4 }}
          className="mt-8"
        >
          <p className="text-[12px] text-gray-500 text-center max-w-sm mx-auto px-4">
            Your personal information is encrypted and secure. We follow strict privacy guidelines to protect your data.
          </p>
        </motion.div>
      </div>

      {/* Continue Button */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 1.0, duration: 0.4 }}
        className="pb-8 mx-auto w-full max-w-sm px-6"
      >
        <Button
          onClick={() => onContinue(submissionResult)}
          className="w-full h-12 bg-[#7C084B] hover:bg-[#5A0635] text-white font-semibold text-[15px] rounded-xl flex items-center justify-center space-x-2 shadow-none border-0"
          icon={ArrowRight}
        >
          Start Enrollment
        </Button>
      </motion.div>
    </motion.div>
  );
};

export default CompletionScreen;