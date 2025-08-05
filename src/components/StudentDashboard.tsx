import React, { useState } from 'react';
import { CreditCard, Clock, CheckCircle, AlertCircle } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { PaymentModal } from './PaymentModal';
import { PaymentReceipt } from './PaymentReceipt';

interface FeeItem {
  id: string;
  studentId: string;
  studentName: string;
  rollNumber: string;
  standard: string;
  type: string;
  amount: number;
  dueDate: string;
  paidDate?: string;
  status: 'pending' | 'paid' | 'overdue';
  description: string;
  paymentMethod?: string;
  transactionId?: string;
}

export const StudentDashboard: React.FC = () => {
  const { user, paymentRecords } = useAuth();
  const [selectedFee, setSelectedFee] = useState<FeeItem | null>(null);
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [selectedReceipt, setSelectedReceipt] = useState<FeeItem | null>(null);
  const [showReceipt, setShowReceipt] = useState(false);

  // Get fees for current student
  const fees = paymentRecords.filter(record => record.studentId === user?.id).map(record => ({
    id: record.id,
    studentId: record.studentId,
    studentName: record.studentName,
    rollNumber: record.rollNumber,
    standard: record.standard,
    type: record.feeType,
    amount: record.amount,
    dueDate: record.dueDate,
    paidDate: record.paidDate,
    status: record.status,
    description: `${record.feeType} for ${record.standard}`,
    paymentMethod: record.paymentMethod,
    transactionId: record.transactionId
  }));

  const totalPending = fees.filter(f => f.status === 'pending').reduce((sum, f) => sum + f.amount, 0);
  const totalPaid = fees.filter(f => f.status === 'paid').reduce((sum, f) => sum + f.amount, 0);
  const overdueCount = fees.filter(f => f.status === 'overdue').length;

  const handlePayment = (fee: FeeItem) => {
    setSelectedFee(fee);
    setShowPaymentModal(true);
  };

  const handlePaymentSuccess = () => {
    setShowPaymentModal(false);
    setSelectedFee(null);
  };

  const handleViewReceipt = (fee: FeeItem) => {
    setSelectedReceipt(fee);
    setShowReceipt(true);
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'paid':
        return <CheckCircle className="h-5 w-5 text-green-600" />;
      case 'overdue':
        return <AlertCircle className="h-5 w-5 text-red-600" />;
      default:
        return <Clock className="h-5 w-5 text-yellow-600" />;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'paid':
        return 'bg-green-100 text-green-800';
      case 'overdue':
        return 'bg-red-100 text-red-800';
      default:
        return 'bg-yellow-100 text-yellow-800';
    }
  };

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-lg shadow-sm p-6">
        <h2 className="text-xl font-semibold text-gray-900 mb-4">Student Information</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <p className="text-sm text-gray-500">Name</p>
            <p className="font-medium">{user?.name}</p>
          </div>
          <div>
            <p className="text-sm text-gray-500">Roll Number</p>
            <p className="font-medium">{user?.rollNumber}</p>
          </div>
          <div>
            <p className="text-sm text-gray-500">Standard</p>
            <p className="font-medium">{user?.standard}</p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white rounded-lg shadow-sm p-6">
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <CreditCard className="h-8 w-8 text-blue-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-500">Total Pending</p>
              <p className="text-2xl font-bold text-gray-900">₹{totalPending.toLocaleString()}</p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow-sm p-6">
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <CheckCircle className="h-8 w-8 text-green-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-500">Total Paid</p>
              <p className="text-2xl font-bold text-gray-900">₹{totalPaid.toLocaleString()}</p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow-sm p-6">
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <AlertCircle className="h-8 w-8 text-red-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-500">Overdue</p>
              <p className="text-2xl font-bold text-gray-900">{overdueCount}</p>
            </div>
          </div>
        </div>
      </div>

      <div className="bg-white rounded-lg shadow-sm overflow-hidden">
        <div className="px-6 py-4 border-b border-gray-200">
          <h3 className="text-lg font-medium text-gray-900">Fee Details</h3>
        </div>
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Fee Type
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Amount
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Due Date
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Status
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Action
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {fees.map((fee) => (
                <tr key={fee.id} className="hover:bg-gray-50">
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div>
                      <div className="text-sm font-medium text-gray-900">{fee.type}</div>
                      <div className="text-sm text-gray-500">{fee.description}</div>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm font-medium text-gray-900">
                      ₹{fee.amount.toLocaleString()}
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm text-gray-900">{fee.dueDate}</div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getStatusColor(fee.status)}`}>
                      {getStatusIcon(fee.status)}
                      <span className="ml-1 capitalize">{fee.status}</span>
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                    {fee.status === 'pending' || fee.status === 'overdue' ? (
                      <button
                        onClick={() => handlePayment(fee)}
                        className="text-blue-600 hover:text-blue-900 font-medium"
                      >
                        Pay Now
                      </button>
                    ) : (
                      <div className="space-y-1">
                        <span className="text-green-600 font-medium block">Paid</span>
                        <button
                          onClick={() => handleViewReceipt(fee)}
                          className="text-blue-600 hover:text-blue-900 text-xs font-medium"
                        >
                          View Receipt
                        </button>
                      </div>
                    )}
                        {fee.paidDate && (
                          <div className="text-xs text-gray-500 mt-1">
                            {fee.paidDate}
                          </div>
                        )}
                        {fee.transactionId && (
                          <div className="text-xs text-gray-400 mt-1">
                            ID: {fee.transactionId.substring(0, 12)}...
                          </div>
                        )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {showPaymentModal && selectedFee && (
        <PaymentModal
          fee={selectedFee}
          onClose={() => setShowPaymentModal(false)}
          onSuccess={handlePaymentSuccess}
        />
      )}

      {showReceipt && selectedReceipt && (
        <PaymentReceipt
          paymentRecord={selectedReceipt}
          onClose={() => setShowReceipt(false)}
        />
      )}
    </div>
  );
};