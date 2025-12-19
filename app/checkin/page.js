// app/checkin/page.js
// Main check-in page that users see when they scan QR code

'use client';

import { useState } from 'react';
import { useSearchParams } from 'next/navigation';

export default function CheckInPage() {
  const searchParams = useSearchParams();
  const churchId = searchParams.get('church'); // Get church ID from URL
  
  const [phoneNumber, setPhoneNumber] = useState('');
  const [name, setName] = useState('');
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');
  const [isSuccess, setIsSuccess] = useState(false);

  const handleCheckIn = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage('');

    try {
      // Call our API to handle check-in
      const response = await fetch('/api/checkin', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          phoneNumber: phoneNumber,
          name: name,
          churchId: churchId,
          method: 'qr'
        }),
      });

      const data = await response.json();

      if (data.success) {
        setIsSuccess(true);
        setMessage(data.message);
        // Clear form
        setPhoneNumber('');
        setName('');
      } else {
        setIsSuccess(false);
        setMessage(data.error || 'Something went wrong. Please try again.');
      }
    } catch (error) {
      setIsSuccess(false);
      setMessage('Error connecting to server. Please check your internet.');
      console.error('Check-in error:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-500 via-purple-500 to-pink-500 flex items-center justify-center p-4">
      <div className="max-w-md w-full">
        {/* Card Container */}
        <div className="bg-white rounded-2xl shadow-2xl p-8">
          {/* Header */}
          <div className="text-center mb-8">
            <div className="text-6xl mb-4">🙏</div>
            <h1 className="text-3xl font-bold text-gray-800 mb-2">
              Welcome!
            </h1>
            <p className="text-gray-600">
              Check in to mark your attendance
            </p>
          </div>

          {/* Success/Error Message */}
          {message && (
            <div className={`mb-6 p-4 rounded-lg ${
              isSuccess 
                ? 'bg-green-100 border border-green-400 text-green-700' 
                : 'bg-red-100 border border-red-400 text-red-700'
            }`}>
              <div className="flex items-center">
                <span className="text-2xl mr-3">
                  {isSuccess ? '✅' : '❌'}
                </span>
                <p>{message}</p>
              </div>
            </div>
          )}

          {/* Check-in Form */}
          <form onSubmit={handleCheckIn} className="space-y-6">
            {/* Phone Number Input */}
            <div>
              <label 
                htmlFor="phone" 
                className="block text-sm font-medium text-gray-700 mb-2"
              >
                Phone Number *
              </label>
              <input
                type="tel"
                id="phone"
                value={phoneNumber}
                onChange={(e) => setPhoneNumber(e.target.value)}
                placeholder="+254710987128"
                required
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
              <p className="text-xs text-gray-500 mt-1">
                Include country code (e.g., +254)
              </p>
            </div>

            {/* Name Input */}
            <div>
              <label 
                htmlFor="name" 
                className="block text-sm font-medium text-gray-700 mb-2"
              >
                Full Name *
              </label>
              <input
                type="text"
                id="name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Your full name"
                required
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              disabled={loading}
              className={`w-full py-4 rounded-lg font-semibold text-white text-lg transition-all ${
                loading
                  ? 'bg-gray-400 cursor-not-allowed'
                  : 'bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700 shadow-lg hover:shadow-xl'
              }`}
            >
              {loading ? (
                <span className="flex items-center justify-center">
                  <svg className="animate-spin h-5 w-5 mr-3" viewBox="0 0 24 24">
                    <circle 
                      className="opacity-25" 
                      cx="12" 
                      cy="12" 
                      r="10" 
                      stroke="currentColor" 
                      strokeWidth="4"
                      fill="none"
                    />
                    <path 
                      className="opacity-75" 
                      fill="currentColor" 
                      d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                    />
                  </svg>
                  Checking in...
                </span>
              ) : (
                '✅ Check In Now'
              )}
            </button>
          </form>

          {/* Footer Info */}
          <div className="mt-8 text-center text-sm text-gray-500">
            <p>🔒 Your information is secure</p>
            <p className="mt-1">Powered by AttendEase</p>
          </div>
        </div>

        {/* Additional Info Card */}
        <div className="mt-4 bg-white/90 backdrop-blur rounded-lg p-4 text-center">
          <p className="text-sm text-gray-700">
            <strong>First time here?</strong> Welcome! 🎉
          </p>
          <p className="text-xs text-gray-600 mt-1">
            You'll receive an SMS confirmation after checking in
          </p>
        </div>
      </div>
    </div>
  );
}