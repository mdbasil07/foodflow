import { NGO, Donor, SuccessStory, Stats } from '../types';

export const mockNGOs: NGO[] = [
  {
    id: '1',
    name: 'Chennai Food Bank',
    distance: 1.2,
    contact: '+91 98765 43210',
    availability: 'Available',
    rating: 4.8,
    mealsServed: 15420,
    location: 'T. Nagar, Chennai'
  },
  {
    id: '2',
    name: 'Hope Foundation',
    distance: 2.5,
    contact: '+91 87654 32109',
    availability: 'Available',
    rating: 4.6,
    mealsServed: 8930,
    location: 'Anna Nagar, Chennai'
  },
  {
    id: '3',
    name: 'Seva Trust',
    distance: 3.1,
    contact: '+91 76543 21098',
    availability: 'Busy',
    rating: 4.7,
    mealsServed: 12650,
    location: 'Velachery, Chennai'
  },
  {
    id: '4',
    name: 'Annam Foundation',
    distance: 4.2,
    contact: '+91 65432 10987',
    availability: 'Available',
    rating: 4.9,
    mealsServed: 22100,
    location: 'Adyar, Chennai'
  }
];

export const mockStats: Stats = {
  totalFoodSaved: 125000,
  mealsServed: 312500,
  carbonSaved: 250000,
  ngosConnected: 150,
  totalDonations: 8500
};

export const topDonors: Donor[] = [
  { name: 'Raj Catering Services', meals: 2500, badges: ['🥇 Zero Waste Warrior', '❤️ Community Feeder'] },
  { name: 'Grand Palace Hotel', meals: 2200, badges: ['🥈 Kindness Champion'] },
  { name: 'Priya Wedding Hall', meals: 1800, badges: ['🥉 Community Feeder'] },
  { name: 'Saravana Bhavan', meals: 1650, badges: ['❤️ Community Feeder'] },
  { name: 'Chennai Convention Center', meals: 1400, badges: ['🌟 Food Hero'] }
];

export const successStories: SuccessStory[] = [
  {
    id: '1',
    image: 'https://images.pexels.com/photos/6646918/pexels-photo-6646918.jpeg?auto=compress&cs=tinysrgb&w=800',
    title: 'Wedding Feast Feeds 200 Families',
    description: 'A grand Chennai wedding donated surplus food that fed 200 families at local shelters.',
    impact: '200 meals served • 150 kg CO₂ saved'
  },
  {
    id: '2',
    image: 'https://images.pexels.com/photos/6995247/pexels-photo-6995247.jpeg?auto=compress&cs=tinysrgb&w=800',
    title: 'Restaurant Chain Goes Zero Waste',
    description: 'Saravana Bhavan partnered with us to donate daily surplus, feeding 100+ people every day.',
    impact: '3000+ meals monthly • 2.5 tons food saved'
  },
  {
    id: '3',
    image: 'https://images.pexels.com/photos/6646917/pexels-photo-6646917.jpeg?auto=compress&cs=tinysrgb&w=800',
    title: 'Corporate Event Makes Impact',
    description: 'Tech company\'s annual conference surplus reached 150 underprivileged children.',
    impact: '150 meals served • 120 kg CO₂ saved'
  },
  {
    id: '4',
    image: 'https://images.pexels.com/photos/6646919/pexels-photo-6646919.jpeg?auto=compress&cs=tinysrgb&w=800',
    title: 'Community Kitchen Initiative',
    description: 'Local temple kitchen now donates daily prasadam to nearby orphanages through FoodFlow.',
    impact: '500+ meals weekly • 1 ton food saved monthly'
  }
];