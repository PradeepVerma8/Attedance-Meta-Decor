import React, { useState, useEffect } from 'react';
import { Calendar, Check, X, Clock } from 'lucide-react';
import { getUsers, addAttendanceRecord, getAttendanceByDate } from '../../utils/storage';
import { User, AttendanceRecord } from '../../types';
import { format } from 'date-fns';

export const AttendanceMarking: React.FC = () => {
  const [employees, setEmployees] = useState<User[]>([]);
  const [selectedDate, setSelectedDate] = useState(format(new Date(), 'yyyy-MM-dd'));
  const [attendanceData, setAttendanceData] = useState<Record<string, string>>({});
  const [existingAttendance, setExistingAttendance] = useState<AttendanceRecord[]>([]);

  useEffect(() => {
    loadData();
  }, [selectedDate]);

  const loadData = () => {
    const users = getUsers();
    const employeeUsers = users.filter(user => user.role === 'employee');
    setEmployees(employeeUsers);

    // Load existing attendance for selected date
    const existing = getAttendanceByDate(selectedDate);
    setExistingAttendance(existing);

    // Initialize attendance data with existing records
    const initialData: Record<string, string> = {};
    employeeUsers.forEach(employee => {
      const existingRecord = existing.find(record => record.userId === employee.id);
      initialData[employee.id] = existingRecord?.status || '';
    });
    setAttendanceData(initialData);
  };

  const handleAttendanceChange = (employeeId: string, status: string) => {
    setAttendanceData(prev => ({
      ...prev,
      [employeeId]: status
    }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    Object.entries(attendanceData).forEach(([employeeId, status]) => {
      if (status) {
        addAttendanceRecord({
          userId: employeeId,
          date: selectedDate,
          status: status as 'present' | 'absent' | 'leave',
          markedBy: 'admin'
        });
      }
    });

    alert('Attendance marked successfully!');
    loadData();
  };

  const getStatusButtonClass = (employeeId: string, status: string) => {
    const isSelected = attendanceData[employeeId] === status;
    const baseClass = "px-3 py-2 rounded-lg text-sm font-medium transition-colors";
    
    if (status === 'present') {
      return `${baseClass} ${isSelected ? 'bg-green-600 text-white' : 'bg-green-100 text-green-700 hover:bg-green-200'}`;
    } else if (status === 'absent') {
      return `${baseClass} ${isSelected ? 'bg-red-600 text-white' : 'bg-red-100 text-red-700 hover:bg-red-200'}`;
    } else {
      return `${baseClass} ${isSelected ? 'bg-amber-600 text-white' : 'bg-amber-100 text-amber-700 hover:bg-amber-200'}`;
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'present':
        return <Check className="w-4 h-4" />;
      case 'absent':
        return <X className="w-4 h-4" />;
      case 'leave':
        return <Clock className="w-4 h-4" />;
      default:
        return null;
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Mark Attendance</h1>
          <p className="text-gray-600 mt-1">Record daily attendance for all employees</p>
        </div>
      </div>

      {/* Date Selection */}
      <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
        <div className="flex items-center space-x-4">
          <div className="flex items-center space-x-2">
            <Calendar className="w-5 h-5 text-gray-600" />
            <label htmlFor="date" className="text-sm font-medium text-gray-700">
              Select Date:
            </label>
          </div>
          <input
            id="date"
            type="date"
            value={selectedDate}
            onChange={(e) => setSelectedDate(e.target.value)}
            max={format(new Date(), 'yyyy-MM-dd')}
            className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
          />
        </div>
      </div>

      {/* Attendance Form */}
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
          <div className="px-6 py-4 bg-gray-50 border-b border-gray-200">
            <h3 className="text-lg font-semibold text-gray-900">Employee Attendance</h3>
          </div>
          
          <div className="divide-y divide-gray-200">
            {employees.map((employee) => (
              <div key={employee.id} className="p-6">
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-3">
                    <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center">
                      <span className="text-blue-600 font-semibold">
                        {employee.name.charAt(0).toUpperCase()}
                      </span>
                    </div>
                    <div>
                      <h4 className="text-sm font-medium text-gray-900">{employee.name}</h4>
                      <p className="text-sm text-gray-500">{employee.email}</p>
                    </div>
                  </div>
                  
                  <div className="flex space-x-2">
                    <button
                      type="button"
                      onClick={() => handleAttendanceChange(employee.id, 'present')}
                      className={getStatusButtonClass(employee.id, 'present')}
                    >
                      {getStatusIcon('present')}
                      <span className="ml-2">Present</span>
                    </button>
                    
                    <button
                      type="button"
                      onClick={() => handleAttendanceChange(employee.id, 'absent')}
                      className={getStatusButtonClass(employee.id, 'absent')}
                    >
                      {getStatusIcon('absent')}
                      <span className="ml-2">Absent</span>
                    </button>
                    
                    <button
                      type="button"
                      onClick={() => handleAttendanceChange(employee.id, 'leave')}
                      className={getStatusButtonClass(employee.id, 'leave')}
                    >
                      {getStatusIcon('leave')}
                      <span className="ml-2">Leave</span>
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
          
          {employees.length === 0 && (
            <div className="text-center py-8">
              <p className="text-gray-500">No employees found. Please add employees first.</p>
            </div>
          )}
        </div>

        {employees.length > 0 && (
          <div className="flex justify-end">
            <button
              type="submit"
              className="px-6 py-3 bg-blue-600 text-white font-medium rounded-lg hover:bg-blue-700 transition-colors"
            >
              Save Attendance
            </button>
          </div>
        )}
      </form>
    </div>
  );
};