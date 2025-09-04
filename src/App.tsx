import React, { useState } from 'react';
import { useAuth, AuthProvider } from './contexts/AuthContext';
import { Login } from './components/Auth/Login';
import { Header } from './components/shared/Header';
import { AdminDashboard } from './components/Admin/Dashboard';
import { EmployeeManagement } from './components/Admin/EmployeeManagement';
import { AttendanceMarking } from './components/Admin/AttendanceMarking';
import { Reports } from './components/Admin/Reports';
import { EmployeeDashboard } from './components/Employee/Dashboard';
import { Users, Calendar, BarChart3, Home } from 'lucide-react';

const AppContent: React.FC = () => {
  const { user, isLoading } = useAuth();
  const [currentView, setCurrentView] = useState('dashboard');

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-100 flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-600">Loading...</p>
        </div>
      </div>
    );
  }

  if (!user) {
    return <Login />;
  }

  const adminNavItems = [
    { id: 'dashboard', label: 'Dashboard', icon: Home },
    { id: 'employees', label: 'Employees', icon: Users },
    { id: 'attendance', label: 'Mark Attendance', icon: Calendar },
    { id: 'reports', label: 'Reports', icon: BarChart3 },
  ];

  const renderContent = () => {
    if (user.role === 'employee') {
      return <EmployeeDashboard />;
    }

    switch (currentView) {
      case 'dashboard':
        return <AdminDashboard onNavigate={setCurrentView} />;
      case 'employees':
        return <EmployeeManagement />;
      case 'attendance':
        return <AttendanceMarking />;
      case 'reports':
        return <Reports />;
      default:
        return <AdminDashboard onNavigate={setCurrentView} />;
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <Header />
      
      <div className="flex">
        {/* Sidebar - Only for Admin */}
        {user.role === 'admin' && (
          <div className="w-64 bg-white shadow-sm border-r border-gray-200 min-h-screen">
            <nav className="p-4 space-y-2">
              {adminNavItems.map((item) => (
                <button
                  key={item.id}
                  onClick={() => setCurrentView(item.id)}
                  className={`w-full flex items-center space-x-3 px-4 py-3 text-left rounded-lg transition-colors ${
                    currentView === item.id
                      ? 'bg-blue-100 text-blue-700 font-medium'
                      : 'text-gray-700 hover:bg-gray-100'
                  }`}
                >
                  <item.icon className="w-5 h-5" />
                  <span>{item.label}</span>
                </button>
              ))}
            </nav>
          </div>
        )}

        {/* Main Content */}
        <div className={`flex-1 p-6 ${user.role === 'admin' ? 'ml-0' : ''}`}>
          <div className="max-w-7xl mx-auto">
            {renderContent()}
          </div>
        </div>
      </div>
    </div>
  );
};

function App() {
  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  );
}

export default App;