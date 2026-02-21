import React, { createContext, useContext, useState, ReactNode } from 'react';
import { LanguageState } from '../types';

const LanguageContext = createContext<LanguageState | undefined>(undefined);

const translations = {
  ta: {
    // Auth
    login: 'உள்நுழைவு',
    createAccount: 'கணக்கு உருவாக்கு',
    username: 'பயனர் பெயர்',
    password: 'கடவுச்சொல்',
    fullName: 'முழு பெயர்',
    language: 'மொழி',
    category: 'வகை',
    self: 'சுயம்',
    guardian: 'பாதுகாவலர்',
    age: 'வயது',
    phoneNumber: 'தொலைபேசி எண்',
    guardianPhoneNumber: 'பாதுகாவலர் தொலைபேசி',
    location: 'இடம்',
    address: 'முகவரி',
    medicalHistory: 'மருத்துவ வரலாறு',
    previousConditions: 'முந்தைய நிலைமைகள்',
    medications: 'மருந்துகள்',
    knownIllnesses: 'அறியப்பட்ட நோய்கள்',
    
    // Dashboard
    appTitle: 'கையில் நலம்',
    welcome: 'வரவேற்கிறோம்',
    healthTitle: 'இதயத் தகவல்கள்',
    emergencyTitle: 'அவசர உதவி',
    smartHomeTitle: 'மின்னணு கட்டுப்பாடு',
    telemedicineTitle: 'டெலிமெடிசின்',
    shoppingTitle: 'வாங்குதலுக்காக உதவி',
    socialTitle: 'சமூக மற்றும் நலம்',
    fallTitle: 'வீழ்ச்சி கண்காணிப்பு',
    
    // Health
    heartRate: 'இதயத் துடிப்பு',
    oxygenLevel: 'ஆக்ஸிஜன் அளவு',
    lastSync: 'கடைசி புதுப்பிப்பு',
    bpm: 'துடிப்பு/நிமிடம்',
    percent: 'விழுக்காடு',
    
    // Emergency
    call108: '108 அழை',
    callGuardian: 'பாதுகாவலரை அழை',
    emergencyAlert: 'அவசர அழைப்பு',
    
    // Smart Home
    toggleLights: 'விளக்குகள்',
    setTemperature: 'வெப்பநிலை',
    hotWeatherAlert: 'இன்று வெப்பம் அதிகம். இலகுவான உடைகள் அணியவும்',
    
    // Telemedicine
    callDoctor: 'மருத்துவரை அழை',
    addDoctor: 'மருத்துவரை சேர்',
    nearbyDoctors: 'அருகிலுள்ள மருத்துவர்கள்',
    
    // Shopping
    groceries: 'உணவுப் பொருட்கள்',
    dresses: 'உடைகள்',
    orderNow: 'இப்போது ஆர்டர் செய்',
    vegetables: 'காய்கறிகள்',
    fruits: 'பழங்கள்',
    rice: 'அரிசி',
    milk: 'பால்',
    oil: 'எண்ணெய்',
    pulses: 'பருப்பு வகைகள்',
    household: 'வீட்டுப் பொருட்கள்',
    spices: 'மசாலா பொருட்கள்',
    snacks: 'தின்பண்டங்கள்',
    beverages: 'பானங்கள்',
    
    // Social
    playMusic: 'இசையை இயக்கு',
    callFamily: 'குடும்பத்தை அழை',
    folk: 'நாட்டுப்புற',
    carnatic: 'கர்நாடக',
    melody: 'மெலடி',
    devotional: 'பக்தி',
    
    // Voice Commands
    voiceCommand: 'குரல் கட்டளை',
    listening: 'கேட்கிறது...',
    
    // Reports
    orderHistory: 'ஆர்டர் வரலாறு',
    healthReports: 'உடல்நலம் அறிக்கைகள்',
    emergencyReports: 'அவசர அறிக்கைகள்',
    
    // Fall Detection
    fallDetected: 'வீழ்ச்சி கண்டறியப்பட்டது – உதவி தேவை!',
    
    // Admin
    adminDashboard: 'நிர்வாக பலகை',
    exportExcel: 'எக்செல் ஏற்றுமதி',
    userList: 'பயனர் பட்டியல்',
    
    // Guardian
    elderlyProfile: 'முதியவர் விவரம்',
    weeklyReport: 'வாராந்திர அறிக்கை',
    monthlyReport: 'மாதாந்திர அறிக்கை',
    
    // Common
    save: 'சேமி',
    cancel: 'ரத்து',
    submit: 'சமர்ப்பி',
    logout: 'வெளியேறு',
    loading: 'ஏற்றுகிறது...',
    error: 'பிழை',
    success: 'வெற்றி'
  },
  en: {
    // Auth
    login: 'Login',
    createAccount: 'Create Account',
    username: 'Username',
    password: 'Password',
    fullName: 'Full Name',
    language: 'Language',
    category: 'Category',
    self: 'Self',
    guardian: 'Guardian',
    age: 'Age',
    phoneNumber: 'Phone Number',
    guardianPhoneNumber: 'Guardian Phone',
    location: 'Location',
    address: 'Address',
    medicalHistory: 'Medical History',
    previousConditions: 'Previous Conditions',
    medications: 'Medications',
    knownIllnesses: 'Known Illnesses',
    
    // Dashboard
    appTitle: 'Well-being in Your Hands',
    welcome: 'Welcome',
    healthTitle: 'Health Monitoring',
    emergencyTitle: 'Emergency Assistance',
    smartHomeTitle: 'Smart Home Control',
    telemedicineTitle: 'Telemedicine',
    shoppingTitle: 'Shopping Help',
    socialTitle: 'Social & Well-being',
    fallTitle: 'Fall Detection',
    
    // Health
    heartRate: 'Heart Rate',
    oxygenLevel: 'Oxygen Level',
    lastSync: 'Last Sync',
    bpm: 'bpm',
    percent: 'percent',
    
    // Emergency
    call108: 'Call 108',
    callGuardian: 'Call Guardian',
    emergencyAlert: 'Emergency Alert',
    
    // Smart Home
    toggleLights: 'Lights',
    setTemperature: 'Temperature',
    hotWeatherAlert: 'It\'s hot today. Please wear light clothes.',
    
    // Telemedicine
    callDoctor: 'Call Doctor',
    addDoctor: 'Add Doctor',
    nearbyDoctors: 'Nearby Doctors',
    
    // Shopping
    groceries: 'Groceries',
    dresses: 'Dresses',
    orderNow: 'Order Now',
    vegetables: 'Vegetables',
    fruits: 'Fruits',
    rice: 'Rice',
    milk: 'Milk',
    oil: 'Oil',
    pulses: 'Pulses',
    household: 'Household Items',
    spices: 'Spices',
    snacks: 'Snacks',
    beverages: 'Beverages',
    
    // Social
    playMusic: 'Play Music',
    callFamily: 'Call Family',
    folk: 'Folk',
    carnatic: 'Carnatic',
    melody: 'Melody',
    devotional: 'Devotional',
    
    // Voice Commands
    voiceCommand: 'Voice Command',
    listening: 'Listening...',
    
    // Reports
    orderHistory: 'Order History',
    healthReports: 'Health Reports',
    emergencyReports: 'Emergency Reports',
    
    // Fall Detection
    fallDetected: 'Fall detected – help required!',
    
    // Admin
    adminDashboard: 'Admin Dashboard',
    exportExcel: 'Export to Excel',
    userList: 'User List',
    
    // Guardian
    elderlyProfile: 'Elderly Profile',
    weeklyReport: 'Weekly Report',
    monthlyReport: 'Monthly Report',
    
    // Common
    save: 'Save',
    cancel: 'Cancel',
    submit: 'Submit',
    logout: 'Logout',
    loading: 'Loading...',
    error: 'Error',
    success: 'Success'
  }
};

export const useLanguage = () => {
  const context = useContext(LanguageContext);
  if (!context) {
    throw new Error('useLanguage must be used within LanguageProvider');
  }
  return context;
};

export const useTranslation = () => {
  const { current } = useLanguage();
  return (key: string) => translations[current][key] || key;
};

interface LanguageProviderProps {
  children: ReactNode;
}

export const LanguageProvider: React.FC<LanguageProviderProps> = ({ children }) => {
  const [current, setCurrent] = useState<'ta' | 'en'>('ta');

  const toggle = () => {
    setCurrent(prev => prev === 'ta' ? 'en' : 'ta');
  };

  return (
    <LanguageContext.Provider value={{ current, toggle }}>
      {children}
    </LanguageContext.Provider>
  );
};