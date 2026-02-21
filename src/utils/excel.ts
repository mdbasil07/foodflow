import { User } from '../types';

export const exportToCSV = (data: any[], filename: string) => {
  if (data.length === 0) return;

  const headers = Object.keys(data[0]);
  const csvContent = [
    headers.join(','),
    ...data.map(row => 
      headers.map(header => {
        const value = row[header];
        if (Array.isArray(value)) {
          return `"${value.map(item => 
            typeof item === 'object' ? JSON.stringify(item) : item
          ).join('; ')}"`;
        }
        return typeof value === 'string' && value.includes(',') 
          ? `"${value}"` 
          : value;
      }).join(',')
    )
  ].join('\n');

  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const link = document.createElement('a');
  const url = URL.createObjectURL(blob);
  link.setAttribute('href', url);
  link.setAttribute('download', `${filename}.csv`);
  link.style.visibility = 'hidden';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
};

export const exportUsersToCSV = (users: User[]) => {
  const userData = users.map(user => ({
    'Full Name': user.fullName,
    'Username': user.username,
    'Role': user.category,
    'Phone': user.phoneNumber,
    'Guardian Phone': user.guardianPhoneNumber || 'N/A',
    'Location': user.location,
    'Address': user.address,
    'Age': user.age || 'N/A',
    'Language': user.language,
    'Medical History': user.medicalHistory.map(h => `${h.condition} (${h.years} years)`).join('; '),
    'Medications': user.medications.map(m => `${m.name} (${m.years} years)`).join('; '),
    'Known Illnesses': user.knownIllnesses.join('; '),
    'Created Date': new Date(user.createdAt).toLocaleDateString(),
    'Guardian Name': user.guardianName || 'N/A',
    'Elderly Person': user.elderlyPersonName || 'N/A'
  }));

  exportToCSV(userData, 'kaiyil-nalam-users');
};