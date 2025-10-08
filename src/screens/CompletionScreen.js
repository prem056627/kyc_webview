import React, { useEffect, useState } from 'react';
import { motion } from 'motion/react';
import { CheckCircle, ArrowRight, AlertCircle } from 'lucide-react';
import Button from '../components/Button';
import Header from '../components/Header';
import { kycService, kycFlow } from '../services/kycService';

const CompletionScreen = ({ onContinue, kycData }) => {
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
  }, [submitKycData]);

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
            <div className="relative w-20 h-20 mx-auto mb-6">
              <div className="absolute inset-0 border-4 border-gray-200 rounded-full"></div>
              <div className="absolute inset-0 border-4 border-primary rounded-full border-t-transparent animate-spin"></div>
              <div className="absolute inset-2 bg-primary rounded-full opacity-20 animate-pulse"></div>
            </div>
            
            <h2 className="text-xl font-medium text-gray-900 mb-2">
              Finalizing KYC Verification
            </h2>
            <p className="text-gray-600 mb-4">
              Please wait while we process your complete verification data...
            </p>

            <div className="max-w-sm mx-auto">
              <div className="space-y-2 text-sm text-gray-500">
                <div className="flex items-center">
                  <div className="w-2 h-2 bg-green-500 rounded-full mr-3"></div>
                  <span>Aadhaar verification completed</span>
                </div>
                <div className="flex items-center">
                  <div className="w-2 h-2 bg-green-500 rounded-full mr-3"></div>
                  <span>Personal details verified</span>
                </div>
                <div className="flex items-center">
                  <div className="w-2 h-2 bg-green-500 rounded-full mr-3"></div>
                  <span>Identity verification processed</span>
                </div>
                <div className="flex items-center">
                  <div className="w-2 h-2 bg-primary rounded-full mr-3 animate-pulse"></div>
                  <span>Calculating KYC score</span>
                </div>
                <div className="flex items-center">
                  <div className="w-2 h-2 bg-gray-300 rounded-full mr-3"></div>
                  <span>Generating final report</span>
                </div>
              </div>
            </div>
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
  const kycScore = submissionResult?.score || 75;
  const kycStatus = submissionResult?.status || 'APPROVED';

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      className="min-h-screen bg-white flex flex-col"
    >
      <Header title="" showBackButton={false} />

      <div className="flex-1 overflow-y-auto p-6 flex flex-col justify-center">
        <motion.div
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ delay: 0.2 }}
          className="text-center mb-8"
        >
          <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6">
            <CheckCircle size={40} color="#16a34a" />
          </div>
          <h1 className="text-2xl font-semibold text-gray-900 mb-4">
            KYC Verification Complete!
          </h1>
          <p className="text-gray-600 leading-relaxed">
            Your identity has been successfully verified with {kycStatus === 'APPROVED' ? 'high' : 'good'} confidence.
          </p>
        </motion.div>

        <motion.div
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.4 }}
          className={`${kycScore >= 80 ? 'bg-green-50 border-green-200' : 'bg-yellow-50 border-yellow-200'} border rounded-xl p-6 mb-8`}
        >
          <div className="flex items-center justify-between">
            <div className="flex items-center">
              <div className={`${kycScore >= 80 ? 'bg-green-100' : 'bg-yellow-100'} p-3 rounded-lg mr-4`}>
                <CheckCircle size={24} color={kycScore >= 80 ? "#16a34a" : "#d97706"} />
              </div>
              <div>
                <h3 className={`font-medium ${kycScore >= 80 ? 'text-green-900' : 'text-yellow-900'}`}>
                  KYC Score
                </h3>
                <p className={`text-sm ${kycScore >= 80 ? 'text-green-700' : 'text-yellow-700'}`}>
                  {kycStatus === 'APPROVED' ? 'Verification completed successfully' : 'Good verification - manual review pending'}
                </p>
              </div>
            </div>
            <div className="text-right">
              <div className={`text-2xl font-bold ${kycScore >= 80 ? 'text-green-600' : 'text-yellow-600'}`}>
                {kycScore}%
              </div>
            </div>
          </div>
        </motion.div>

        <motion.div
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.6 }}
          className="space-y-6"
        >
          <div className="bg-gray-50 rounded-xl p-6">
            <div className="flex items-start">
              <div className="bg-primary bg-opacity-10 p-3 rounded-lg mr-4">
                <ArrowRight size={24} color="#7C084B" />
              </div>
              <div>
                <h3 className="font-medium text-gray-900 mb-2">Next Steps</h3>
                <p className="text-gray-600 mb-4">
                  You'll now complete a quick enrollment form with your personal details, 
                  address information, and required documents to finalize your registration.
                </p>
              </div>
            </div>
          </div>

          {/* KYC Details Summary */}
          {submissionResult && (
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
              <div className="text-center">
                <p className="text-sm text-blue-800 mb-2">
                  <span className="font-medium">KYC ID:</span> {submissionResult.kycId}
                </p>
                <p className="text-xs text-blue-700">
                  Submitted on {new Date(submissionResult.submittedAt).toLocaleDateString()}
                  {submissionResult.expiresAt && ` • Valid until ${new Date(submissionResult.expiresAt).toLocaleDateString()}`}
                </p>
              </div>
            </div>
          )}

          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
            <p className="text-sm text-blue-800 text-center">
              Your personal information is encrypted and secure. We follow strict privacy 
              guidelines to protect your data.
            </p>
          </div>
        </motion.div>
      </div>

      <div className="p-6 border-t border-gray-100 pb-10 bg-white">
        <Button
          onClick={() => onContinue(submissionResult)}
          className="w-full"
          icon={ArrowRight}
        >
          Start Enrollment
        </Button>
      </div>
    </motion.div>
  );
};

export default CompletionScreen;