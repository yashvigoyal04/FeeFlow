# EduPay Platform

A comprehensive student fee payment platform with Razorpay integration, featuring separate portals for students and administrators.

## Features

### Student Portal
- **Secure Login**: Email and password authentication
- **Fee Overview**: View all fees with amounts, due dates, and status
- **Payment Gateway**: Integrated Razorpay payment processing
- **Payment History**: Track all payment transactions
- **Standard-based Fees**: Fee structure varies by student's grade/standard

### Admin Portal
- **Dashboard**: Complete overview of payment statistics
- **Payment Tracking**: Monitor all student payments in real-time
- **Student Management**: View student information and payment status
- **Reports**: Export payment data and generate reports
- **Analytics**: Track collection trends and overdue payments

### Technical Features
- **Razorpay Integration**: Secure payment processing with test credentials
- **Responsive Design**: Works seamlessly on desktop and mobile
- **API Specification**: Complete YAML documentation for all endpoints
- **Modern UI**: Clean, professional interface with smooth animations

## API Configuration

The application uses the following Razorpay test credentials:
- **API Key**: `rzp_test_aEVXtHkM2In0aJ`
- **Key Secret**: `l2QPwYaAWNxmLAZUufULq3ZX`

## Demo Credentials

### Student Login
- **Email**: `john@student.com`
- **Password**: `student123`

### Admin Login
- **Email**: `admin@school.com`
- **Password**: `admin123`

## Fee Structure

The platform supports different fee structures based on student standards:
- **Grade 10**: Base tuition fee of ₹12,000
- **Grade 12**: Base tuition fee of ₹15,000
- **Additional Fees**: Library, Activity, and Exam fees

## API Documentation

Complete API specification is available in `api-specification.yaml`, including:
- Authentication endpoints
- Payment processing
- Student fee management
- Admin dashboard APIs
- Razorpay integration endpoints

## Getting Started

1. Clone the repository
2. Install dependencies: `npm install`
3. Start the development server: `npm run dev`
4. Access the application at `http://localhost:5173`

## Payment Flow

1. Student logs in and views pending fees
2. Selects a fee to pay and clicks "Pay Now"
3. Payment modal opens with Razorpay integration
4. Payment is processed securely through Razorpay
5. Payment status is updated in real-time
6. Admin can track all payments in the dashboard

## Security

- JWT-based authentication
- Secure payment processing with Razorpay
- Input validation and sanitization
- HTTPS enforcement in production
- Role-based access control

## Future Enhancements

- Email notifications for payment reminders
- Bulk payment processing
- Mobile app integration
- Advanced reporting and analytics
- Multi-language support