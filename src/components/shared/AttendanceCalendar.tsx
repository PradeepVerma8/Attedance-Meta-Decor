import React from 'react';
import { AttendanceRecord, User } from '../../types';
import { format, startOfMonth, endOfMonth, eachDayOfInterval, isSameDay, isBefore } from 'date-fns';

interface AttendanceCalendarProps {
  attendanceRecords: AttendanceRecord[];
  selectedMonth: Date;
  user?: User;
}

export const AttendanceCalendar: React.FC<AttendanceCalendarProps> = ({
  attendanceRecords,
  selectedMonth,
  user
}) => {
  const monthStart = startOfMonth(selectedMonth);
  const monthEnd = endOfMonth(selectedMonth);
  const monthDays = eachDayOfInterval({ start: monthStart, end: monthEnd });

  const getAttendanceForDate = (date: Date): AttendanceRecord | undefined => {
    const dateStr = format(date, 'yyyy-MM-dd');
    return attendanceRecords.find(record => record.date === dateStr);
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'present':
        return 'bg-green-100 text-green-800 border-green-200';
      case 'absent':
        return 'bg-red-100 text-red-800 border-red-200';
      case 'leave':
        return 'bg-amber-100 text-amber-800 border-amber-200';
      default:
        return 'bg-gray-100 text-gray-600 border-gray-200';
    }
  };

  const getStatusText = (status: string) => {
    switch (status) {
      case 'present':
        return 'P';
      case 'absent':
        return 'A';
      case 'leave':
        return 'L';
      default:
        return '';
    }
  };

  return (
    <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
      <div className="mb-6">
        <h3 className="text-lg font-semibold text-gray-900">
          Attendance Calendar - {format(selectedMonth, 'MMMM yyyy')}
        </h3>
        {user && (
          <p className="text-sm text-gray-600 mt-1">Viewing attendance for {user.name}</p>
        )}
      </div>

      <div className="grid grid-cols-7 gap-2">
        {/* Day headers */}
        {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(day => (
          <div key={day} className="p-2 text-center text-sm font-medium text-gray-700 bg-gray-50 rounded">
            {day}
          </div>
        ))}
        
        {/* Calendar days */}
        {monthDays.map(date => {
          const attendance = getAttendanceForDate(date);
          const isToday = isSameDay(date, new Date());
          const isFutureDate = isBefore(new Date(), date);
          
          return (
            <div
              key={date.toISOString()}
              className={`
                aspect-square p-2 border rounded-lg flex flex-col items-center justify-center text-sm
                ${isToday ? 'ring-2 ring-blue-500' : ''}
                ${isFutureDate ? 'opacity-50' : ''}
                ${attendance ? getStatusColor(attendance.status) : 'border-gray-200 hover:bg-gray-50'}
              `}
            >
              <div className="font-medium text-gray-900 mb-1">
                {format(date, 'd')}
              </div>
              {attendance && (
                <div className={`
                  text-xs font-bold px-1 py-0.5 rounded
                  ${getStatusColor(attendance.status)}
                `}>
                  {getStatusText(attendance.status)}
                </div>
              )}
            </div>
          );
        })}
      </div>

      <div className="mt-6 flex justify-center space-x-6">
        <div className="flex items-center space-x-2">
          <div className="w-4 h-4 bg-green-100 border border-green-200 rounded"></div>
          <span className="text-sm text-gray-600">Present</span>
        </div>
        <div className="flex items-center space-x-2">
          <div className="w-4 h-4 bg-red-100 border border-red-200 rounded"></div>
          <span className="text-sm text-gray-600">Absent</span>
        </div>
        <div className="flex items-center space-x-2">
          <div className="w-4 h-4 bg-amber-100 border border-amber-200 rounded"></div>
          <span className="text-sm text-gray-600">Leave</span>
        </div>
      </div>
    </div>
  );
};