import React, { useState, useEffect } from 'react';
import { Users, Calendar, TrendingUp, FileText, ChevronRight } from 'lucide-react';
import { getUsers, getAttendanceRecords } from '../../utils/storage';
import { User, AttendanceRecord, AttendanceStats } from '../../types';
import { format, startOfMonth, endOfMonth } from 'date-fns';

interface AdminDashboardProps {
  onNavigate: (view: string) => void;
}

export const AdminDashboard: React.FC<AdminDashboardProps> = ({ onNavigate }) => {
  const [employees, setEmployees] = useState<User[]>([]);
  const [attendanceRecords, setAttendanceRecords] = useState<AttendanceRecord[]>([]);
  const [monthlyStats, setMonthlyStats] = useState<AttendanceStats | null>(null);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = () => {
    const users = getUsers();
    const employeeUsers = users.filter(user => user.role === 'employee');
    setEmployees(employeeUsers);

    const records = getAttendanceRecords();
    setAttendanceRecords(records);

    // Calculate monthly stats
    const currentMonth = new Date();
    const monthStart = format(startOfMonth(currentMonth), 'yyyy-MM-dd');
    const monthEnd = format(endOfMonth(currentMonth), 'yyyy-MM-dd');
    
    const monthlyRecords = records.filter(
      record => record.date >= monthStart && record.date <= monthEnd
    );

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
    return attendanceRecords
      .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
      .slice(0, 5);
  };

  const dashboardCards = [
    {
      title: 'Total Employees',
      value: employees.length,
      icon: Users,
      color: 'bg-blue-500',
      onClick: () => onNavigate('employees')
    },
    {
      title: 'Present Today',
      value: monthlyStats?.presentDays || 0,
      icon: Calendar,
      color: 'bg-green-500',
      onClick: () => onNavigate('attendance')
    },
    {
      title: 'Attendance Rate',
      value: `${Math.round(monthlyStats?.attendancePercentage || 0)}%`,
      icon: TrendingUp,
      color: 'bg-purple-500',
      onClick: () => onNavigate('reports')
    },
    {
      title: 'Monthly Records',
      value: monthlyStats?.totalDays || 0,
      icon: FileText,
      color: 'bg-amber-500',
      onClick: () => onNavigate('reports')
    }
  ];

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Admin Dashboard</h1>
          <p className="text-gray-600 mt-1">Manage employee attendance and view reports</p>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {dashboardCards.map((card, index) => (
          <div
            key={index}
            onClick={card.onClick}
            className="bg-white p-6 rounded-xl shadow-sm border border-gray-200 hover:shadow-md transition-shadow cursor-pointer group"
          >
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600 mb-1">{card.title}</p>
                <p className="text-3xl font-bold text-gray-900">{card.value}</p>
              </div>
              <div className={`p-3 rounded-lg ${card.color}`}>
                <card.icon className="w-6 h-6 text-white" />
              </div>
            </div>
            <div className="mt-4 flex items-center text-sm text-gray-600 group-hover:text-blue-600 transition-colors">
              <span>View details</span>
              <ChevronRight className="w-4 h-4 ml-1" />
            </div>
          </div>
        ))}
      </div>

      {/* Quick Actions */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Quick Actions</h3>
          <div className="space-y-3">
            <button
              onClick={() => onNavigate('attendance')}
              className="w-full text-left p-3 rounded-lg border border-gray-200 hover:bg-gray-50 transition-colors"
            >
              <div className="flex items-center justify-between">
                <div>
                  <p className="font-medium text-gray-900">Mark Attendance</p>
                  <p className="text-sm text-gray-600">Mark today's attendance for employees</p>
                </div>
                <ChevronRight className="w-5 h-5 text-gray-400" />
              </div>
            </button>
            <button
              onClick={() => onNavigate('employees')}
              className="w-full text-left p-3 rounded-lg border border-gray-200 hover:bg-gray-50 transition-colors"
            >
              <div className="flex items-center justify-between">
                <div>
                  <p className="font-medium text-gray-900">Manage Employees</p>
                  <p className="text-sm text-gray-600">Add, edit, or remove employees</p>
                </div>
                <ChevronRight className="w-5 h-5 text-gray-400" />
              </div>
            </button>
            <button
              onClick={() => onNavigate('reports')}
              className="w-full text-left p-3 rounded-lg border border-gray-200 hover:bg-gray-50 transition-colors"
            >
              <div className="flex items-center justify-between">
                <div>
                  <p className="font-medium text-gray-900">View Reports</p>
                  <p className="text-sm text-gray-600">Generate attendance reports</p>
                </div>
                <ChevronRight className="w-5 h-5 text-gray-400" />
              </div>
            </button>
          </div>
        </div>

        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Recent Activity</h3>
          <div className="space-y-3">
            {getRecentAttendance().map((record, index) => {
              const employee = employees.find(emp => emp.id === record.userId);
              const statusColor = record.status === 'present' ? 'text-green-600 bg-green-100' :
                                record.status === 'absent' ? 'text-red-600 bg-red-100' :
                                'text-amber-600 bg-amber-100';
              
              return (
                <div key={index} className="flex items-center justify-between py-2">
                  <div className="flex items-center space-x-3">
                    <div className="w-8 h-8 bg-gray-100 rounded-full flex items-center justify-center">
                      <Users className="w-4 h-4 text-gray-600" />
                    </div>
                    <div>
                      <p className="text-sm font-medium text-gray-900">{employee?.name}</p>
                      <p className="text-xs text-gray-600">{format(new Date(record.date), 'MMM dd, yyyy')}</p>
                    </div>
                  </div>
                  <span className={`px-2 py-1 rounded-full text-xs font-medium capitalize ${statusColor}`}>
                    {record.status}
                  </span>
                </div>
              );
            })}
            {getRecentAttendance().length === 0 && (
              <p className="text-sm text-gray-500 text-center py-4">No recent activity</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};