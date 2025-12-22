// app/qrcode/page.js
// Page to display and download QR codes

'use client';

import { useState, useEffect } from 'react';
import { supabase } from '@/lib/supabase';

export default function QRCodePage() {
  const [churches, setChurches] = useState([]);
  const [selectedChurch, setSelectedChurch] = useState('');
  const [qrCode, setQrCode] = useState('');
  const [checkInUrl, setCheckInUrl] = useState('');
  const [loading, setLoading] = useState(false);
  const [churchName, setChurchName] = useState('');

  // Fetch churches on load
  useEffect(() => {
    fetchChurches();
  }, []);

  async function fetchChurches() {
    try {
      const { data, error } = await supabase
        .from('churches')
        .select('*')
        .order('name');

      if (error) throw error;
      setChurches(data || []);

      // Auto-select first church
      if (data && data.length > 0) {
        setSelectedChurch(data[0].id);
        generateQRCode(data[0].id);
      }
    } catch (error) {
      console.error('Error fetching churches:', error);
    }
  }

  async function generateQRCode(churchId) {
    setLoading(true);
    try {
      const response = await fetch(`/api/qrcode?churchId=${churchId}&format=dataURL`);
      const data = await response.json();

      if (data.success) {
        setQrCode(data.qrCode);
        setCheckInUrl(data.checkInUrl);
        setChurchName(data.churchName);
      } else {
        alert('Failed to generate QR code');
      }
    } catch (error) {
      console.error('Error:', error);
      alert('Error generating QR code');
    } finally {
      setLoading(false);
    }
  }

  function handleChurchChange(e) {
    const churchId = e.target.value;
    setSelectedChurch(churchId);
    generateQRCode(churchId);
  }

  function downloadQRCode() {
    // Create download link
    const link = document.createElement('a');
    link.href = qrCode;
    link.download = `${churchName.replace(/\s+/g, '_')}_QRCode.png`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  }

  function printQRCode() {
    const printWindow = window.open('', '', 'width=600,height=800');
    printWindow.document.write(`
      <html>
        <head>
          <title>Print QR Code - ${churchName}</title>
          <style>
            body {
              font-family: Arial, sans-serif;
              text-align: center;
              padding: 40px;
            }
            h1 {
              font-size: 32px;
              margin-bottom: 10px;
            }
            p {
              font-size: 18px;
              color: #666;
              margin-bottom: 30px;
            }
            img {
              max-width: 400px;
              border: 2px solid #ddd;
              padding: 20px;
              border-radius: 10px;
            }
            .instructions {
              margin-top: 30px;
              font-size: 16px;
              text-align: left;
              max-width: 500px;
              margin-left: auto;
              margin-right: auto;
            }
          </style>
        </head>
        <body>
          <h1>🙏 ${churchName}</h1>
          <p>Scan to Check In</p>
          <img src="${qrCode}" alt="QR Code" />
          <div class="instructions">
            <h3>How to Check In:</h3>
            <ol>
              <li>Open your phone camera</li>
              <li>Point at this QR code</li>
              <li>Tap the notification that appears</li>
              <li>Fill in your details</li>
              <li>You're checked in! ✅</li>
            </ol>
          </div>
        </body>
      </html>
    `);
    printWindow.document.close();
    printWindow.print();
  }

  return (
    <div className="min-h-screen bg-gray-100 py-8">
      <div className="max-w-4xl mx-auto px-4">
        {/* Header */}
        <div className="bg-white rounded-lg shadow p-6 mb-6">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">
            📱 QR Code Generator
          </h1>
          <p className="text-gray-600">
            Generate QR codes for church check-in
          </p>
        </div>

        {/* Church Selector */}
        <div className="bg-white rounded-lg shadow p-6 mb-6">
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Select Church
          </label>
          <select
            value={selectedChurch}
            onChange={handleChurchChange}
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
          >
            {churches.map((church) => (
              <option key={church.id} value={church.id}>
                {church.name}
              </option>
            ))}
          </select>
        </div>

        {/* QR Code Display */}
        {loading ? (
          <div className="bg-white rounded-lg shadow p-12 text-center">
            <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-blue-500 mx-auto"></div>
            <p className="mt-4 text-gray-600">Generating QR code...</p>
          </div>
        ) : qrCode ? (
          <div className="bg-white rounded-lg shadow p-8">
            {/* QR Code Preview */}
            <div className="text-center mb-8">
              <h2 className="text-2xl font-bold text-gray-900 mb-4">
                {churchName}
              </h2>
              <div className="inline-block bg-white p-6 rounded-lg shadow-lg">
                <img 
                  src={qrCode} 
                  alt="QR Code" 
                  className="w-80 h-80 mx-auto"
                />
              </div>
              <p className="mt-4 text-gray-600">
                Scan this code to check in
              </p>
            </div>

            {/* Check-in URL */}
            <div className="mb-6 p-4 bg-gray-50 rounded-lg">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Check-in URL:
              </label>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={checkInUrl}
                  readOnly
                  className="flex-1 px-4 py-2 border border-gray-300 rounded-lg bg-white"
                />
                <button
                  onClick={() => {
                    navigator.clipboard.writeText(checkInUrl);
                    alert('URL copied to clipboard!');
                  }}
                  className="px-4 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700"
                >
                  📋 Copy
                </button>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <button
                onClick={downloadQRCode}
                className="px-6 py-3 bg-blue-500 text-white font-semibold rounded-lg hover:bg-blue-600 shadow transition"
              >
                💾 Download PNG
              </button>
              <button
                onClick={printQRCode}
                className="px-6 py-3 bg-green-500 text-white font-semibold rounded-lg hover:bg-green-600 shadow transition"
              >
                🖨️ Print QR Code
              </button>
              <button
                onClick={() => window.open(checkInUrl, '_blank')}
                className="px-6 py-3 bg-purple-500 text-white font-semibold rounded-lg hover:bg-purple-600 shadow transition"
              >
                👁️ Preview Check-in
              </button>
            </div>

            {/* Instructions */}
            <div className="mt-8 p-6 bg-blue-50 rounded-lg border border-blue-200">
              <h3 className="text-lg font-semibold text-blue-900 mb-3">
                📋 How to Use:
              </h3>
              <ol className="space-y-2 text-blue-800">
                <li><strong>1. Print:</strong> Click "Print QR Code" and print on A4 paper</li>
                <li><strong>2. Display:</strong> Place at church entrance or on screen</li>
                <li><strong>3. Members scan:</strong> They'll be redirected to check-in page</li>
                <li><strong>4. Track:</strong> View attendance in admin dashboard</li>
              </ol>
            </div>
          </div>
        ) : (
          <div className="bg-white rounded-lg shadow p-12 text-center text-gray-500">
            Select a church to generate QR code
          </div>
        )}
      </div>
    </div>
  );
}