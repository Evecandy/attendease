// app/api/checkin/route.js
// Backend API that handles check-in logic

import { NextResponse } from 'next/server';
import { 
  getMemberByPhone, 
  createMember, 
  recordAttendance,
  getChurch 
} from '@/lib/supabase';
import { sendCheckInSMS, sendWelcomeSMS } from '@/lib/sms';

export async function POST(request) {
  try {
    // Get data from request
    const { phoneNumber, name, churchId, method } = await request.json();

    // Validate input
    if (!phoneNumber || !name || !churchId) {
      return NextResponse.json(
        { success: false, error: 'Missing required fields' },
        { status: 400 }
      );
    }

    // Clean phone number (remove spaces, add + if missing)
    let cleanPhone = phoneNumber.trim().replace(/\s/g, '');
    if (!cleanPhone.startsWith('+')) {
      cleanPhone = '+' + cleanPhone;
    }

    // Step 1: Check if member exists
    let member = await getMemberByPhone(cleanPhone);
    let isNewMember = false;

    // Step 2: If member doesn't exist, create them
    if (!member) {
      member = await createMember(cleanPhone, name, churchId);
      isNewMember = true;

      if (!member) {
        return NextResponse.json(
          { success: false, error: 'Failed to create member record' },
          { status: 500 }
        );
      }
    }

    // Step 3: Check if already checked in today
    const today = new Date().toISOString().split('T')[0];
    const { supabase } = await import('@/lib/supabase');
    
    const { data: existingAttendance } = await supabase
      .from('attendance')
      .select('*')
      .eq('member_id', member.id)
      .gte('check_in_time', `${today}T00:00:00`)
      .lte('check_in_time', `${today}T23:59:59`)
      .single();

    if (existingAttendance) {
      return NextResponse.json({
        success: true,
        message: `Welcome back, ${member.name}! You're already checked in today. 😊`,
        alreadyCheckedIn: true
      });
    }

    // Step 4: Get default service for church (first active service)
    const { data: services } = await supabase
      .from('services')
      .select('*')
      .eq('church_id', churchId)
      .eq('is_active', true)
      .limit(1)
      .single();

    const serviceId = services?.id || null;

    // Step 5: Record attendance
    const attendance = await recordAttendance(
      member.id, 
      churchId, 
      serviceId, 
      method || 'qr'
    );

    if (!attendance) {
      return NextResponse.json(
        { success: false, error: 'Failed to record attendance' },
        { status: 500 }
      );
    }

    // Step 6: Get church details for SMS
    const church = await getChurch(churchId);
    const churchName = church?.name || 'Church';

    // Step 7: Send SMS confirmation
    if (isNewMember) {
      // Send welcome SMS to new members
      await sendWelcomeSMS(cleanPhone, member.name, churchName);
    } else {
      // Send regular check-in SMS
      await sendCheckInSMS(cleanPhone, member.name, churchName);
    }

    // Step 8: Return success response
    return NextResponse.json({
      success: true,
      message: isNewMember 
        ? `✅ Welcome, ${member.name}! Check-in successful. You'll receive an SMS confirmation.`
        : `✅ Welcome back, ${member.name}! Check-in successful.`,
      isNewMember: isNewMember,
      attendance: {
        time: attendance.check_in_time,
        method: attendance.check_in_method
      }
    });

  } catch (error) {
    console.error('Check-in API error:', error);
    return NextResponse.json(
      { success: false, error: 'Server error. Please try again.' },
      { status: 500 }
    );
  }
}

// Handle GET requests (for testing)
export async function GET() {
  return NextResponse.json({
    message: 'AttendEase Check-in API',
    status: 'Running',
    endpoints: {
      checkin: 'POST /api/checkin'
    }
  });
}