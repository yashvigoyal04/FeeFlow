import React, { useState } from 'react';
import { X, Calendar, AlertCircle, CheckCircle } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';

interface EditDueDateModalProps {
  fee: {
    id: string;
    studentName: string;
    rollNumber: string;
    feeType: string;
    amount: number;
    dueDate: string;
    status: string;
  };
  onClose: () => void;
  onSuccess: () => void;
}

export const EditDueDateModal: React.FC<EditDueDateModalProps> = ({ fee, onClose, onSuccess }) => {
  const [newDueDate, setNewDueDate] = useState(fee.dueDate);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const { updateDueDate } = useAuth();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const success = updateDueDate(fee.id, newDueDate);
      if (success) {
        onSuccess();
      } else {
        setError('Failed to update due date. Please try again.');
      }
    } catch (error) {
      setError('An error occurred while updating the due date.');
    } finally {
      setLoading(false);
    }
  };

  const today = new Date().toISOString().split('T')[0];
  const isOverdue = newDueDate < today;
  const originalDate = new Date(fee.dueDate);
  const newDate = new Date(newDueDate);
  const isExtended = newDate > originalDate;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg max-w-md w-full">
        <div className="flex items-center justify-between p-6 border-b border-gray-200">
          <h3 className="text-lg font-medium text-gray-900">Edit Due Date</h3>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 transition-colors"
          >
            <X className="h-6 w-6" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-6">
          {/* Fee Information */}
          <div className="bg-gray-50 rounded-lg p-4">
            <h4 className="font-medium text-gray-900 mb-2">Fee Details</h4>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-gray-600">Student:</span>
                <span className="font-medium">{fee.studentName} ({fee.rollNumber})</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Fee Type:</span>
                <span className="font-medium">{fee.feeType}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Amount:</span>
                <span className="font-medium">₹{fee.amount.toLocaleString()}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Current Status:</span>
                <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                  fee.status === 'paid' ? 'bg-green-100 text-green-800' :
                  fee.status === 'overdue' ? 'bg-red-100 text-red-800' :
                  'bg-yellow-100 text-yellow-800'
                }`}>
                  {fee.status.charAt(0).toUpperCase() + fee.status.slice(1)}
                </span>
              </div>
            </div>
          </div>

          {/* Current Due Date */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Current Due Date
            </label>
            <div className="bg-gray-100 px-3 py-2 rounded-md text-sm text-gray-600">
              {fee.dueDate}
            </div>
          </div>

          {/* New Due Date */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              New Due Date
            </label>
            <div className="relative">
              <input
                type="date"
                value={newDueDate}
                onChange={(e) => setNewDueDate(e.target.value)}
                min={today}
                className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                required
              />
              <Calendar className="h-5 w-5 text-gray-400 absolute left-3 top-2.5" />
            </div>
          </div>

          {/* Status Preview */}
          {newDueDate !== fee.dueDate && (
            <div className={`rounded-lg p-4 ${
              isOverdue ? 'bg-red-50 border border-red-200' : 
              isExtended ? 'bg-green-50 border border-green-200' : 
              'bg-blue-50 border border-blue-200'
            }`}>
              <div className="flex items-center">
                {isOverdue ? (
                  <AlertCircle className="h-5 w-5 text-red-600 mr-2" />
                ) : (
                  <CheckCircle className="h-5 w-5 text-green-600 mr-2" />
                )}
                <div>
                  <p className={`text-sm font-medium ${
                    isOverdue ? 'text-red-800' : 'text-green-800'
                  }`}>
                    {isOverdue ? 'Warning: This date is in the past' : 
                     isExtended ? 'Due date will be extended' : 
                     'Due date will be updated'}
                  </p>
                  <p className={`text-xs ${
                    isOverdue ? 'text-red-600' : 'text-green-600'
                  }`}>
                    {isOverdue ? 'Fee status will be marked as overdue' :
                     fee.status !== 'paid' ? 'Fee status will be updated to pending' :
                     'Paid status will remain unchanged'}
                  </p>
                </div>
              </div>
            </div>
          )}

          {error && (
            <div className="bg-red-50 border border-red-200 rounded-lg p-4">
              <p className="text-red-600 text-sm">{error}</p>
            </div>
          )}

          <div className="flex space-x-3 pt-4">
            <button
              type="button"
              onClick={onClose}
              disabled={loading}
              className="flex-1 px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 rounded-md hover:bg-gray-200 transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading || newDueDate === fee.dueDate}
              className="flex-1 px-4 py-2 text-sm font-medium text-white bg-blue-600 rounded-md hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
              {loading ? 'Updating...' : 'Update Due Date'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};