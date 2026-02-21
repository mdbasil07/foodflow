import React, { useState } from 'react';
import { Video, Phone, Plus, UserPlus } from 'lucide-react';
import { useTranslation } from '../../contexts/LanguageContext';
import { useAuth } from '../../contexts/AuthContext';
import { speechService } from '../../utils/speech';
import { doctors } from '../../data/mockData';

const Telemedicine: React.FC = () => {
  const t = useTranslation();
  const { user } = useAuth();
  const [showAddDoctor, setShowAddDoctor] = useState(false);
  const [newDoctor, setNewDoctor] = useState({ name: '', specialty: '', phone: '' });

  const callDoctor = (doctor: any) => {
    speechService.speak(
      t('callDoctor') === 'Call Doctor'
        ? `Calling Dr. ${doctor.name}`
        : `டாக்டர் ${doctor.name} அழைக்கிறோம்`
    );
    window.open(`tel:${doctor.phone}`);
  };

  const addDoctor = () => {
    if (newDoctor.name && newDoctor.phone) {
      speechService.speak(
        t('addDoctor') === 'Add Doctor'
          ? 'Doctor added successfully'
          : 'மருத்துவர் சேர்க்கப்பட்டார்'
      );
      setNewDoctor({ name: '', specialty: '', phone: '' });
      setShowAddDoctor(false);
    }
  };

  return (
    <div className="bg-gradient-to-br from-purple-50 to-purple-100 rounded-3xl p-6 shadow-lg border border-purple-200">
      <div className="flex items-center gap-3 mb-6">
        <div className="p-3 bg-purple-200 rounded-full">
          <Video className="w-8 h-8 text-purple-600" />
        </div>
        <h2 className="text-2xl font-bold text-purple-800">
          👩‍⚕️ {t('telemedicineTitle')}
        </h2>
      </div>

      <div className="space-y-4">
        <h3 className="text-lg font-semibold text-purple-800 mb-3">
          🏥 {t('nearbyDoctors')}
        </h3>

        {doctors.map((doctor) => (
          <div key={doctor.id} className="bg-white/80 rounded-2xl p-4 border border-purple-100">
            <div className="flex justify-between items-center">
              <div>
                <h4 className="font-semibold text-gray-800">{doctor.name}</h4>
                <p className="text-gray-600">{doctor.specialty}</p>
                <p className="text-sm text-gray-500">{doctor.phone}</p>
              </div>
              <button
                onClick={() => callDoctor(doctor)}
                className="p-3 bg-purple-600 hover:bg-purple-700 text-white rounded-xl transition-colors"
                aria-label={`Call ${doctor.name}`}
              >
                <Phone className="w-5 h-5" />
              </button>
            </div>
          </div>
        ))}

        <button
          onClick={() => setShowAddDoctor(!showAddDoctor)}
          className="w-full p-4 bg-purple-600 hover:bg-purple-700 text-white rounded-2xl font-bold text-lg transition-all duration-200 flex items-center justify-center gap-3"
        >
          <UserPlus className="w-6 h-6" />
          ➕ {t('addDoctor')}
        </button>

        {showAddDoctor && (
          <div className="bg-white/80 rounded-2xl p-4 border border-purple-100 space-y-3">
            <input
              type="text"
              placeholder="Doctor Name"
              value={newDoctor.name}
              onChange={(e) => setNewDoctor({...newDoctor, name: e.target.value})}
              className="w-full p-3 border-2 border-purple-200 rounded-xl focus:border-purple-500 focus:outline-none"
            />
            <input
              type="text"
              placeholder="Specialty"
              value={newDoctor.specialty}
              onChange={(e) => setNewDoctor({...newDoctor, specialty: e.target.value})}
              className="w-full p-3 border-2 border-purple-200 rounded-xl focus:border-purple-500 focus:outline-none"
            />
            <input
              type="tel"
              placeholder="Phone Number"
              value={newDoctor.phone}
              onChange={(e) => setNewDoctor({...newDoctor, phone: e.target.value})}
              className="w-full p-3 border-2 border-purple-200 rounded-xl focus:border-purple-500 focus:outline-none"
            />
            <div className="flex gap-2">
              <button
                onClick={addDoctor}
                className="flex-1 p-3 bg-green-600 hover:bg-green-700 text-white rounded-xl font-semibold"
              >
                ✅ Add
              </button>
              <button
                onClick={() => setShowAddDoctor(false)}
                className="flex-1 p-3 bg-gray-500 hover:bg-gray-600 text-white rounded-xl font-semibold"
              >
                ❌ Cancel
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Show medication alerts */}
      {user?.medications && user.medications.length > 0 && (
        <div className="mt-4 p-4 bg-yellow-100 rounded-2xl border border-yellow-300">
          <h4 className="font-semibold text-yellow-800 mb-2">💊 Current Medications</h4>
          <ul className="text-sm text-yellow-700">
            {user.medications.map((med, index) => (
              <li key={index}>• {med.name} ({med.years} years)</li>
            ))}
          </ul>
          <div className="mt-3 flex gap-2">
            <button
              onClick={() => window.open('https://www.apollopharmacy.in', '_blank')}
              className="flex-1 p-2 bg-blue-600 text-white rounded-lg text-sm font-semibold"
            >
              Apollo Pharmacy
            </button>
            <button
              onClick={() => window.open('https://www.netmeds.com', '_blank')}
              className="flex-1 p-2 bg-green-600 text-white rounded-lg text-sm font-semibold"
            >
              Netmeds
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default Telemedicine;