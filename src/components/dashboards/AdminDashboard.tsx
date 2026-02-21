import React, { useEffect } from 'react';
import { Download, Users, Phone, MapPin, Calendar } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { speechService } from '../../utils/speech';
import { exportUsersToCSV } from '../../utils/excel';

const AdminDashboard: React.FC = () => {
  const { users } = useAuth();

  useEffect(() => {
    speechService.speak('Admin dashboard loaded', 'high');
  }, []);

  const handleExportUsers = () => {
    exportUsersToCSV(users);
    speechService.speak('User data exported to Excel');
  };

  const getRoleIcon = (category: string) => {
    switch (category) {
      case 'self': return '👤';
      case 'guardian': return '👨‍👩‍👧';
      case 'admin': return '👑';
      default: return '❓';
    }
  };

  const getRoleColor = (category: string) => {
    switch (category) {
      case 'self': return 'bg-blue-100 text-blue-800';
      case 'guardian': return 'bg-green-100 text-green-800';
      case 'admin': return 'bg-purple-100 text-purple-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-green-50 to-purple-50">
      <div className="container mx-auto px-4 py-8 max-w-7xl">
        <header className="text-center mb-8">
          <h1 className="text-4xl md:text-5xl font-bold text-gray-800 mb-4">
            👑 Admin Dashboard
          </h1>
          <p className="text-xl text-gray-600">
            Manage users and system overview
          </p>
        </header>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <div className="bg-gradient-to-br from-blue-50 to-blue-100 rounded-3xl p-6 shadow-lg border border-blue-200">
            <div className="flex items-center gap-3">
              <div className="p-3 bg-blue-200 rounded-full">
                <Users className="w-8 h-8 text-blue-600" />
              </div>
              <div>
                <h3 className="text-2xl font-bold text-blue-800">{users.length}</h3>
                <p className="text-blue-600">Total Users</p>
              </div>
            </div>
          </div>

          <div className="bg-gradient-to-br from-green-50 to-green-100 rounded-3xl p-6 shadow-lg border border-green-200">
            <div className="flex items-center gap-3">
              <div className="p-3 bg-green-200 rounded-full">
                <span className="text-2xl">👤</span>
              </div>
              <div>
                <h3 className="text-2xl font-bold text-green-800">
                  {users.filter(u => u.category === 'self').length}
                </h3>
                <p className="text-green-600">Self Users</p>
              </div>
            </div>
          </div>

          <div className="bg-gradient-to-br from-purple-50 to-purple-100 rounded-3xl p-6 shadow-lg border border-purple-200">
            <div className="flex items-center gap-3">
              <div className="p-3 bg-purple-200 rounded-full">
                <span className="text-2xl">👨‍👩‍👧</span>
              </div>
              <div>
                <h3 className="text-2xl font-bold text-purple-800">
                  {users.filter(u => u.category === 'guardian').length}
                </h3>
                <p className="text-purple-600">Guardians</p>
              </div>
            </div>
          </div>
        </div>

        {/* Export Button */}
        <div className="mb-6">
          <button
            onClick={handleExportUsers}
            className="bg-green-600 hover:bg-green-700 text-white font-bold py-3 px-6 rounded-2xl text-lg transition-colors shadow-lg flex items-center gap-3"
          >
            <Download className="w-6 h-6" />
            📊 Export to Excel
          </button>
        </div>

        {/* Users Table */}
        <div className="bg-white rounded-3xl shadow-2xl border border-gray-200 overflow-hidden">
          <div className="p-6 bg-gradient-to-r from-blue-500 to-purple-600 text-white">
            <h2 className="text-2xl font-bold flex items-center gap-3">
              <Users className="w-8 h-8" />
              👥 User List
            </h2>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-4 text-left text-sm font-semibold text-gray-700">Name</th>
                  <th className="px-6 py-4 text-left text-sm font-semibold text-gray-700">Role</th>
                  <th className="px-6 py-4 text-left text-sm font-semibold text-gray-700">Phone</th>
                  <th className="px-6 py-4 text-left text-sm font-semibold text-gray-700">Guardian Info</th>
                  <th className="px-6 py-4 text-left text-sm font-semibold text-gray-700">Location</th>
                  <th className="px-6 py-4 text-left text-sm font-semibold text-gray-700">Created</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {users.map((user) => (
                  <tr key={user.id} className="hover:bg-gray-50 transition-colors">
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center">
                          <span className="text-blue-600 font-semibold">
                            {user.fullName.charAt(0).toUpperCase()}
                          </span>
                        </div>
                        <div>
                          <div className="font-semibold text-gray-800">{user.fullName}</div>
                          <div className="text-sm text-gray-600">@{user.username}</div>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <span className={`inline-flex items-center gap-2 px-3 py-1 rounded-full text-sm font-semibold ${getRoleColor(user.category)}`}>
                        {getRoleIcon(user.category)}
                        {user.category.charAt(0).toUpperCase() + user.category.slice(1)}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2 text-gray-800">
                        <Phone className="w-4 h-4 text-gray-500" />
                        {user.phoneNumber}
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="text-sm text-gray-800">
                        {user.category === 'guardian' ? (
                          <div>
                            <div><strong>Guardian:</strong> {user.guardianName || 'N/A'}</div>
                            <div><strong>Elderly:</strong> {user.elderlyPersonName || 'N/A'}</div>
                          </div>
                        ) : (
                          <div>
                            <strong>Guardian Phone:</strong> {user.guardianPhoneNumber || 'N/A'}
                          </div>
                        )}
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2 text-gray-800">
                        <MapPin className="w-4 h-4 text-gray-500" />
                        <div className="text-sm">
                          <div>{user.location || 'N/A'}</div>
                          <div className="text-gray-600">{user.address || 'N/A'}</div>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2 text-gray-800">
                        <Calendar className="w-4 h-4 text-gray-500" />
                        <div className="text-sm">
                          {new Date(user.createdAt).toLocaleDateString()}
                        </div>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {users.length === 0 && (
            <div className="p-12 text-center text-gray-500">
              <Users className="w-16 h-16 mx-auto mb-4 text-gray-300" />
              <p className="text-xl">No users registered yet</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;