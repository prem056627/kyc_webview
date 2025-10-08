import React from 'react';
import { motion } from 'motion/react';
import { CheckCircle, User, MapPin, Calendar } from 'lucide-react';
import Button from '../components/Button';
import Header from '../components/Header';
import ProgressBar from '../components/ProgressBar';
import { kycFlow } from '../services/kycService';

const AadharDataScreen = ({ onContinue, onBack, userDetailsResponse }) => {
  const progress = kycFlow.getProgress();
  
  // Extract user data from the service response
  const userData = userDetailsResponse?.data || {
    name: "JOHN DOE",
    dateOfBirth: "15/03/1985", 
    gender: "MALE",
    address: "123 Main Street, Apartment 4B, Mumbai, Maharashtra - 400001",
    aadharNumber: "XXXX XXXX 7868"
  };

  // Extract last four digits for display
  const lastFourDigits = userData.aadharNumber ? userData.aadharNumber.slice(-4) : "7868";

  const handleContinue = () => {
    onContinue({
      userDetails: userDetailsResponse
    });
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      className="min-h-screen bg-white flex flex-col"
    >
      <Header title="Aadhar Verification" onBack={onBack} />

      <div className="flex-1 overflow-y-auto p-6">
        <ProgressBar progress={progress} />

        <motion.div
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ delay: 0.2 }}
          className="text-center mb-8"
        >
          <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <CheckCircle size={32} color="#16a34a" />
          </div>
          <h2 className="text-xl font-medium text-gray-900 mb-2">
            Aadhar Details Retrieved
          </h2>
          <p className="text-gray-600">
            Your information has been successfully fetched and verified.
          </p>
        </motion.div>

        {/* Fetched data display - improved styling */}
        <motion.div
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.4 }}
          className="bg-white border border-gray-200 rounded-xl p-6 mb-6 shadow-sm"
        >
          <h3 className="font-semibold text-gray-900 mb-6 text-lg">Verified Information</h3>
          
          <div className="space-y-2">
            <div className="flex items-center">
              <div className="w-10 h-10 bg-blue-50 rounded-lg flex items-center justify-center mr-4 mt-1">
                <User className="w-5 h-5 text-blue-600" />
              </div>
              <div className="flex-1">
                <p className="text-sm font-medium text-gray-600 mb-1 mt-0">Full Name</p>
                <p className="text-base font-semibold text-gray-900 mb-0">{userData.name}</p>
              </div>
            </div>

            <div className="flex items-center">
              <div className="w-10 h-10 bg-green-50 rounded-lg flex items-center justify-center mr-4 mt-1">
                <Calendar className="w-5 h-5 text-green-600" />
              </div>
              <div className="flex-1">
                <p className="text-sm font-medium text-gray-600 mb-1  mt-[2px]">Date of Birth</p>
                <p className="text-base font-semibold text-gray-900 mb-0 mt-[0px]">{userData.dateOfBirth}</p>
              </div>
            </div>

            <div className="flex items-center">
              <div className="w-10 h-10 bg-purple-50 rounded-lg flex items-center justify-center mr-4 mt-1">
                <User className="w-5 h-5 text-purple-600" />
              </div>
              <div className="flex-1">
                <p className="text-sm font-medium text-gray-600 mb-1">Gender</p>
                <p className="text-base font-semibold text-gray-900 mb-0">{userData.gender}</p>
              </div>
            </div>

            <div className="flex items-center">
              <div className="w-10 h-10 bg-orange-50 rounded-lg flex items-center justify-center mr-4 mt-1">
                <MapPin className="w-5 h-5 text-orange-600" />
              </div>
              <div className="flex-1">
                <p className="text-sm font-medium text-gray-600 mb-1">Address</p>
                <p className="text-base font-medium text-gray-900 leading-relaxed">{userData.address}</p>
              </div>
            </div>

            <div className="pt-5 border-t border-gray-200">
              <div className="flex items-center">
                <div className="w-10 h-10 bg-primary bg-opacity-10 rounded-lg flex items-center justify-center mr-4 mt-1">
                  <span className="text-primary font-bold text-sm">ID</span>
                </div>
                <div className="flex-1">
                  <p className="text-sm font-medium text-gray-600 mb-1">Aadhar Number</p>
                  <p className="text-base font-bold text-gray-900 tracking-wider">XXXX XXXX {lastFourDigits}</p>
                </div>
              </div>
            </div>
          </div>
        </motion.div>

        {/* Security note - exact match to reference */}
        <motion.div
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.6 }}
          className="bg-blue-50 border border-blue-200 rounded-lg p-4"
        >
          <div className="flex items-start">
            <CheckCircle className="w-5 h-5 text-blue-600 mr-2 mt-0.5 flex-shrink-0" />
            <div className="text-sm text-blue-800">
              <p className="font-medium mt-2 mb-1">Data Security</p>
              <p>Your Aadhar information is encrypted and will only be used for verification purposes.</p>
            </div>
          </div>
        </motion.div>

      </div>

      {/* Bottom CTA - Fixed at bottom */}
      <div className="p-6 border-t border-gray-100 pb-10 bg-white">
        <Button
          onClick={handleContinue}
          className="w-full bg-primary hover:bg-primary text-white h-12 text-lg rounded-xl"
        >
          Proceed to Selfie Verification
        </Button>
      </div>
    </motion.div>
  );
};

export default AadharDataScreen;