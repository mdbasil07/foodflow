import { useState, useEffect } from 'react';
import { HealthData } from '../types';

export const useHealthData = () => {
  const [data, setData] = useState<HealthData>({
    heart_rate: 0,
    oxygen_level: 0,
    fall_detected: false,
    last_sync: '',
    battery_level: 0,
    temperature: 0
  });
  const [isConnected, setIsConnected] = useState(false);

  const fetchData = () => {
    // Simulated health data
    const simulatedData: HealthData = {
      heart_rate: Math.floor(Math.random() * 25) + 70, // 70-95 bpm
      oxygen_level: Math.floor(Math.random() * 6) + 95, // 95-100%
      fall_detected: Math.random() < 0.05, // 5% chance for demo
      last_sync: new Date().toLocaleString(),
      battery_level: Math.floor(Math.random() * 30) + 70, // 70-100%
      temperature: Math.floor(Math.random() * 15) + 25 // 25-40°C
    };

    setData(simulatedData);
    setIsConnected(true);
  };

  useEffect(() => {
    fetchData();
    const interval = setInterval(fetchData, 10000); // Update every 10 seconds
    return () => clearInterval(interval);
  }, []);

  return { data, isConnected, refetch: fetchData };
};