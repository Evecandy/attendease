// lib/supabase.js
// This connects your app to Supabase database

import { createClient } from '@supabase/supabase-js';

// Get credentials from environment variables
const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

// Create and export the client
export const supabase = createClient(supabaseUrl, supabaseAnonKey);

// Helper function to get church by ID
export async function getChurch(churchId) {
  const { data, error } = await supabase
    .from('churches')
    .select('*')
    .eq('id', churchId)
    .single();
  
  if (error) {
    console.error('Error fetching church:', error);
    return null;
  }
  
  return data;
}

// Helper function to find member by phone
export async function getMemberByPhone(phoneNumber) {
  const { data, error } = await supabase
    .from('members')
    .select('*')
    .eq('phone_number', phoneNumber)
    .single();
  
  if (error) {
    // Member not found - this is OK for first-time visitors
    return null;
  }
  
  return data;
}

// Helper function to record attendance
export async function recordAttendance(memberId, churchId, serviceId, method = 'qr') {
  const { data, error } = await supabase
    .from('attendance')
    .insert([
      {
        member_id: memberId,
        church_id: churchId,
        service_id: serviceId,
        check_in_method: method,
        check_in_time: new Date().toISOString()
      }
    ])
    .select()
    .single();
  
  if (error) {
    console.error('Error recording attendance:', error);
    return null;
  }
  
  return data;
}

// Helper function to get today's attendance count
export async function getTodaysAttendanceCount(churchId) {
  const today = new Date().toISOString().split('T')[0]; // Get YYYY-MM-DD
  
  const { data, error, count } = await supabase
    .from('attendance')
    .select('*', { count: 'exact', head: true })
    .eq('church_id', churchId)
    .gte('check_in_time', `${today}T00:00:00`)
    .lte('check_in_time', `${today}T23:59:59`);
  
  if (error) {
    console.error('Error getting count:', error);
    return 0;
  }
  
  return count || 0;
}

// Helper function to create new member
export async function createMember(phoneNumber, name, churchId, address = '', area = '') {
  const { data, error } = await supabase
    .from('members')
    .insert([
      {
        phone_number: phoneNumber,
        name: name,
        church_id: churchId,
        address: address,
        area: area
      }
    ])
    .select()
    .single();
  
  if (error) {
    console.error('Error creating member:', error);
    return null;
  }
  
  return data;
}