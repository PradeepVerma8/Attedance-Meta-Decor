import React, { useState, useEffect } from 'react';
import { Calendar, TrendingUp, Clock, Award } from 'lucide-react';
import { getAttendanceByUserId } from '../../utils/storage';
import { AttendanceRecord, AttendanceStats } from '../../types';
import { useAuth } from '../../contexts/AuthContext';
import { AttendanceCalendar } from '../shared/AttendanceCalendar';
import { format, startOfMonth, endOfMonth, subMonths } from 'date-fns';

export const EmployeeDashboard: React.FC = () => {
  const { user } = useAuth();
  const [selectedMonth, setSelectedMonth] = useState(new Date());
  const [attendanceRecords, setAttendanceRecords] = useState<AttendanceRecord[]>([]);
  const [monthlyStats, setMonthlyStats] = useState<AttendanceStats | null>(null);

  useEffect(() => {
    if (user) {
      loadAttendanceData();
    }
  }, [user, selectedMonth]);

  const loadAttendanceData = () => {
    if (!user) return;

    const allRecords = getAttendanceByUserId(user.id);
    
    // Filter records for selected month
    const monthStart = format(startOfMonth(selectedMonth), 'yyyy-MM-dd');
    const monthEnd = format(endOfMonth(selectedMonth), 'yyyy-MM-dd');
    const monthlyRecords = allRecords.filter(
      record => record.date >= monthStart && record.date <= monthEnd
    );

    setAttendanceRecords(monthlyRecords);

    // Calculate monthly stats
    const totalDays = monthlyRecords.length;
    const presentDays = monthlyRecords.filter(r => r.status === 'present').length;
    const absentDays = monthlyRecords.filter(r => r.status === 'absent').length;
    const leaveDays = monthlyRecords.filter(r => r.status === 'leave').length;
    const attendancePercentage = totalDays > 0 ? (presentDays / totalDays) * 100 : 0;

    setMonthlyStats({
      totalDays,
      presentDays,
      absentDays,
      leaveDays,
      attendancePercentage
    });
  };

  const getRecentAttendance = () => {
    return getAttendanceByUserId(user?.id || '')
      .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
      .slice(0, 7);
  };

  const getAttendanceStreak = () => {
    if (!user) return 0;
    
    const records = getAttendanceByUserId(user.id)
      .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
    
    let streak = 0;
    for (const record of records) {
      if (record.status === 'present') {
        streak++;
      } else {
        break;
      }
    }
    return streak;
  };

  const dashboardCards = [
    {
      title: 'Days Present',
      value: monthlyStats?.presentDays || 0,
      icon: Calendar,
      color: 'bg-green-500',
      textColor: 'text-green-600'
    },
    {
      title: 'Attendance Rate',
      value: `${Math.round(monthlyStats?.attendancePercentage || 0)}%`,
      icon: TrendingUp,
      color: 'bg-blue-500',
      textColor: 'text-blue-600'
    },
    {
      title: 'Days on Leave',
      value: monthlyStats?.leaveDays || 0,
      icon: Clock,
      color: 'bg-amber-500',
      textColor: 'text-amber-600'
    },
    {
      title: 'Current Streak',
      value: `${getAttendanceStreak()} days`,
      icon: Award,
      color: 'bg-purple-500',
      textColor: 'text-purple-600'
    }
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Welcome, {user?.name}!</h1>
        <p className="text-gray-600 mt-1">Here's your attendance overview</p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {dashboardCards.map((card, index) => (
          <div key={index} className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600 mb-1">{card.title}</p>
                <p className={`text-3xl font-bold ${card.textColor}`}>
                  {typeof card.value === 'string' && card.value.includes('days') ? (
                    <>
                      <span className="text-2xl">{card.value.split(' ')[0]}</span>
                      <span className="text-sm ml-1">days</span>
                    </>
                  ) : (
                    card.value
                  )}
                </p>
              </div>
              <div className={`p-3 rounded-lg ${card.color}`}>
                <card.icon className="w-6 h-6 text-white" />
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Month Selection */}
      <div className="bg-white p-4 rounded-lg shadow-sm border border-gray-200">
        <div className="flex items-center space-x-4">
          <label htmlFor="month" className="text-sm font-medium text-gray-700">
            Select Month:
          </label>
          <input
            id="month"
            type="month"
            value={format(selectedMonth, 'yyyy-MM')}
            onChange={(e) => setSelectedMonth(new Date(e.target.value))}
            className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
          />
        </div>
      </div>

      {/* Calendar View */}
      <AttendanceCalendar
        attendanceRecords={attendanceRecords}
        selectedMonth={selectedMonth}
        user={user || undefined}
      />

      {/* Recent Activity */}
      <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Recent Attendance</h3>
        
        <div className="space-y-3">
          {getRecentAttendance().map((record, index) => {
            const statusColor = record.status === 'present' ? 'text-green-600 bg-green-100' :
                              record.status === 'absent' ? 'text-red-600 bg-red-100' :
                              'text-amber-600 bg-amber-100';
            
            return (
              <div key={index} className="flex items-center justify-between py-3 px-4 bg-gray-50 rounded-lg">
                <div className="flex items-center space-x-3">
                  <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center">
                    <Calendar className="w-5 h-5 text-blue-600" />
                  </div>
                  <div>
                    <p className="text-sm font-medium text-gray-900">
                      {format(new Date(record.date), 'EEEE, MMM dd, yyyy')}
                    </p>
                    <p className="text-xs text-gray-600">
                      Marked at {format(new Date(record.markedAt), 'HH:mm')}
                    </p>
                  </div>
                </div>
                <span className={`px-3 py-1 rounded-full text-xs font-medium capitalize ${statusColor}`}>
                  {record.status}
                </span>
              </div>
            );
          })}
          
          {getRecentAttendance().length === 0 && (
            <div className="text-center py-8">
              <Calendar className="mx-auto h-12 w-12 text-gray-400" />
              <h3 className="mt-2 text-sm font-medium text-gray-900">No attendance records</h3>
              <p className="mt-1 text-sm text-gray-500">Your attendance records will appear here once marked.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};