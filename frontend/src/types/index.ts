export interface NGO {
  id: string;
  name: string;
  distance: number;
  contact: string;
  availability: 'Available' | 'Busy' | 'Offline';
  rating: number;
  mealsServed: number;
  location: string;
}

export interface DonationRequest {
  donorName: string;
  contactNumber: string;
  eventType: string;
  foodType: string;
  quantity: string;
  timeSinceCooked: string;
  pickupAddress: string;
  image?: File;
}

export interface Stats {
  totalFoodSaved: number;
  mealsServed: number;
  carbonSaved: number;
  ngosConnected: number;
  totalDonations: number;
}

export interface Donor {
  name: string;
  meals: number;
  badges: string[];
}

export interface SuccessStory {
  id: string;
  image: string;
  title: string;
  description: string;
  impact: string;
}