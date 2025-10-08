import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import AadharInputScreen from './screens/AadharInputScreen';
import AadharFetchScreen from './screens/AadharFetchScreen';
import AadharDataScreen from './screens/AadharDataScreen';
import SelfieScreen from './screens/SelfieScreen';
import CompletionScreen from './screens/CompletionScreen';
import { kycFlow } from './services/kycService';

function App() {
  const [currentScreen, setCurrentScreen] = useState('input');
  const [flowData, setFlowData] = useState({});

  // Reset KYC flow when app starts
  React.useEffect(() => {
    kycFlow.reset();
  }, []);

  const handleAadharInput = (data) => {
    console.log('📱 App: Aadhaar input completed:', data);
    setFlowData(prev => ({ ...prev, ...data }));
    setCurrentScreen('fetch');
  };

  const handleFetchComplete = (userDetailsResponse) => {
    console.log('📱 App: User details fetched:', userDetailsResponse);
    setFlowData(prev => ({ ...prev, userDetailsResponse }));
    setCurrentScreen('data');
  };

  const handleDataContinue = (data) => {
    console.log('📱 App: Data screen completed:', data);
    setFlowData(prev => ({ ...prev, ...data }));
    setCurrentScreen('selfie');
  };

  const handleSelfieContinue = (data) => {
    console.log('📱 App: Selfie completed:', data);
    setFlowData(prev => ({ ...prev, ...data }));
    setCurrentScreen('complete');
  };

  const handleCompletion = (finalResult) => {
    console.log('📱 App: KYC process completed:', finalResult);
    console.log('📊 Final KYC Flow State:', kycFlow.getState());
    
    // In a real app, this would navigate to the enrollment form or next step
    alert(`KYC Completed!\nKYC ID: ${finalResult?.kycId || 'N/A'}\nScore: ${finalResult?.score || 'N/A'}%`);
  };

  const handleBack = () => {
    switch (currentScreen) {
      case 'fetch':
      case 'data':
        setCurrentScreen('input');
        break;
      case 'selfie':
        setCurrentScreen('data');
        break;
      default:
        console.log('📱 App: Navigate back to previous app screen');
        break;
    }
  };

  const renderScreen = () => {
    switch (currentScreen) {
      case 'input':
        return (
          <AadharInputScreen
            onContinue={handleAadharInput}
            onBack={handleBack}
          />
        );
      case 'fetch':
        return (
          <AadharFetchScreen
            onComplete={handleFetchComplete}
            onBack={handleBack}
            aadharData={flowData}
          />
        );
      case 'data':
        return (
          <AadharDataScreen
            onContinue={handleDataContinue}
            onBack={handleBack}
            userDetailsResponse={flowData.userDetailsResponse}
          />
        );
      case 'selfie':
        return (
          <SelfieScreen
            onContinue={handleSelfieContinue}
            onBack={handleBack}
            userDetails={flowData.userDetailsResponse}
          />
        );
      case 'complete':
        return (
          <CompletionScreen
            onContinue={handleCompletion}
            kycData={flowData}
            withSelfie={flowData.withSelfie}
          />
        );
      default:
        return null;
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="container">
        <AnimatePresence mode="wait">
          <motion.div
            key={currentScreen}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
          >
            {renderScreen()}
          </motion.div>
        </AnimatePresence>
      </div>

      {/* Development Debug Panel (remove in production) */}
      {/* {process.env.NODE_ENV === 'development' && (
        <div className="fixed bottom-4 right-4 bg-black bg-opacity-75 text-white p-2 rounded text-xs max-w-xs">
          <div>Screen: {currentScreen}</div>
          <div>Progress: {kycFlow.getProgress().percentage}%</div>
          <div>Complete: {kycFlow.isComplete() ? 'Yes' : 'No'}</div>
        </div>
      )} */}
    </div>
  );
}

export default App;