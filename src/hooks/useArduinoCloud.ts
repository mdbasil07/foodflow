import { useState, useEffect } from 'react';
import { HealthData } from '../types';

export const useArduinoCloud = () => {
  const [data, setData] = useState<HealthData>({
    heart_rate: 0,
    oxygen_level: 0,
    fall_detected: false,
    last_sync: '',
    battery_level: 0
  });
  const [isConnected, setIsConnected] = useState(false);
  const [loading, setLoading] = useState(true);

  const fetchData = async () => {
    try {
      // Simulated Arduino Cloud data - replace with actual API
      // const response = await fetch('https://api2.arduino.cc/iot/v2/things/{thing_id}/properties');
      
      // Simulated data for demo
      const simulatedData: HealthData = {
        heart_rate: Math.floor(Math.random() * 20) + 70, // 70-90 bpm
        oxygen_level: Math.floor(Math.random() * 5) + 95, // 95-100%
        fall_detected: Math.random() < 0.1, // 10% chance for demo
        last_sync: new Date().toLocaleString(),
        battery_level: Math.floor(Math.random() * 30) + 70 // 70-100%
      };

      setData(simulatedData);
      setIsConnected(true);
      setLoading(false);
    } catch (error) {
      console.error('Failed to fetch Arduino Cloud data:', error);
      setIsConnected(false);
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
    const interval = setInterval(fetchData, 5000); // Update every 5 seconds
    return () => clearInterval(interval);
  }, []);

  return { data, isConnected, loading, refetch: fetchData };
};