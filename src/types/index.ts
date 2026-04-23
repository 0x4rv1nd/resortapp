export interface User {
  id?: string;
  _id?: string;
  name: string;
  email: string;
  phone?: string;
  role: 'user' | 'resort_owner' | 'resort_manager' | 'admin' | 'superadmin';
  isActive?: boolean;
  wantsToBeOwner?: boolean;
  createdAt?: string;
  updatedAt?: string;
  createdBy?: string;
  permissions?: string[];
}

export interface Resort {
  id?: string;
  _id?: string;
  name: string;
  description: string;
  location: string;
  address?: string;
  area?: string;
  latitude: number;
  longitude: number;
  pricePerNight: number;
  amenities: string[];
  maxGuests: number;
  rooms: number;
  availableRooms?: number;
  rating?: number;
  image?: string;
  images?: string[];
  property_type?: string;
  propertyType?: string;
  stay_type?: string;
  stayType?: string;
  events?: string[];
  isActive?: boolean;
  isAvailable?: boolean;
  status?: 'pending' | 'approved' | 'rejected';
  ownerId?: string;
  owner?: string;
  managers?: string[];
  createdAt?: string;
  updatedAt?: string;
  promoted?: boolean;
}

export interface Booking {
  id?: string;
  _id?: string;
  userId: string;
  resortId: string;
  resort?: Resort;
  checkInDate: string;
  checkOutDate: string;
  numberOfGuests: number;
  totalPrice: number;
  status: 'pending' | 'confirmed' | 'cancelled' | 'completed';
  specialRequests?: string;
  paymentMethod?: 'credit_card' | 'debit_card' | 'paypal';
  createdAt?: string;
  updatedAt?: string;
}

export interface AuthResponse {
  success: boolean;
  message: string;
  token?: string;
  user?: User;
}
