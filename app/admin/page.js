// app/admin/page.js
// Admin dashboard for pastors/church admins

'use client';

import { useState, useEffect } from 'react';
import { supabase } from '@/lib/supabase';

export default function AdminDashboard() {
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({
    todayCount: 0,
    weekCount: 0,
    totalMembers: 0,
    activeMembers: 0
  });
  const [recentAttendance, setRecentAttendance] = useState([]);
  const [churchId, setChurchId] = useState('');

  // Fetch dashboard data
  useEffect(() => {
    fetchDashboardData();
  }, []);

  async function fetchDashboardData() {
    try {
      // For demo: get first church
      const { data: churches } = await supabase
        .from('churches')
        .select('*')
        .limit(1)
        .single();

      if (!churches) return;
      
      setChurchId(churches.id);
      const churchId = churches.id;

      // Get today's date range
      const today = new Date();
      const todayStart = new Date(today.setHours(0, 0, 0, 0)).toISOString();
      const todayEnd = new Date(today.setHours(23, 59, 59, 999)).toISOString();

      // Get week start (last Sunday)
      const weekStart = new Date(today);
      weekStart.setDate(today.getDate() - today.getDay());
      weekStart.setHours(0, 0, 0, 0);

      // Fetch today's attendance count
      const { count: todayCount } = await supabase
        .from('attendance')
        .select('*', { count: 'exact', head: true })
        .eq('church_id', churchId)
        .gte('check_in_time', todayStart)
        .lte('check_in_time', todayEnd);

      // Fetch this week's attendance count
      const { count: weekCount } = await supabase
        .from('attendance')
        .select('*', { count: 'exact', head: true })
        .eq('church_id', churchId)
        .gte('check_in_time', weekStart.toISOString());

      // Fetch total members
      const { count: totalMembers } = await supabase
        .from('members')
        .select('*', { count: 'exact', head: true })
        .eq('church_id', churchId);

      // Fetch active members (attended in last 30 days)
      const thirtyDaysAgo = new Date();
      thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

      const { data: activeMembers } = await supabase
        .from('attendance')
        .select('member_id')
        .eq('church_id', churchId)
        .gte('check_in_time', thirtyDaysAgo.toISOString());

      const uniqueActiveMembers = new Set(activeMembers?.map(a => a.member_id) || []);

      // Fetch recent attendance with member details
      const { data: recent } = await supabase
        .from('attendance')
        .select(`
          id,
          check_in_time,
          check_in_method,
          members (
            name,
            phone_number
          )
        `)
        .eq('church_id', churchId)
        .order('check_in_time', { ascending: false })
        .limit(10);

      setStats({
        todayCount: todayCount || 0,
        weekCount: weekCount || 0,
        totalMembers: totalMembers || 0,
        activeMembers: uniqueActiveMembers.size
      });

      setRecentAttendance(recent || []);
      setLoading(false);

    } catch (error) {
      console.error('Error fetching dashboard data:', error);
      setLoading(false);
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-100 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-blue-500 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading dashboard...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-100">
      {/* Header */}
      <div className="bg-white shadow">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <h1 className="text-3xl font-bold text-gray-900">
            📊 Church Dashboard
          </h1>
          <p className="text-gray-600 mt-1">
            Real-time attendance tracking and insights
          </p>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          {/* Today's Attendance */}
          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Today's Attendance</p>
                <p className="text-3xl font-bold text-blue-600 mt-2">
                  {stats.todayCount}
                </p>
              </div>
              <div className="text-4xl">👥</div>
            </div>
          </div>

          {/* This Week */}
          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">This Week</p>
                <p className="text-3xl font-bold text-green-600 mt-2">
                  {stats.weekCount}
                </p>
              </div>
              <div className="text-4xl">📅</div>
            </div>
          </div>

          {/* Total Members */}
          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Total Members</p>
                <p className="text-3xl font-bold text-purple-600 mt-2">
                  {stats.totalMembers}
                </p>
              </div>
              <div className="text-4xl">👨‍👩‍👧‍👦</div>
            </div>
          </div>

          {/* Active Members */}
          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Active (30 days)</p>
                <p className="text-3xl font-bold text-orange-600 mt-2">
                  {stats.activeMembers}
                </p>
              </div>
              <div className="text-4xl">✨</div>
            </div>
          </div>
        </div>

        {/* Recent Check-ins */}
        <div className="bg-white rounded-lg shadow">
          <div className="px-6 py-4 border-b border-gray-200">
            <h2 className="text-xl font-semibold text-gray-900">
              Recent Check-ins
            </h2>
          </div>
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                    Name
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                    Phone
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                    Time
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                    Method
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {recentAttendance.map((record) => (
                  <tr key={record.id}>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm font-medium text-gray-900">
                        {record.members?.name || 'Unknown'}
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm text-gray-500">
                        {record.members?.phone_number || '-'}
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm text-gray-500">
                        {new Date(record.check_in_time).toLocaleString()}
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${
                        record.check_in_method === 'qr' 
                          ? 'bg-blue-100 text-blue-800'
                          : record.check_in_method === 'sms'
                          ? 'bg-green-100 text-green-800'
                          : 'bg-gray-100 text-gray-800'
                      }`}>
                        {record.check_in_method?.toUpperCase() || 'UNKNOWN'}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Quick Actions */}
        <div className="mt-8 grid grid-cols-1 md:grid-cols-3 gap-6">
          <button className="bg-blue-500 hover:bg-blue-600 text-white font-semibold py-4 px-6 rounded-lg shadow transition">
            📧 Send Follow-ups
          </button>
          <button className="bg-green-500 hover:bg-green-600 text-white font-semibold py-4 px-6 rounded-lg shadow transition">
            📊 Download Report
          </button>
          <button className="bg-purple-500 hover:bg-purple-600 text-white font-semibold py-4 px-6 rounded-lg shadow transition">
            👥 View All Members
          </button>
        </div>
      </div>
    </div>
  );
}