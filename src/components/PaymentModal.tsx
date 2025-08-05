import React, { useState, useEffect } from 'react';
import { X, CreditCard, Shield, Clock, AlertCircle, CheckCircle } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { PaymentReceipt } from './PaymentReceipt';
import { getApiUrl, API_CONFIG, getApiConnectHeaders } from '../config/api';

interface Fee {
  id: string;
  type: string;
  amount: number;
  dueDate: string;
  status: string;
  description: string;
}

interface PaymentModalProps {
  fee: Fee;
  onClose: () => void;
  onSuccess: () => void;
}

declare global {
  interface Window {
    Razorpay: any;
  }
}

export const PaymentModal: React.FC<PaymentModalProps> = ({ fee, onClose, onSuccess }) => {
  const [loading, setLoading] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState('razorpay');
  const [error, setError] = useState('');
  const [showReceipt, setShowReceipt] = useState(false);
  const [paymentRecord, setPaymentRecord] = useState<any>(null);
  const [razorpayLoaded, setRazorpayLoaded] = useState(false);
  const [networkError, setNetworkError] = useState(false);
  const { user, updatePaymentStatus } = useAuth();

  useEffect(() => {
    checkRazorpayAvailability();
  }, []);

  const checkRazorpayAvailability = async () => {
    try {
      console.log('Checking Razorpay availability...');
      
      // Check if Razorpay script is already loaded
      if (typeof window.Razorpay !== 'undefined') {
        console.log('Razorpay already available');
        setRazorpayLoaded(true);
        setNetworkError(false);
        return;
      }

      // Check if script is already in DOM
      const existingScript = document.querySelector('script[src*="razorpay"]');
      if (existingScript) {
        console.log('Razorpay script already in DOM, waiting for load...');
        // Wait a bit more for it to load
        setTimeout(() => {
          if (typeof window.Razorpay !== 'undefined') {
            setRazorpayLoaded(true);
            setNetworkError(false);
          } else {
            console.log('Razorpay script in DOM but not loaded, forcing demo mode');
            setNetworkError(true);
          }
        }, 2000);
        return;
      }

      console.log('Loading Razorpay script dynamically...');
      // Try to load Razorpay script dynamically
      const script = document.createElement('script');
      script.src = 'https://checkout.razorpay.com/v1/checkout.js';
      script.async = true;
      
      script.onload = () => {
        console.log('Razorpay script loaded successfully');
        setRazorpayLoaded(true);
        setNetworkError(false);
      };
      
      script.onerror = () => {
        console.error('Failed to load Razorpay script');
        setNetworkError(true);
        setRazorpayLoaded(false);
      };
      
      document.head.appendChild(script);

      // Timeout after 5 seconds (reduced from 10)
      setTimeout(() => {
        if (typeof window.Razorpay === 'undefined') {
          console.log('Razorpay script timeout, using demo mode');
          setNetworkError(true);
        }
      }, 5000);

    } catch (error) {
      console.error('Error checking Razorpay availability:', error);
      setNetworkError(true);
    }
  };

  const handleDemoPayment = async () => {
    setLoading(true);
    setError('');

    try {
      // Simulate payment processing
      await new Promise(resolve => setTimeout(resolve, 2000));

      // Generate demo payment response
      const demoResponse = {
        razorpay_payment_id: `pay_demo_${Date.now()}`,
        razorpay_order_id: `order_demo_${Date.now()}`,
        razorpay_signature: `demo_signature_${Date.now()}`
      };

      console.log('Demo payment successful:', demoResponse);
      
      // Update payment status
      updatePaymentStatus(fee.id, demoResponse);
      
      // Create payment record for receipt
      const record = {
        id: fee.id,
        studentName: user?.name || 'Student',
        rollNumber: user?.rollNumber || '',
        standard: user?.standard || '',
        feeType: fee.type,
        amount: fee.amount,
        paidDate: new Date().toLocaleDateString('en-IN'),
        transactionId: demoResponse.razorpay_payment_id,
        razorpayPaymentId: demoResponse.razorpay_payment_id,
        paymentMethod: 'Demo Payment'
      };
      
      setPaymentRecord(record);
      setLoading(false);
      setShowReceipt(true);

    } catch (error) {
      setLoading(false);
      setError('Demo payment failed. Please try again.');
    }
  };

  const handleRazorpayPayment = async () => {
    setLoading(true);
    setError('');

    try {
      console.log('Starting Razorpay payment process...');
      console.log('razorpayLoaded:', razorpayLoaded);
      console.log('window.Razorpay:', typeof window.Razorpay);
      
      // Force load Razorpay if not available
      if (typeof window.Razorpay === 'undefined') {
        console.log('Razorpay not available, attempting to load...');
        // Wait a bit for script to load
        await new Promise(resolve => setTimeout(resolve, 1000));
        
        if (typeof window.Razorpay === 'undefined') {
          throw new Error('Razorpay script failed to load. Please refresh the page and try again.');
        }
      }

      // Call backend API to create Razorpay order
      console.log('Creating order via backend API...');
      console.log('Amount:', fee.amount * 100, 'Currency: INR');
      console.log('API URL:', getApiUrl(API_CONFIG.ENDPOINTS.CREATE_ORDER));
      console.log('Headers:', getApiConnectHeaders());
      
      const orderResponse = await fetch(getApiUrl(API_CONFIG.ENDPOINTS.CREATE_ORDER), {
        method: 'POST',
        headers: {
          ...getApiConnectHeaders(),
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          amount: fee.amount * 100, // Convert to paise
          currency: 'INR'
        }),
        // Handle certificate issues for API Connect
        mode: 'cors'
      });

      if (!orderResponse.ok) {
        throw new Error(`Failed to create order: ${orderResponse.status}`);
      }

      const orderData = await orderResponse.json();
      console.log('Order created successfully:', orderData);

      console.log('Initializing Razorpay payment with:', {
        amount: fee.amount * 100,
        currency: 'INR',
        orderId: orderData.orderId
      });

      const options = {
        key: API_CONFIG.RAZORPAY.LIVE_KEY,
        amount: fee.amount * 100,
        currency: 'INR',
        name: 'EduPay Platform',
        description: fee.description,
        order_id: orderData.orderId,
        handler: function (response: any) {
          console.log('Payment successful:', response);
          
          updatePaymentStatus(fee.id, response);
          
          const record = {
            id: fee.id,
            studentName: user?.name || 'Student',
            rollNumber: user?.rollNumber || '',
            standard: user?.standard || '',
            feeType: fee.type,
            amount: fee.amount,
            paidDate: new Date().toLocaleDateString('en-IN'),
            transactionId: response.razorpay_payment_id,
            razorpayPaymentId: response.razorpay_payment_id,
            paymentMethod: 'Razorpay'
          };
          
          setPaymentRecord(record);
          setLoading(false);
          setShowReceipt(true);
        },
        prefill: {
          name: user?.name || 'Student',
          email: user?.email || 'student@example.com',
          contact: '9000090000'
        },
        notes: {
          fee_type: fee.type,
          fee_id: fee.id,
          student_id: user?.id || '',
          roll_number: user?.rollNumber || '',
          order_id: orderData.orderId
        },
        theme: {
          color: '#3B82F6'
        },
        modal: {
          ondismiss: function() {
            console.log('Payment modal dismissed');
            setLoading(false);
          }
        }
      };

      const rzp = new window.Razorpay(options);
      
      rzp.on('payment.failed', function (response: any) {
        console.error('Payment failed:', response.error);
        setLoading(false);
        setError(`Payment failed: ${response.error.description || 'Please try again'}`);
      });
      
      rzp.open();

    } catch (error) {
      console.error('Payment initialization error:', error);
      setLoading(false);
      setError(error instanceof Error ? error.message : 'Payment initialization failed. Please try again.');
    }
  };

  const handlePayment = () => {
    console.log('=== PAYMENT DEBUG ===');
    console.log('networkError:', networkError);
    console.log('razorpayLoaded:', razorpayLoaded);
    console.log('window.Razorpay available:', typeof window.Razorpay !== 'undefined');
    console.log('====================');
    
    // Force real Razorpay payment - let's see what happens
    console.log('Forcing real Razorpay payment');
    handleRazorpayPayment();
  };

  const handleReceiptClose = () => {
    setShowReceipt(false);
    onSuccess();
  };

  if (showReceipt && paymentRecord) {
    return (
      <PaymentReceipt
        paymentRecord={paymentRecord}
        onClose={handleReceiptClose}
      />
    );
  }

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg max-w-md w-full">
        <div className="flex items-center justify-between p-6 border-b border-gray-200">
          <h3 className="text-lg font-medium text-gray-900">Payment Details</h3>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 transition-colors"
          >
            <X className="h-6 w-6" />
          </button>
        </div>

        <div className="p-6 space-y-6">
          <div className="bg-gray-50 rounded-lg p-4">
            <h4 className="font-medium text-gray-900 mb-2">{fee.type}</h4>
            <p className="text-sm text-gray-600 mb-3">{fee.description}</p>
            
            <div className="flex justify-between items-center">
              <span className="text-sm text-gray-500">Amount</span>
              <span className="text-xl font-bold text-gray-900">₹{fee.amount.toLocaleString()}</span>
            </div>
            
            <div className="flex justify-between items-center mt-2">
              <span className="text-sm text-gray-500">Due Date</span>
              <span className="text-sm text-gray-900">{fee.dueDate}</span>
            </div>
          </div>

          {/* Network Status Indicator */}
          {networkError ? (
            <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
              <div className="flex items-center">
                <AlertCircle className="h-5 w-5 text-yellow-600 mr-2" />
                <div>
                  <span className="text-sm font-medium text-yellow-900">Payment Gateway Offline</span>
                  <p className="text-sm text-yellow-700 mt-1">
                    Using demo mode for testing. Payment will be simulated.
                  </p>
                </div>
              </div>
            </div>
          ) : razorpayLoaded ? (
            <div className="bg-green-50 border border-green-200 rounded-lg p-4">
              <div className="flex items-center">
                <CheckCircle className="h-5 w-5 text-green-600 mr-2" />
                <span className="text-sm font-medium text-green-900">Payment Gateway Ready</span>
              </div>
            </div>
          ) : (
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
              <div className="flex items-center">
                <Clock className="h-5 w-5 text-blue-600 mr-2" />
                <span className="text-sm font-medium text-blue-900">Loading Payment Gateway...</span>
              </div>
            </div>
          )}

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-3">
              Payment Method
            </label>
            <div className="space-y-2">
              <label className="flex items-center">
                <input
                  type="radio"
                  name="paymentMethod"
                  value="razorpay"
                  checked={paymentMethod === 'razorpay'}
                  onChange={(e) => setPaymentMethod(e.target.value)}
                  className="text-blue-600 focus:ring-blue-500"
                />
                <div className="ml-3 flex items-center">
                  <CreditCard className="h-5 w-5 text-blue-600 mr-2" />
                  <span className="text-sm font-medium text-gray-700">
                    {networkError ? 'Demo Payment' : 'Razorpay'}
                  </span>
                </div>
              </label>
              <p className="text-xs text-gray-500 ml-6">
                {networkError 
                  ? 'Demo mode - Payment will be simulated for testing'
                  : 'Supports UPI, Cards, Net Banking, and Wallets'
                }
              </p>
            </div>
          </div>

          {error && (
            <div className="bg-red-50 border border-red-200 rounded-lg p-4">
              <div className="flex items-center">
                <AlertCircle className="h-5 w-5 text-red-600 mr-2" />
                <div className="text-red-600 text-sm font-medium">
                  {error}
                </div>
              </div>
            </div>
          )}

          <div className="bg-blue-50 rounded-lg p-4">
            <div className="flex items-center">
              <Shield className="h-5 w-5 text-blue-600 mr-2" />
              <span className="text-sm font-medium text-blue-900">Secure Payment</span>
            </div>
            <p className="text-sm text-blue-700 mt-1">
              Your payment is secured with 256-bit SSL encryption
            </p>
          </div>

          <div className="flex items-center text-sm text-gray-500">
            <Clock className="h-4 w-4 mr-1" />
            <span>Payment will be processed instantly</span>
          </div>

          {!networkError && (
            <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-3">
              <p className="text-xs text-yellow-800">
                <strong>Test Mode:</strong> Use these test credentials:
                <br />
                <strong>Card:</strong> 4111 1111 1111 1111, CVV: 123, Expiry: 12/25
                <br />
                <strong>UPI:</strong> success@razorpay (for instant success)
                <br />
                <strong>UPI:</strong> failure@razorpay (to test failure)
              </p>
            </div>
          )}
        </div>

        <div className="flex space-x-3 p-6 border-t border-gray-200">
          <button
            onClick={onClose}
            disabled={loading}
            className="flex-1 px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 rounded-md hover:bg-gray-200 transition-colors disabled:opacity-50"
          >
            Cancel
          </button>
          <button
            onClick={handlePayment}
            disabled={loading}
            className="flex-1 px-4 py-2 text-sm font-medium text-white bg-blue-600 rounded-md hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          >
            {loading ? 
              (networkError ? 'Processing Demo Payment...' : 'Opening Razorpay...') : 
              `Pay ₹${fee.amount.toLocaleString()}`
            }
          </button>
        </div>
      </div>
    </div>
  );
};