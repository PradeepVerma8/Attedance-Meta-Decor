import React, { useState, useEffect } from 'react';
import { Download, Filter, Calendar, Users } from 'lucide-react';
import { getUsers, getAttendanceByDateRange } from '../../utils/storage';
import { User, AttendanceRecord, AttendanceStats } from '../../types';
import { format, startOfMonth, endOfMonth, subMonths } from 'date-fns';
import { AttendanceCalendar } from '../shared/AttendanceCalendar';

export const Reports: React.FC = () => {
  const [employees, setEmployees] = useState<User[]>([]);
  const [selectedEmployee, setSelectedEmployee] = useState<string>('');
  const [selectedMonth, setSelectedMonth] = useState(new Date());
  const [attendanceRecords, setAttendanceRecords] = useState<AttendanceRecord[]>([]);
  const [employeeStats, setEmployeeStats] = useState<Record<string, AttendanceStats>>({});

  useEffect(() => {
    loadData();
  }, [selectedMonth, selectedEmployee]);

  const loadData = () => {
    const users = getUsers();
    const employeeUsers = users.filter(user => user.role === 'employee');
    setEmployees(employeeUsers);

    const monthStart = format(startOfMonth(selectedMonth), 'yyyy-MM-dd');
    const monthEnd = format(endOfMonth(selectedMonth), 'yyyy-MM-dd');
    
    let records = getAttendanceByDateRange(monthStart, monthEnd);
    
    if (selectedEmployee) {
      records = records.filter(record => record.userId === selectedEmployee);
    }
    
    setAttendanceRecords(records);

    // Calculate stats for each employee
    const stats: Record<string, AttendanceStats> = {};
    employeeUsers.forEach(employee => {
      const employeeRecords = records.filter(record => record.userId === employee.id);
      const totalDays = employeeRecords.length;
      const presentDays = employeeRecords.filter(r => r.status === 'present').length;
      const absentDays = employeeRecords.filter(r => r.status === 'absent').length;
      const leaveDays = employeeRecords.filter(r => r.status === 'leave').length;
      const attendancePercentage = totalDays > 0 ? (presentDays / totalDays) * 100 : 0;

      stats[employee.id] = {
        totalDays,
        presentDays,
        absentDays,
        leaveDays,
        attendancePercentage
      };
    });

    setEmployeeStats(stats);
  };

  const exportToCSV = () => {
    const csvData = attendanceRecords.map(record => {
      const employee = employees.find(emp => emp.id === record.userId);
      return {
        Employee: employee?.name || '',
        Email: employee?.email || '',
        Date: record.date,
        Status: record.status,
        'Marked By': record.markedBy,
        'Marked At': format(new Date(record.markedAt), 'yyyy-MM-dd HH:mm:ss')
      };
    });

    const headers = Object.keys(csvData[0] || {});
    const csvContent = [
      headers.join(','),
      ...csvData.map(row => headers.map(header => `"${row[header as keyof typeof row]}"`).join(','))
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `attendance-report-${format(selectedMonth, 'yyyy-MM')}.csv`;
    document.body.appendChild(a);
    a.click();
    window.URL.revokeObjectURL(url);
    document.body.removeChild(a);
  };

  const getSelectedUser = () => {
    return employees.find(emp => emp.id === selectedEmployee);
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Attendance Reports</h1>
          <p className="text-gray-600 mt-1">View and export attendance reports</p>
        </div>
        <button
          onClick={exportToCSV}
          className="inline-flex items-center px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
        >
          <Download className="w-4 h-4 mr-2" />
          Export CSV
        </button>
      </div>

      {/* Filters */}
      <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
        <div className="flex items-center space-x-4">
          <div className="flex items-center space-x-2">
            <Filter className="w-5 h-5 text-gray-600" />
            <span className="text-sm font-medium text-gray-700">Filters:</span>
          </div>
          
          <div>
            <select
              value={selectedEmployee}
              onChange={(e) => setSelectedEmployee(e.target.value)}
              className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            >
              <option value="">All Employees</option>
              {employees.map(employee => (
                <option key={employee.id} value={employee.id}>
                  {employee.name}
                </option>
              ))}
            </select>
          </div>
          
          <div>
            <input
              type="month"
              value={format(selectedMonth, 'yyyy-MM')}
              onChange={(e) => setSelectedMonth(new Date(e.target.value))}
              className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            />
          </div>
        </div>
      </div>

      {/* Calendar View */}
      <AttendanceCalendar
        attendanceRecords={attendanceRecords}
        selectedMonth={selectedMonth}
        user={getSelectedUser()}
      />

      {/* Summary Statistics */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">
            {selectedEmployee ? `${getSelectedUser()?.name} Statistics` : 'Overall Statistics'}
          </h3>
          
          {selectedEmployee ? (
            <div className="space-y-4">
              {employeeStats[selectedEmployee] && (
                <>
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-gray-600">Total Days:</span>
                    <span className="font-medium">{employeeStats[selectedEmployee].totalDays}</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-gray-600">Present Days:</span>
                    <span className="font-medium text-green-600">{employeeStats[selectedEmployee].presentDays}</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-gray-600">Absent Days:</span>
                    <span className="font-medium text-red-600">{employeeStats[selectedEmployee].absentDays}</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-gray-600">Leave Days:</span>
                    <span className="font-medium text-amber-600">{employeeStats[selectedEmployee].leaveDays}</span>
                  </div>
                  <div className="flex justify-between items-center border-t pt-2">
                    <span className="text-sm font-medium text-gray-700">Attendance Rate:</span>
                    <span className="font-bold text-blue-600">
                      {Math.round(employeeStats[selectedEmployee].attendancePercentage)}%
                    </span>
                  </div>
                </>
              )}
            </div>
          ) : (
            <div className="space-y-4">
              <div className="flex justify-between items-center">
                <span className="text-sm text-gray-600">Total Records:</span>
                <span className="font-medium">{attendanceRecords.length}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm text-gray-600">Present Records:</span>
                <span className="font-medium text-green-600">
                  {attendanceRecords.filter(r => r.status === 'present').length}
                </span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm text-gray-600">Absent Records:</span>
                <span className="font-medium text-red-600">
                  {attendanceRecords.filter(r => r.status === 'absent').length}
                </span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm text-gray-600">Leave Records:</span>
                <span className="font-medium text-amber-600">
                  {attendanceRecords.filter(r => r.status === 'leave').length}
                </span>
              </div>
            </div>
          )}
        </div>

        {/* Employee Performance Table */}
        <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Employee Performance</h3>
          
          <div className="space-y-3 max-h-64 overflow-y-auto">
            {employees.map(employee => {
              const stats = employeeStats[employee.id];
              if (!stats || stats.totalDays === 0) return null;

              return (
                <div key={employee.id} className="p-3 bg-gray-50 rounded-lg">
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center space-x-2">
                      <div className="w-6 h-6 bg-blue-100 rounded-full flex items-center justify-center">
                        <span className="text-xs text-blue-600 font-medium">
                          {employee.name.charAt(0)}
                        </span>
                      </div>
                      <span className="text-sm font-medium text-gray-900">{employee.name}</span>
                    </div>
                    <span className={`text-sm font-medium ${
                      stats.attendancePercentage >= 80 ? 'text-green-600' :
                      stats.attendancePercentage >= 60 ? 'text-amber-600' : 'text-red-600'
                    }`}>
                      {Math.round(stats.attendancePercentage)}%
                    </span>
                  </div>
                  
                  <div className="flex justify-between text-xs text-gray-600">
                    <span>P: {stats.presentDays}</span>
                    <span>A: {stats.absentDays}</span>
                    <span>L: {stats.leaveDays}</span>
                    <span>Total: {stats.totalDays}</span>
                  </div>
                </div>
              );
            })}
            
            {employees.filter(emp => employeeStats[emp.id]?.totalDays > 0).length === 0 && (
              <p className="text-center text-gray-500 py-4">No attendance data found</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};