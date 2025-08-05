import React from 'react';
import { X, Download, CheckCircle, Calendar, CreditCard, User, GraduationCap } from 'lucide-react';

interface PaymentReceiptProps {
  paymentRecord: {
    id: string;
    studentName: string;
    rollNumber: string;
    standard: string;
    feeType: string;
    amount: number;
    paidDate?: string;
    transactionId?: string;
    razorpayPaymentId?: string;
    paymentMethod?: string;
  };
  onClose: () => void;
}

export const PaymentReceipt: React.FC<PaymentReceiptProps> = ({ paymentRecord, onClose }) => {
  const handleDownload = () => {
    const receiptContent = `
EDUPAY PLATFORM - PAYMENT RECEIPT
================================

Receipt ID: ${paymentRecord.id}
Date: ${paymentRecord.paidDate}
Time: ${new Date().toLocaleTimeString()}

STUDENT INFORMATION
------------------
Name: ${paymentRecord.studentName}
Roll Number: ${paymentRecord.rollNumber}
Standard: ${paymentRecord.standard}

PAYMENT DETAILS
--------------
Fee Type: ${paymentRecord.feeType}
Amount: ₹${paymentRecord.amount.toLocaleString()}
Payment Method: ${paymentRecord.paymentMethod}
Transaction ID: ${paymentRecord.transactionId}
Razorpay Payment ID: ${paymentRecord.razorpayPaymentId}

STATUS: PAID ✓

Thank you for your payment!
For any queries, contact: support@edupay.com
    `;

    const blob = new Blob([receiptContent], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `receipt_${paymentRecord.id}_${paymentRecord.paidDate}.txt`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg max-w-2xl w-full max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between p-6 border-b border-gray-200">
          <h3 className="text-xl font-bold text-gray-900">Payment Receipt</h3>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 transition-colors"
          >
            <X className="h-6 w-6" />
          </button>
        </div>

        <div className="p-8 print:p-4" id="receipt-content">
          {/* Header */}
          <div className="text-center mb-8">
            <div className="flex justify-center mb-4">
              <div className="bg-green-100 p-3 rounded-full">
                <CheckCircle className="h-8 w-8 text-green-600" />
              </div>
            </div>
            <h1 className="text-2xl font-bold text-gray-900 mb-2">EduPay Platform</h1>
            <p className="text-green-600 font-semibold">Payment Successful</p>
          </div>

          {/* Receipt Details */}
          <div className="bg-gray-50 rounded-lg p-6 mb-6">
            <div className="grid grid-cols-2 gap-4 text-sm">
              <div>
                <p className="text-gray-500">Receipt ID</p>
                <p className="font-medium">{paymentRecord.id}</p>
              </div>
              <div>
                <p className="text-gray-500">Payment Date</p>
                <p className="font-medium">{paymentRecord.paidDate}</p>
              </div>
              <div>
                <p className="text-gray-500">Transaction ID</p>
                <p className="font-medium font-mono text-xs">{paymentRecord.transactionId}</p>
              </div>
              <div>
                <p className="text-gray-500">Payment Method</p>
                <p className="font-medium">{paymentRecord.paymentMethod}</p>
              </div>
            </div>
          </div>

          {/* Student Information */}
          <div className="mb-6">
            <div className="flex items-center mb-4">
              <User className="h-5 w-5 text-blue-600 mr-2" />
              <h3 className="text-lg font-semibold text-gray-900">Student Information</h3>
            </div>
            <div className="bg-blue-50 rounded-lg p-4">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <p className="text-sm text-gray-600">Name</p>
                  <p className="font-medium">{paymentRecord.studentName}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-600">Roll Number</p>
                  <p className="font-medium">{paymentRecord.rollNumber}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-600">Standard</p>
                  <p className="font-medium">{paymentRecord.standard}</p>
                </div>
              </div>
            </div>
          </div>

          {/* Payment Information */}
          <div className="mb-6">
            <div className="flex items-center mb-4">
              <CreditCard className="h-5 w-5 text-green-600 mr-2" />
              <h3 className="text-lg font-semibold text-gray-900">Payment Details</h3>
            </div>
            <div className="bg-green-50 rounded-lg p-4">
              <div className="flex justify-between items-center mb-2">
                <span className="text-gray-600">Fee Type</span>
                <span className="font-medium">{paymentRecord.feeType}</span>
              </div>
              <div className="flex justify-between items-center mb-2">
                <span className="text-gray-600">Amount Paid</span>
                <span className="text-2xl font-bold text-green-600">₹{paymentRecord.amount.toLocaleString()}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-gray-600">Status</span>
                <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
                  <CheckCircle className="h-3 w-3 mr-1" />
                  Paid
                </span>
              </div>
            </div>
          </div>

          {/* Footer */}
          <div className="border-t border-gray-200 pt-6 text-center text-sm text-gray-500">
            <p className="mb-2">Thank you for your payment!</p>
            <p>For any queries, contact: support@edupay.com</p>
            <p className="mt-4 text-xs">This is a computer-generated receipt and does not require a signature.</p>
          </div>
        </div>

        <div className="flex space-x-3 p-6 border-t border-gray-200 print:hidden">
          <button
            onClick={handleDownload}
            className="flex-1 flex items-center justify-center px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 rounded-md hover:bg-gray-200 transition-colors"
          >
            <Download className="h-4 w-4 mr-2" />
            Download
          </button>
          <button
            onClick={handlePrint}
            className="flex-1 flex items-center justify-center px-4 py-2 text-sm font-medium text-white bg-blue-600 rounded-md hover:bg-blue-700 transition-colors"
          >
            Print Receipt
          </button>
        </div>
      </div>
    </div>
  );
};