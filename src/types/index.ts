export type UserRole = 'customer' | 'provider';

export type ImageKey =
  | 'pro-1'
  | 'pro-2'
  | 'pro-3'
  | 'pro-4'
  | 'pro-5'
  | 'pro-6'
  | 'pro-7'
  | 'pro-8'
  | 'service-office'
  | 'service-arch'
  | 'service-tech'
  | 'service-wellness'
  | 'equip-1'
  | 'equip-2'
  | 'equip-3'
  | 'equip-4';

export type USLocation =
  | 'All Locations'
  | 'New York, NY'
  | 'Los Angeles, CA'
  | 'Chicago, IL'
  | 'Houston, TX'
  | 'Miami, FL';

export interface ServiceCategory {
  id: string;
  name: string;
  shortName: string;
  iconName: string;
  color: string;
  bgColor: string;
  providerCount: number;
  trending?: boolean;
  description: string;
}

export interface ProfessionalReview {
  id: string;
  author: string;
  company: string;
  rating: number;
  date: string;
  comment: string;
}

export interface Professional {
  id: string;
  name: string;
  designation: string;
  company: string;
  categoryId: string;
  categoryName: string;
  location: Exclude<USLocation, 'All Locations'>;
  rating: number;
  reviewCount: number;
  startingPrice: number;
  verified: boolean;
  responseTime: string;
  yearsExperience: number;
  completedProjects: number;
  about: string;
  availability: string[];
  skills: string[];
  avatarKey: ImageKey;
  portfolioKeys: ImageKey[];
  isFeatured?: boolean;
  isRecentlyViewed?: boolean;
  reviews: ProfessionalReview[];
}

export interface Service {
  id: string;
  providerId: string;
  title: string;
  categoryId: string;
  categoryName: string;
  description: string;
  price: number;
  durationMinutes: number;
  active: boolean;
  imageKey: ImageKey;
  isRecommended?: boolean;
  bookingsCount: number;
}

export type BookingStatus = 'pending' | 'confirmed' | 'completed' | 'cancelled';

export interface Booking {
  id: string;
  serviceId: string;
  serviceTitle: string;
  providerId: string;
  providerName: string;
  providerAvatarKey: ImageKey;
  customerId: string;
  customerName: string;
  date: string;
  time: string;
  price: number;
  durationMinutes: number;
  status: BookingStatus;
  location: string;
  notes?: string;
  createdAt: string;
}

export interface CustomerNote {
  id: string;
  text: string;
  createdAt: string;
}

export interface FollowUpReminder {
  id: string;
  title: string;
  dueDate: string;
  completed: boolean;
}

export interface CustomerRecord {
  id: string;
  name: string;
  email: string;
  phone: string;
  company: string;
  location: Exclude<USLocation, 'All Locations'>;
  avatarKey: ImageKey;
  totalBookings: number;
  totalSpent: number;
  lastVisit: string;
  status: 'VIP' | 'Active' | 'Lead';
  notes: CustomerNote[];
  reminders: FollowUpReminder[];
}

export interface ChatMessage {
  id: string;
  sender: 'me' | 'them';
  text: string;
  timestamp: string;
}

export interface Conversation {
  id: string;
  participantId: string;
  participantName: string;
  participantRoleLabel: string;
  participantAvatarKey: ImageKey;
  roleContext: 'customer' | 'provider' | 'both';
  lastMessage: string;
  lastTimestamp: string;
  unreadCount: number;
  messages: ChatMessage[];
}

export interface JobListing {
  id: string;
  title: string;
  company: string;
  jobType: 'Full-Time' | 'Contract' | 'Hybrid' | 'Part-Time';
  salaryRange: string;
  location: Exclude<USLocation, 'All Locations'>;
  category: string;
  postedAgo: string;
  description: string;
  requirements: string[];
  benefits: string[];
  applicantsCount: number;
}

export interface BusinessListing {
  id: string;
  title: string;
  industry: string;
  askingPrice: number;
  annualRevenue: number;
  cashFlow: number;
  location: Exclude<USLocation, 'All Locations'>;
  yearsEstablished: number;
  description: string;
  highlights: string[];
  sellerName: string;
  sellerTitle: string;
  sellerAvatarKey: ImageKey;
  imageKey: ImageKey;
}

export interface EducationCourse {
  id: string;
  title: string;
  format: 'Course' | 'Workshop' | 'Bootcamp';
  category: string;
  instructorName: string;
  instructorTitle: string;
  instructorAvatarKey: ImageKey;
  price: number;
  duration: string;
  level: 'Beginner' | 'Intermediate' | 'Executive';
  rating: number;
  enrolledCount: number;
  description: string;
  syllabus: string[];
  imageKey: ImageKey;
}

export interface EquipmentListing {
  id: string;
  title: string;
  category: string;
  price: number;
  condition: 'New' | 'Like New' | 'Refurbished';
  location: Exclude<USLocation, 'All Locations'>;
  sellerName: string;
  sellerCompany: string;
  sellerVerified: boolean;
  description: string;
  specs: string[];
  imageKey: ImageKey;
}

export interface CommunityComment {
  id: string;
  authorName: string;
  authorRole: string;
  text: string;
  timestamp: string;
}

export interface CommunityPost {
  id: string;
  authorName: string;
  authorRole: string;
  authorAvatarKey: ImageKey;
  timestamp: string;
  title: string;
  body: string;
  likes: number;
  likedByMe?: boolean;
  comments: CommunityComment[];
}

export interface Community {
  id: string;
  name: string;
  industry: string;
  description: string;
  memberCount: number;
  isPrivate: boolean;
  joined: boolean;
  posts: CommunityPost[];
}
