import React, { useState, useRef, useCallback, useEffect } from 'react';
import { motion } from 'motion/react';
import { Camera, RotateCcw, CheckCircle, AlertCircle, X } from 'lucide-react';
import Button from '../components/Button';
import Header from '../components/Header';
import ProgressBar from '../components/ProgressBar';
import { kycService, kycFlow } from '../services/kycService';

const SelfieScreen = ({ onContinue, onBack, userDetails }) => {
  const [selfieCaptured, setSelfieCaptured] = useState(false);
  const [isRetaking, setIsRetaking] = useState(false);
  const [cameraError, setCameraError] = useState(null);
  const [cameraReady, setCameraReady] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const videoRef = useRef(null);
  const canvasRef = useRef(null);
  const [stream, setStream] = useState(null);

  const progress = kycFlow.getProgress();

  const startCamera = useCallback(async () => {
    try {
      setCameraError(null);
      setCameraReady(false);
      
      const mediaStream = await navigator.mediaDevices.getUserMedia({
        video: { 
          facingMode: 'user',
          width: { ideal: 640 },
          height: { ideal: 480 }
        }
      });
      
      setStream(mediaStream);
      
      if (videoRef.current) {
        videoRef.current.srcObject = mediaStream;
        videoRef.current.onloadedmetadata = () => {
          setCameraReady(true);
        };
      }
    } catch (error) {
      console.error('Error accessing camera:', error);
      setCameraError('Unable to access camera. Please check permissions and try again.');
    }
  }, []);

  const stopCamera = useCallback(() => {
    if (stream) {
      stream.getTracks().forEach(track => track.stop());
      setStream(null);
      setCameraReady(false);
    }
  }, [stream]);

  const capturePhoto = () => {
    if (videoRef.current && canvasRef.current && cameraReady) {
      const canvas = canvasRef.current;
      const video = videoRef.current;
      
      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;
      
      const ctx = canvas.getContext('2d');
      if (ctx) {
        ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
        setSelfieCaptured(true);
        stopCamera();
      }
    }
  };

  const retakePhoto = () => {
    setIsRetaking(true);
    setSelfieCaptured(false);
    setTimeout(() => {
      startCamera();
      setIsRetaking(false);
    }, 300);
  };

  const processSelfie = async () => {
    setIsProcessing(true);

    try {
      console.log('🔄 Processing selfie with mock service...');
      
      // Convert canvas to base64 (simulate selfie data)
      const canvas = canvasRef.current;
      const selfieData = {
        imageData: canvas?.toDataURL?.('image/jpeg', 0.8) || 'mock_selfie_data',
        timestamp: new Date().toISOString(),
        quality: 'high'
      };

      // Call mock service for selfie processing
      const selfieResult = await kycService.processSelfieVerification(selfieData, userDetails);

      console.log('✅ Selfie processing result:', selfieResult);

      if (selfieResult.success) {
        // Update KYC flow state
        kycFlow.updateSelfieResult(selfieResult);
        
        // Proceed to completion screen
        onContinue({
          selfieResult: selfieResult,
          withSelfie: true
        });
      } else {
        // Handle failed verification
        setCameraError('Face verification failed. Please retake the photo or continue without selfie.');
        setSelfieCaptured(false);
      }

    } catch (error) {
      console.error('❌ Selfie processing error:', error);
      setCameraError('Failed to process selfie. Please try again or continue without selfie.');
      setSelfieCaptured(false);
    } finally {
      setIsProcessing(false);
    }
  };

  const continueWithoutSelfie = async () => {
    setIsProcessing(true);
    
    try {
      console.log('🔄 Continuing without selfie...');
      
      // Still update the KYC flow but mark selfie as skipped
      kycFlow.updateSelfieResult({
        success: true,
        matched: false,
        skipped: true,
        confidence: 0,
        message: 'Selfie verification skipped by user'
      });

      // Small delay for UX
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      onContinue({
        selfieResult: null,
        withSelfie: false
      });

    } catch (error) {
      console.error('❌ Error continuing without selfie:', error);
      onContinue({
        selfieResult: null,
        withSelfie: false
      });
    } finally {
      setIsProcessing(false);
    }
  };

  useEffect(() => {
    startCamera();
    return () => stopCamera();
  }, [startCamera, stopCamera]);

  // Processing state
  if (isProcessing) {
    return (
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="min-h-screen bg-white flex flex-col"
      >
        <Header title="Selfie Verification" showBackButton={false} />

        <div className="flex-1 flex items-center justify-center p-6">
          <div className="text-center">
            <div className="relative w-20 h-20 mx-auto mb-6">
              <div className="absolute inset-0 border-4 border-gray-200 rounded-full"></div>
              <div className="absolute inset-0 border-4 border-primary rounded-full border-t-transparent animate-spin"></div>
              <div className="absolute inset-2 bg-primary rounded-full opacity-20 animate-pulse"></div>
            </div>
            
            <h2 className="text-xl font-medium text-gray-900 mb-2">
              Processing Selfie
            </h2>
            <p className="text-gray-600 mb-4">
              Please wait while we verify your identity...
            </p>

            <div className="max-w-xs mx-auto">
              <div className="space-y-2 text-sm text-gray-500">
                <div className="flex items-center">
                  <div className="w-2 h-2 bg-primary rounded-full mr-3 animate-pulse"></div>
                  <span>Analyzing facial features</span>
                </div>
                <div className="flex items-center">
                  <div className="w-2 h-2 bg-gray-300 rounded-full mr-3"></div>
                  <span>Matching with Aadhaar photo</span>
                </div>
                <div className="flex items-center">
                  <div className="w-2 h-2 bg-gray-300 rounded-full mr-3"></div>
                  <span>Generating verification score</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </motion.div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      className="min-h-screen bg-white flex flex-col"
    >
      <Header title="Selfie Verification" onBack={onBack} />

      <div className="flex-1 overflow-y-auto p-6">
        <ProgressBar progress={progress} />

        <div className="text-center mb-6">
          <h2 className="text-xl font-medium text-gray-900 mb-2">
            Take a Selfie
          </h2>
          <p className="text-gray-600">
            Position your face in the center and ensure good lighting for verification.
          </p>
        </div>

        <div className="relative mb-6">
          <div className="aspect-square bg-gray-100 rounded-xl overflow-hidden relative">
            {cameraError ? (
              <div className="w-full h-full flex items-center justify-center bg-gray-100">
                <div className="text-center p-6">
                  <AlertCircle size={48} color="#ef4444" style={{ margin: '0 auto 16px auto' }} />
                  <p className="text-gray-600 text-sm mb-4">{cameraError}</p>
                  <Button
                    onClick={startCamera}
                    size="sm"
                    variant="primary"
                  >
                    Try Again
                  </Button>
                </div>
              </div>
            ) : !selfieCaptured && !isRetaking ? (
              <>
                <video
                  ref={videoRef}
                  autoPlay
                  playsInline
                  muted
                  className="w-full h-full object-cover"
                  style={{ transform: 'scaleX(-1)' }}
                />
                {cameraReady && (
                  <div className="absolute inset-0 flex items-center justify-center">
                    <div style={{
                      width: '192px',
                      height: '256px',
                      border: '2px solid white',
                      borderRadius: '50%',
                      opacity: 0.5
                    }}></div>
                  </div>
                )}
                {!cameraReady && !cameraError && (
                  <div className="absolute inset-0 flex items-center justify-center bg-gray-100">
                    <div className="text-center">
                      <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-2"></div>
                      <p className="text-sm text-gray-600">Starting camera...</p>
                    </div>
                  </div>
                )}
              </>
            ) : selfieCaptured ? (
              <canvas
                ref={canvasRef}
                className="w-full h-full object-cover"
                style={{ transform: 'scaleX(-1)' }}
              />
            ) : (
              <div className="w-full h-full flex items-center justify-center bg-gray-200">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
              </div>
            )}
          </div>
        </div>

        <div className="alert alert-yellow mb-6">
          <AlertCircle size={20} color="#d97706" style={{ marginRight: '8px', marginTop: '2px', flexShrink: 0 }} />
          <div style={{ fontSize: '0.875rem', color: '#92400e' }}>
            <p style={{ fontWeight: 500, marginBottom: '8px' }}>For best results:</p>
            <ul style={{ listStyle: 'disc', paddingLeft: '20px' }}>
              <li style={{ marginBottom: '4px' }}>Look directly at the camera</li>
              <li style={{ marginBottom: '4px' }}>Ensure your face is well-lit</li>
              <li style={{ marginBottom: '4px' }}>Remove glasses if possible</li>
              <li>Keep a neutral expression</li>
            </ul>
          </div>
        </div>

      </div>

      {/* Fixed bottom buttons */}
      <div className="p-6 border-t border-gray-100 pb-10 bg-white">
        <div className="space-y-3">
          {!selfieCaptured && !cameraError ? (
            <>
              <Button
                onClick={capturePhoto}
                disabled={!cameraReady}
                className="w-full"
                icon={Camera}
              >
                {cameraReady ? 'Capture Selfie' : 'Preparing Camera...'}
              </Button>
              <Button
                onClick={continueWithoutSelfie}
                variant="outline"
                className="w-full"
                icon={X}
              >
                Continue without Selfie
              </Button>
            </>
          ) : cameraError ? (
            <Button
              onClick={continueWithoutSelfie}
              className="w-full"
              icon={X}
            >
              Continue without Selfie
            </Button>
          ) : selfieCaptured ? (
            <>
              <Button
                onClick={processSelfie}
                className="w-full"
                icon={CheckCircle}
              >
                Use This Photo
              </Button>
              <Button
                onClick={retakePhoto}
                variant="outline"
                className="w-full border-primary text-primary hover:bg-primary hover:text-white"
                icon={RotateCcw}
              >
                Retake Photo
              </Button>
              <Button
                onClick={continueWithoutSelfie}
                variant="outline"
                className="w-full"
                icon={X}
              >
                Continue without Selfie
              </Button>
            </>
          ) : null}
        </div>
      </div>
    </motion.div>
  );
};

export default SelfieScreen;