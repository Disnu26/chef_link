export type UserRole = 'customer' | 'chef';
export type BadgeLevel = 'none' | 'fssai' | 'institute' | 'masterchef' | 'celebrity';
export type AvailabilityType = 'catering_only' | 'part_time' | 'full_time';
export type DietType = 'veg' | 'non_veg' | 'vegan' | 'jain';
export type SpiceLevel = 'mild' | 'medium' | 'hot';
export type OrderStatus = 'pending' | 'accepted' | 'cooking' | 'ready' | 'completed' | 'cancelled';
export type DeliveryType = 'pickup' | 'delivery';
export type PaymentStatus = 'pending' | 'paid' | 'refunded';
export type EmploymentType = 'full_time' | 'part_time' | 'contract' | 'freelance' | 'menu_collab';
export type ApplicationStatus = 'saved' | 'applied' | 'reviewing' | 'shortlisted' | 'rejected';

export interface Profile {
  id: string;
  role: UserRole;
  display_name: string;
  phone: string | null;
  avatar_url: string | null;
  city: string;
  language: string;
  created_at: string;
  updated_at: string;
}

export interface ChefProfile {
  id: string;
  user_id: string;
  bio: string | null;
  specializations: string[];
  skills: string[];
  experience_years: number;
  badge_level: BadgeLevel;
  fssai_number: string | null;
  fssai_verified: boolean;
  fssai_expiry: string | null;
  institute_name: string | null;
  institute_verified: boolean;
  is_premium: boolean;
  premium_expires_at: string | null;
  average_rating: number;
  total_reviews: number;
  total_orders: number;
  min_order_amount: number;
  max_slots_per_week: number;
  delivery_radius_km: number;
  bank_account: Record<string, unknown> | null;
  razorpay_contact_id: string | null;
  location: unknown | null;
  location_text: string | null;
  profile_views: number;
  availability: AvailabilityType;
  created_at: string;
  updated_at: string;
}

export interface ChefAvailability {
  id: string;
  chef_id: string;
  day_of_week: number;
  is_active: boolean;
  slot_morning: boolean;
  slot_evening: boolean;
  morning_start: string;
  morning_end: string;
  evening_start: string;
  evening_end: string;
}

export interface Dish {
  id: string;
  chef_id: string;
  name: string;
  description: string | null;
  image_url: string;
  cloudinary_id: string | null;
  cuisine_types: string[];
  diet_type: DietType;
  spice_level: SpiceLevel;
  price: number;
  is_available: boolean;
  order_count: number;
  created_at: string;
  updated_at: string;
}

export interface Reel {
  id: string;
  chef_id: string;
  dish_id: string | null;
  video_url: string;
  thumbnail_url: string | null;
  caption: string | null;
  view_count: number;
  share_count: number;
  save_count: number;
  order_count: number;
  profile_visits: number;
  is_active: boolean;
  created_at: string;
}

export interface Order {
  id: string;
  customer_id: string;
  chef_id: string;
  status: OrderStatus;
  delivery_type: DeliveryType;
  scheduled_for: string;
  special_note: string | null;
  delivery_address: string | null;
  delivery_lat: number | null;
  delivery_lng: number | null;
  total_amount: number;
  platform_fee: number;
  chef_payout: number;
  payment_status: PaymentStatus;
  razorpay_order_id: string | null;
  razorpay_payment_id: string | null;
  accepted_at: string | null;
  cooking_started_at: string | null;
  ready_at: string | null;
  completed_at: string | null;
  cancelled_at: string | null;
  cancelled_by: string | null;
  cancel_reason: string | null;
  created_at: string;
}

export interface OrderTracking {
  order_id: string;
  chef_id: string;
  lat: number;
  lng: number;
  is_sharing: boolean;
  updated_at: string;
}

export interface OrderItem {
  id: string;
  order_id: string;
  dish_id: string;
  dish_name: string;
  quantity: number;
  unit_price: number;
}

export interface Review {
  id: string;
  order_id: string;
  chef_id: string;
  customer_id: string;
  rating: number;
  tags: string[];
  comment: string | null;
  photo_url: string | null;
  created_at: string;
}

export interface RestaurantProfile {
  id: string;
  user_id: string;
  business_name: string;
  cuisine_types: string[];
  city: string;
  description: string | null;
  logo_url: string | null;
  is_premium: boolean;
  created_at: string;
}

export interface Job {
  id: string;
  restaurant_id: string;
  restaurant_name: string;
  restaurant_logo: string | null;
  city: string;
  distance_km: number | null;
  title: string;
  employment_type: EmploymentType;
  cuisine_required: string[];
  experience_years: number;
  salary_min: number | null;
  salary_max: number | null;
  description: string | null;
  shift_hours: string | null;
  is_active: boolean;
  closes_at: string | null;
  applicant_count: number;
  created_at: string;
}

export interface JobApplication {
  id: string;
  job_id: string;
  chef_id: string;
  status: ApplicationStatus;
  applied_at: string;
}

export interface SavedChef {
  id: string;
  customer_id: string;
  chef_id: string;
  created_at: string;
}

export interface PushToken {
  id: string;
  user_id: string;
  token: string;
  platform: string | null;
  created_at: string;
}

export interface NearbyChef {
  id: string;
  user_id: string;
  display_name: string;
  avatar_url: string | null;
  specializations: string[];
  average_rating: number;
  total_orders: number;
  total_reviews: number;
  badge_level: BadgeLevel;
  is_premium: boolean;
  location_text: string | null;
  distance_km: number;
  is_available_today: boolean;
}

export interface Database {
  public: {
    Tables: {
      profiles: {
        Row: Profile;
        Insert: Omit<Profile, 'created_at' | 'updated_at'> & { created_at?: string; updated_at?: string };
        Update: Partial<Omit<Profile, 'id'>>;
      };
      chef_profiles: {
        Row: ChefProfile;
        Insert: Omit<ChefProfile, 'id' | 'created_at' | 'updated_at'> & { id?: string; created_at?: string; updated_at?: string };
        Update: Partial<Omit<ChefProfile, 'id'>>;
      };
      chef_availability: {
        Row: ChefAvailability;
        Insert: Omit<ChefAvailability, 'id'> & { id?: string };
        Update: Partial<Omit<ChefAvailability, 'id'>>;
      };
      dishes: {
        Row: Dish;
        Insert: Omit<Dish, 'id' | 'created_at' | 'updated_at' | 'order_count'> & { id?: string; created_at?: string; updated_at?: string; order_count?: number };
        Update: Partial<Omit<Dish, 'id'>>;
      };
      reels: {
        Row: Reel;
        Insert: Omit<Reel, 'id' | 'created_at' | 'view_count' | 'share_count' | 'save_count' | 'order_count' | 'profile_visits'> & { id?: string; created_at?: string; view_count?: number; share_count?: number; save_count?: number; order_count?: number; profile_visits?: number };
        Update: Partial<Omit<Reel, 'id'>>;
      };
      orders: {
        Row: Order;
        Insert: Omit<Order, 'id' | 'created_at' | 'status' | 'payment_status' | 'accepted_at' | 'cooking_started_at' | 'ready_at' | 'completed_at' | 'cancelled_at' | 'cancelled_by' | 'cancel_reason' | 'razorpay_order_id' | 'razorpay_payment_id' | 'delivery_lat' | 'delivery_lng'> & { id?: string; created_at?: string; status?: OrderStatus; payment_status?: PaymentStatus; accepted_at?: string | null; cooking_started_at?: string | null; ready_at?: string | null; completed_at?: string | null; cancelled_at?: string | null; cancelled_by?: string | null; cancel_reason?: string | null; razorpay_order_id?: string | null; razorpay_payment_id?: string | null; delivery_lat?: number | null; delivery_lng?: number | null };
        Update: Partial<Omit<Order, 'id'>>;
      };
      order_tracking: {
        Row: OrderTracking;
        Insert: OrderTracking;
        Update: Partial<OrderTracking>;
      };
      order_items: {
        Row: OrderItem;
        Insert: Omit<OrderItem, 'id'> & { id?: string };
        Update: Partial<Omit<OrderItem, 'id'>>;
      };
      reviews: {
        Row: Review;
        Insert: Omit<Review, 'id' | 'created_at'> & { id?: string; created_at?: string };
        Update: Partial<Omit<Review, 'id'>>;
      };
      restaurant_profiles: {
        Row: RestaurantProfile;
        Insert: Omit<RestaurantProfile, 'id' | 'created_at'> & { id?: string; created_at?: string };
        Update: Partial<Omit<RestaurantProfile, 'id'>>;
      };
      jobs: {
        Row: Job;
        Insert: Omit<Job, 'id' | 'created_at' | 'applicant_count'> & { id?: string; created_at?: string; applicant_count?: number };
        Update: Partial<Omit<Job, 'id'>>;
      };
      job_applications: {
        Row: JobApplication;
        Insert: Omit<JobApplication, 'id' | 'applied_at'> & { id?: string; applied_at?: string };
        Update: Partial<Omit<JobApplication, 'id'>>;
      };
      saved_chefs: {
        Row: SavedChef;
        Insert: Omit<SavedChef, 'id' | 'created_at'> & { id?: string; created_at?: string };
        Update: Partial<Omit<SavedChef, 'id'>>;
      };
      push_tokens: {
        Row: PushToken;
        Insert: Omit<PushToken, 'id' | 'created_at'> & { id?: string; created_at?: string };
        Update: Partial<Omit<PushToken, 'id'>>;
      };
    };
    Functions: {
      get_nearby_chefs: {
        Args: { lat: number; lng: number; radius_km: number; cuisine_filter?: string | null };
        Returns: NearbyChef[];
      };
    };
  };
}
