// app/api/qrcode/route.js
// API to generate QR codes for churches

import { NextResponse } from 'next/server';
import QRCode from 'qrcode';
import { getChurch } from '@/lib/supabase';

export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const churchId = searchParams.get('churchId');
    const format = searchParams.get('format') || 'dataURL'; // dataURL or svg

    if (!churchId) {
      return NextResponse.json(
        { success: false, error: 'Church ID is required' },
        { status: 400 }
      );
    }

    // Get church details
    const church = await getChurch(churchId);
    if (!church) {
      return NextResponse.json(
        { success: false, error: 'Church not found' },
        { status: 404 }
      );
    }

    // Generate check-in URL
    const checkInUrl = `${process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'}/checkin?church=${churchId}`;

    // Generate QR code
    let qrCode;
    if (format === 'svg') {
      qrCode = await QRCode.toString(checkInUrl, {
        type: 'svg',
        width: 300,
        margin: 2,
        color: {
          dark: '#000000',
          light: '#FFFFFF'
        }
      });
    } else {
      // Default to data URL (image)
      qrCode = await QRCode.toDataURL(checkInUrl, {
        width: 300,
        margin: 2,
        color: {
          dark: '#000000',
          light: '#FFFFFF'
        }
      });
    }

    return NextResponse.json({
      success: true,
      qrCode: qrCode,
      checkInUrl: checkInUrl,
      churchName: church.name,
      format: format
    });

  } catch (error) {
    console.error('QR Code generation error:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to generate QR code' },
      { status: 500 }
    );
  }
}