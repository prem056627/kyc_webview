import React, { useState } from 'react';
import { motion } from 'motion/react';
import { Upload, FileText, AlertCircle } from 'lucide-react';
import Button from '../components/Button';
import Header from '../components/Header';
import ProgressBar from '../components/ProgressBar';
import { kycService, kycFlow } from '../services/kycService';

const AadharInputScreen = ({ onContinue, onBack }) => {
  const [activeTab, setActiveTab] = useState('number');
  const [aadharNumber, setAadharNumber] = useState('1234 5678 9012');
  const [imageUploaded, setImageUploaded] = useState(false);
  const [errors, setErrors] = useState({});
  const [isLoading, setIsLoading] = useState(false);

  const progress = kycFlow.getProgress();

  const validateAadharNumber = (number) => {
    const aadharRegex = /^\d{12}$/;
    return aadharRegex.test(number.replace(/\s/g, ''));
  };

  const formatAadharNumber = (value) => {
    const numbers = value.replace(/\D/g, '');
    const limited = numbers.slice(0, 12);
    return limited.replace(/(\d{4})(?=\d)/g, '$1 ');
  };

  const handleAadharChange = (e) => {
    const formatted = formatAadharNumber(e.target.value);
    setAadharNumber(formatted);
    
    if (errors.aadhar) {
      setErrors({ ...errors, aadhar: undefined });
    }
  };

  const handleImageUpload = (e) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 5 * 1024 * 1024) {
        setErrors({ ...errors, aadhar: 'Image size should be less than 5MB' });
        return;
      }
      
      setImageUploaded(true);
      setErrors({ ...errors, aadhar: undefined });
    }
  };

  const handleContinue = async () => {
    setIsLoading(true);
    setErrors({});

    try {
      let aadharData;

      if (activeTab === 'number') {
        if (!aadharNumber.trim()) {
          setErrors({ aadhar: 'Please enter your Aadhar number' });
          return;
        }
        
        if (!validateAadharNumber(aadharNumber)) {
          setErrors({ aadhar: 'Please enter a valid 12-digit Aadhar number' });
          return;
        }
        
        aadharData = { number: aadharNumber.replace(/\s/g, '') };
      } else {
        if (!imageUploaded) {
          setErrors({ aadhar: 'Please upload your Aadhar card image' });
          return;
        }
        
        aadharData = { imageUploaded: true };
      }

      // Call mock service for Aadhaar verification
      console.log('🔄 Verifying Aadhaar with mock service...');
      const verificationResult = await kycService.verifyAadhaar(aadharData);

      if (verificationResult.success && verificationResult.verified) {
        // Update KYC flow state
        kycFlow.updateAadharData({
          ...aadharData,
          ...verificationResult
        });

        console.log('✅ Aadhaar verification successful:', verificationResult);
        
        // Proceed to next screen
        onContinue({
          aadharData: aadharData,
          verificationResult: verificationResult
        });
      } else {
        setErrors({ aadhar: 'Aadhaar verification failed. Please try again.' });
      }

    } catch (error) {
      console.error('❌ Aadhaar verification error:', error);
      setErrors({ 
        aadhar: error.message || 'Verification failed. Please try again.' 
      });
    } finally {
      setIsLoading(false);
    }
  };

  const isValid = activeTab === 'number' 
    ? aadharNumber.replace(/\s/g, '').length === 12 && validateAadharNumber(aadharNumber)
    : imageUploaded;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      className="min-h-screen bg-white flex flex-col"
    >
      <Header title="Aadhar Verification" showBackButton={false} onBack={onBack} />

      <div className="flex-1 overflow-y-auto p-6">
        <ProgressBar progress={progress} />

        <div className="mb-8">
          <h2 className="text-xl font-medium text-gray-900 mb-2">
            Verify your Aadhar Card
          </h2>
          <p className="text-gray-600 leading-relaxed">
            Please provide your Aadhar details for identity verification. This helps us ensure secure enrollment.
          </p>
        </div>

        <div className="tab-container">
          <button
            onClick={() => setActiveTab('number')}
            className={`tab ${activeTab === 'number' ? 'active' : ''}`}
            disabled={isLoading}
          >
            <FileText size={16} style={{ marginRight: '8px' }} />
            Enter Number
          </button>
          <button
            onClick={() => setActiveTab('upload')}
            className={`tab ${activeTab === 'upload' ? 'active' : ''}`}
            disabled={isLoading}
          >
            <Upload size={16} style={{ marginRight: '8px' }} />
            Upload Image
          </button>
        </div>

        {activeTab === 'number' ? (
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Aadhar Number
              </label>
              <input
                type="text"
                placeholder="1234 5678 9012"
                value={aadharNumber}
                onChange={handleAadharChange}
                className={`input aadhar-input ${errors.aadhar ? 'error' : ''}`}
                maxLength={14}
                disabled={isLoading}
              />
              {errors.aadhar && (
                <div className="flex items-center mt-2 text-red-600">
                  <AlertCircle size={16} style={{ marginRight: '4px' }} />
                  <span className="text-sm">{errors.aadhar}</span>
                </div>
              )}
            </div>
            
            <div className="alert alert-blue">
              <AlertCircle size={20} color="#2563eb" style={{ marginRight: '8px', marginTop: '0px', flexShrink: 0 }} />
              <div style={{ fontSize: '0.875rem', color: '#1e40af' }}>
                <p style={{ fontWeight: 500, marginBottom: '4px' ,marginTop:'0px'}}>Your Aadhar number is safe</p>
                <p>We use bank-level encryption to protect your personal information.</p>
              </div>
            </div>
          </div>
        ) : (
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Upload Aadhar Card Image
              </label>
              <div className="upload-area">
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleImageUpload}
                  className="hidden"
                  id="aadhar-upload"
                  disabled={isLoading}
                />
                <label htmlFor="aadhar-upload" className={isLoading ? '' : 'cursor-pointer'}>
                  <Upload size={48} color="#9ca3af" style={{ margin: '0 auto 16px auto', display: 'block' }} />
                  <p className="text-gray-600" style={{ marginBottom: '8px' }}>
                    {imageUploaded ? 'Aadhar card uploaded successfully' : 'Tap to upload your Aadhar card'}
                  </p>
                  <p className="text-sm" style={{ color: '#6b7280' }}>
                    Supports JPG, PNG (Max 5MB)
                  </p>
                </label>
              </div>
              {errors.aadhar && (
                <div className="flex items-center mt-2 text-red-600">
                  <AlertCircle size={16} style={{ marginRight: '4px' }} />
                  <span className="text-sm">{errors.aadhar}</span>
                </div>
              )}
            </div>

            <div className="alert alert-yellow">
              <AlertCircle size={20} color="#d97706" style={{ marginRight: '8px', marginTop: '2px', flexShrink: 0 }} />
              <div style={{ fontSize: '0.875rem', color: '#92400e' }}>
                <p style={{ fontWeight: 500, marginBottom: '4px',marginTop:'2px' }}>Tips for clear image</p>
                <ul style={{ listStyle: 'disc', paddingLeft: '20px' }}>
                  <li style={{ marginBottom: '4px' }}>Ensure all details are clearly visible</li>
                  <li style={{ marginBottom: '4px' }}>Avoid shadows and reflections</li>
                  <li>Upload front side of Aadhar card</li>
                </ul>
              </div>
            </div>
          </div>
        )}

        {/* Loading indicator */}
        {/* {isLoading && (
          <div className="mt-6 p-4 bg-blue-50 border border-blue-200 rounded-lg">
            <div className="flex items-center">
              <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-primary mr-3"></div>
              <span className="text-sm text-blue-800">
                Verifying your Aadhaar details with government database...
              </span>
            </div>
          </div>
        )} */}
      </div>

      <div className="p-6 border-t border-gray-100 pb-10 bg-white">
        <Button
          onClick={handleContinue}
          disabled={!isValid || isLoading}
          className="w-full"
        >
          {isLoading ? 'Verifying...' : 'Continue Verification'}
        </Button>
      </div>
    </motion.div>
  );
};

export default AadharInputScreen;