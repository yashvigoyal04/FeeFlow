import React, { createContext, useContext, useState, ReactNode } from 'react';

interface User {
  id: string;
  name: string;
  type: 'student' | 'admin';
  email: string;
  standard?: string;
  rollNumber?: string;
}

interface PaymentRecord {
  id: string;
  studentId: string;
  studentName: string;
  rollNumber: string;
  standard: string;
  feeType: string;
  amount: number;
  dueDate: string;
  paidDate?: string;
  status: 'pending' | 'paid' | 'overdue';
  paymentMethod?: string;
  transactionId?: string;
  razorpayPaymentId?: string;
  razorpayOrderId?: string;
}

interface AuthContextType {
  user: User | null;
  login: (email: string, password: string, type: 'student' | 'admin') => boolean;
  logout: () => void;
  paymentRecords: PaymentRecord[];
  updatePaymentStatus: (feeId: string, paymentData: any) => void;
  createStudent: (studentData: Omit<User, 'id' | 'type'> & { password: string }) => boolean;
  getPaymentReceipt: (paymentId: string) => PaymentRecord | null;
  updateDueDate: (feeId: string, newDueDate: string) => boolean;
  getAllStudents: () => User[];
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

// Mock users for demonstration
const mockUsers = [
  {
    id: '1',
    name: 'John Doe',
    type: 'student' as const,
    email: 'john@student.com',
    password: 'student123',
    standard: 'Grade 10',
    rollNumber: '2024001'
  },
  {
    id: '2',
    name: 'Jane Smith',
    type: 'student' as const,
    email: 'jane@student.com',
    password: 'student123',
    standard: 'Grade 12',
    rollNumber: '2024002'
  },
  {
    id: '3',
    name: 'Admin User',
    type: 'admin' as const,
    email: 'admin@school.com',
    password: 'admin123'
  }
];

// Initial payment records
const initialPaymentRecords: PaymentRecord[] = [
  {
    id: '1',
    studentId: '1',
    studentName: 'John Doe',
    rollNumber: '2024001',
    standard: 'Grade 10',
    feeType: 'Tuition Fee',
    amount: 12000,
    dueDate: '2024-02-15',
    status: 'pending'
  },
  {
    id: '2',
    studentId: '1',
    studentName: 'John Doe',
    rollNumber: '2024001',
    standard: 'Grade 10',
    feeType: 'Library Fee',
    amount: 500,
    dueDate: '2024-02-20',
    status: 'pending'
  },
  {
    id: '3',
    studentId: '1',
    studentName: 'John Doe',
    rollNumber: '2024001',
    standard: 'Grade 10',
    feeType: 'Activity Fee',
    amount: 1000,
    dueDate: '2024-01-15',
    status: 'paid',
    paidDate: '2024-01-10',
    paymentMethod: 'Razorpay',
    transactionId: 'txn_demo123',
    razorpayPaymentId: 'pay_demo123'
  },
  {
    id: '4',
    studentId: '1',
    studentName: 'John Doe',
    rollNumber: '2024001',
    standard: 'Grade 10',
    feeType: 'Exam Fee',
    amount: 2000,
    dueDate: '2024-01-30',
    status: 'overdue'
  },
  {
    id: '5',
    studentId: '2',
    studentName: 'Jane Smith',
    rollNumber: '2024002',
    standard: 'Grade 12',
    feeType: 'Tuition Fee',
    amount: 15000,
    dueDate: '2024-02-15',
    status: 'paid',
    paidDate: '2024-02-10',
    paymentMethod: 'Razorpay',
    transactionId: 'txn_demo456',
    razorpayPaymentId: 'pay_demo456'
  }
];

export const AuthProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [paymentRecords, setPaymentRecords] = useState<PaymentRecord[]>(initialPaymentRecords);

  const login = (email: string, password: string, type: 'student' | 'admin'): boolean => {
    const foundUser = mockUsers.find(
      u => u.email === email && u.password === password && u.type === type
    );

    if (foundUser) {
      const { password: _, ...userWithoutPassword } = foundUser;
      setUser(userWithoutPassword);
      return true;
    }
    return false;
  };

  const logout = () => {
    setUser(null);
  };

  const updatePaymentStatus = (feeId: string, paymentData: any) => {
    setPaymentRecords(prev => prev.map(record => {
      if (record.id === feeId) {
        return {
          ...record,
          status: 'paid' as const,
          paidDate: new Date().toISOString().split('T')[0],
          paymentMethod: 'Razorpay',
          transactionId: paymentData.razorpay_payment_id,
          razorpayPaymentId: paymentData.razorpay_payment_id,
          razorpayOrderId: paymentData.razorpay_order_id
        };
      }
      return record;
    }));
  };

  const createStudent = (studentData: Omit<User, 'id' | 'type'> & { password: string }): boolean => {
    try {
      const newId = (mockUsers.length + 1).toString();
      const newUser = {
        id: newId,
        name: studentData.name,
        type: 'student' as const,
        email: studentData.email,
        password: studentData.password,
        standard: studentData.standard,
        rollNumber: studentData.rollNumber
      };
      
      // Check if email or roll number already exists
      const emailExists = mockUsers.some(u => u.email === studentData.email);
      const rollExists = mockUsers.some(u => u.rollNumber === studentData.rollNumber);
      
      if (emailExists || rollExists) {
        return false;
      }
      
      mockUsers.push(newUser);
      
      // Create initial fees for the new student
      const baseFee = studentData.standard === 'Grade 12' ? 15000 : 12000;
      const newFees: PaymentRecord[] = [
        {
          id: `${newId}_1`,
          studentId: newId,
          studentName: studentData.name,
          rollNumber: studentData.rollNumber!,
          standard: studentData.standard!,
          feeType: 'Tuition Fee',
          amount: baseFee,
          dueDate: '2024-03-15',
          status: 'pending'
        },
        {
          id: `${newId}_2`,
          studentId: newId,
          studentName: studentData.name,
          rollNumber: studentData.rollNumber!,
          standard: studentData.standard!,
          feeType: 'Library Fee',
          amount: 500,
          dueDate: '2024-03-20',
          status: 'pending'
        }
      ];
      
      setPaymentRecords(prev => [...prev, ...newFees]);
      return true;
    } catch (error) {
      return false;
    }
  };

  const getPaymentReceipt = (paymentId: string): PaymentRecord | null => {
    return paymentRecords.find(record => record.id === paymentId) || null;
  };

  const updateDueDate = (feeId: string, newDueDate: string): boolean => {
    try {
      setPaymentRecords(prev => prev.map(record => {
        if (record.id === feeId) {
          // Update status based on new due date
          const today = new Date().toISOString().split('T')[0];
          const newStatus = record.status === 'paid' ? 'paid' : 
                           newDueDate < today ? 'overdue' : 'pending';
          
          return {
            ...record,
            dueDate: newDueDate,
            status: newStatus
          };
        }
        return record;
      }));
      return true;
    } catch (error) {
      return false;
    }
  };

  const getAllStudents = (): User[] => {
    return mockUsers.filter(user => user.type === 'student').map(user => {
      const { password, ...userWithoutPassword } = user;
      return userWithoutPassword;
    });
  };

  return (
    <AuthContext.Provider value={{ 
      user, 
      login, 
      logout, 
      paymentRecords, 
      updatePaymentStatus, 
      createStudent, 
      getPaymentReceipt,
      updateDueDate,
      getAllStudents
    }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};