import { User, AttendanceRecord } from '../types';

const USERS_KEY = 'attendance_users';
const ATTENDANCE_KEY = 'attendance_records';

// Initialize with default admin user
const initializeDefaultData = () => {
  const users = getUsers();
  if (users.length === 0) {
    const defaultAdmin: User = {
      id: '1',
      name: 'Admin User',
      email: 'admin@company.com',
      role: 'admin',
      password: 'admin123',
      createdAt: new Date().toISOString()
    };
    
    const defaultEmployees: User[] = [
      {
        id: '2',
        name: 'John Smith',
        email: 'john@company.com',
        role: 'employee',
        password: 'john123',
        createdAt: new Date().toISOString()
      },
      {
        id: '3',
        name: 'Sarah Johnson',
        email: 'sarah@company.com',
        role: 'employee',
        password: 'sarah123',
        createdAt: new Date().toISOString()
      }
    ];
    
    localStorage.setItem(USERS_KEY, JSON.stringify([defaultAdmin, ...defaultEmployees]));
  }
};

export const getUsers = (): User[] => {
  const users = localStorage.getItem(USERS_KEY);
  return users ? JSON.parse(users) : [];
};

export const saveUsers = (users: User[]): void => {
  localStorage.setItem(USERS_KEY, JSON.stringify(users));
};

export const getUserById = (id: string): User | null => {
  const users = getUsers();
  return users.find(user => user.id === id) || null;
};

export const getUserByEmail = (email: string): User | null => {
  const users = getUsers();
  return users.find(user => user.email === email) || null;
};

export const addUser = (user: Omit<User, 'id' | 'createdAt'>): User => {
  const users = getUsers();
  const newUser: User = {
    ...user,
    id: Date.now().toString(),
    createdAt: new Date().toISOString()
  };
  users.push(newUser);
  saveUsers(users);
  return newUser;
};

export const updateUser = (id: string, updates: Partial<User>): boolean => {
  const users = getUsers();
  const index = users.findIndex(user => user.id === id);
  if (index !== -1) {
    users[index] = { ...users[index], ...updates };
    saveUsers(users);
    return true;
  }
  return false;
};

export const deleteUser = (id: string): boolean => {
  const users = getUsers();
  const filteredUsers = users.filter(user => user.id !== id);
  if (filteredUsers.length !== users.length) {
    saveUsers(filteredUsers);
    // Also delete attendance records for this user
    const attendanceRecords = getAttendanceRecords();
    const filteredAttendance = attendanceRecords.filter(record => record.userId !== id);
    saveAttendanceRecords(filteredAttendance);
    return true;
  }
  return false;
};

export const getAttendanceRecords = (): AttendanceRecord[] => {
  const records = localStorage.getItem(ATTENDANCE_KEY);
  return records ? JSON.parse(records) : [];
};

export const saveAttendanceRecords = (records: AttendanceRecord[]): void => {
  localStorage.setItem(ATTENDANCE_KEY, JSON.stringify(records));
};

export const addAttendanceRecord = (record: Omit<AttendanceRecord, 'id' | 'markedAt'>): AttendanceRecord => {
  const records = getAttendanceRecords();
  const newRecord: AttendanceRecord = {
    ...record,
    id: Date.now().toString(),
    markedAt: new Date().toISOString()
  };
  
  // Remove existing record for same user and date if exists
  const filteredRecords = records.filter(r => !(r.userId === record.userId && r.date === record.date));
  filteredRecords.push(newRecord);
  
  saveAttendanceRecords(filteredRecords);
  return newRecord;
};

export const getAttendanceByUserId = (userId: string): AttendanceRecord[] => {
  const records = getAttendanceRecords();
  return records.filter(record => record.userId === userId);
};

export const getAttendanceByDate = (date: string): AttendanceRecord[] => {
  const records = getAttendanceRecords();
  return records.filter(record => record.date === date);
};

export const getAttendanceByDateRange = (startDate: string, endDate: string): AttendanceRecord[] => {
  const records = getAttendanceRecords();
  return records.filter(record => record.date >= startDate && record.date <= endDate);
};

// Initialize default data
initializeDefaultData();