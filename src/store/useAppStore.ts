import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

import { INITIAL_BOOKINGS } from '@/data/bookings';
import {
  BUSINESS_LISTINGS,
  EDUCATION_COURSES,
  EQUIPMENT_LISTINGS,
  INITIAL_COMMUNITIES,
  JOB_LISTINGS,
} from '@/data/businessHub';
import { SERVICE_CATEGORIES } from '@/data/categories';
import { INITIAL_CONVERSATIONS } from '@/data/conversations';
import { INITIAL_CUSTOMERS } from '@/data/customers';
import { PROFESSIONALS } from '@/data/professionals';
import { INITIAL_SERVICES } from '@/data/services';
import {
  Booking,
  BookingStatus,
  BusinessListing,
  Community,
  Conversation,
  CustomerRecord,
  EducationCourse,
  EquipmentListing,
  ImageKey,
  JobListing,
  Professional,
  Service,
  ServiceCategory,
  USLocation,
  UserRole,
} from '@/types';

const ACTIVE_PROVIDER_ID = 'pro-1';

export interface ProviderProfileEditable {
  name: string;
  designation: string;
  company: string;
  categoryId: string;
  categoryName: string;
  location: Exclude<USLocation, 'All Locations'>;
  about: string;
  skills: string[];
  avatarKey: ImageKey;
  portfolioKeys: ImageKey[];
}

interface AppState {
  role: UserRole | null;
  selectedLocation: USLocation;
  customerProfile: {
    name: string;
    title: string;
    company: string;
    email: string;
    phone: string;
    location: Exclude<USLocation, 'All Locations'>;
    avatarKey: ImageKey;
  };
  categories: ServiceCategory[];
  professionals: Professional[];
  services: Service[];
  bookings: Booking[];
  customers: CustomerRecord[];
  conversations: Conversation[];
  jobs: JobListing[];
  businesses: BusinessListing[];
  courses: EducationCourse[];
  equipment: EquipmentListing[];
  communities: Community[];

  favoriteProIds: string[];
  favoriteEquipmentIds: string[];
  appliedJobIds: string[];
  enrolledCourseIds: string[];
  requestedBusinessIds: string[];
  inquiredEquipmentIds: string[];
  recentlyViewedProIds: string[];

  setRole: (role: UserRole) => void;
  clearRole: () => void;
  setSelectedLocation: (location: USLocation) => void;

  // Customer interactions
  toggleFavoritePro: (proId: string) => void;
  markRecentlyViewed: (proId: string) => void;
  createBooking: (input: {
    serviceId: string;
    date: string;
    time: string;
    notes?: string;
  }) => Booking | null;
  updateBookingStatus: (bookingId: string, status: BookingStatus) => void;

  // Provider interactions
  updateMyProviderProfile: (patch: Partial<ProviderProfileEditable>) => void;
  addService: (input: {
    title: string;
    categoryId: string;
    description: string;
    price: number;
    durationMinutes: number;
    active: boolean;
  }) => void;
  updateService: (
    serviceId: string,
    patch: Partial<Omit<Service, 'id' | 'providerId'>>
  ) => void;
  deleteService: (serviceId: string) => void;
  toggleServiceActive: (serviceId: string) => void;

  // CRM
  addCustomerNote: (customerId: string, text: string) => void;
  addCustomerReminder: (customerId: string, title: string, dueDate: string) => void;
  toggleCustomerReminder: (customerId: string, reminderId: string) => void;

  // Messaging
  sendMessage: (conversationId: string, text: string) => void;
  markConversationRead: (conversationId: string) => void;
  ensureConversationWith: (params: {
    participantId: string;
    participantName: string;
    participantRoleLabel: string;
    participantAvatarKey: ImageKey;
    roleContext: 'customer' | 'provider';
  }) => string;

  // Business Hub interactions
  applyToJob: (jobId: string) => void;
  requestBusinessInfo: (businessId: string) => void;
  enrollInCourse: (courseId: string) => void;
  toggleFavoriteEquipment: (equipmentId: string) => void;
  inquireEquipment: (equipmentId: string) => void;
  toggleJoinCommunity: (communityId: string) => void;
  toggleLikePost: (communityId: string, postId: string) => void;
  addPostComment: (communityId: string, postId: string, text: string) => void;
  createCommunityPost: (communityId: string, title: string, body: string) => void;

  resetDemoData: () => void;
}

const getInitialData = () => ({
  role: null as UserRole | null,
  selectedLocation: 'New York, NY' as USLocation,
  customerProfile: {
    name: 'Alex Morgan',
    title: 'VP of Operations',
    company: 'Northstar Commerce LLC',
    email: 'alex.morgan@northstar.us',
    phone: '(212) 555-0188',
    location: 'New York, NY' as const,
    avatarKey: 'pro-4' as ImageKey,
  },
  categories: SERVICE_CATEGORIES,
  professionals: PROFESSIONALS,
  services: INITIAL_SERVICES,
  bookings: INITIAL_BOOKINGS,
  customers: INITIAL_CUSTOMERS,
  conversations: INITIAL_CONVERSATIONS,
  jobs: JOB_LISTINGS,
  businesses: BUSINESS_LISTINGS,
  courses: EDUCATION_COURSES,
  equipment: EQUIPMENT_LISTINGS,
  communities: INITIAL_COMMUNITIES,
  favoriteProIds: ['pro-1', 'pro-4', 'pro-2'],
  favoriteEquipmentIds: ['eq-1', 'eq-6'],
  appliedJobIds: [] as string[],
  enrolledCourseIds: ['edu-1'],
  requestedBusinessIds: [] as string[],
  inquiredEquipmentIds: [] as string[],
  recentlyViewedProIds: ['pro-1', 'pro-4', 'pro-2', 'pro-5'],
});

export const useAppStore = create<AppState>()(
  persist(
    (set, get) => ({
      ...getInitialData(),

      setRole: (role) => set({ role }),
      clearRole: () => set({ role: null }),
      setSelectedLocation: (selectedLocation) => set({ selectedLocation }),

      toggleFavoritePro: (proId) =>
        set((state) => {
          const exists = state.favoriteProIds.includes(proId);
          return {
            favoriteProIds: exists
              ? state.favoriteProIds.filter((id) => id !== proId)
              : [proId, ...state.favoriteProIds],
          };
        }),

      markRecentlyViewed: (proId) =>
        set((state) => ({
          recentlyViewedProIds: [
            proId,
            ...state.recentlyViewedProIds.filter((id) => id !== proId),
          ].slice(0, 6),
        })),

      createBooking: ({ serviceId, date, time, notes }) => {
        const state = get();
        const service = state.services.find((s) => s.id === serviceId);
        if (!service) return null;
        const pro = state.professionals.find((p) => p.id === service.providerId);
        if (!pro) return null;

        const newBooking: Booking = {
          id: `bk-${Date.now()}`,
          serviceId: service.id,
          serviceTitle: service.title,
          providerId: pro.id,
          providerName: pro.name,
          providerAvatarKey: pro.avatarKey,
          customerId: 'cust-me',
          customerName: state.customerProfile.name,
          date,
          time,
          price: service.price,
          durationMinutes: service.durationMinutes,
          status: 'confirmed',
          location: `${pro.location} (Scheduled)`,
          notes: notes?.trim() || undefined,
          createdAt: 'Just now',
        };

        set((prev) => ({
          bookings: [newBooking, ...prev.bookings],
        }));

        return newBooking;
      },

      updateBookingStatus: (bookingId, status) =>
        set((state) => ({
          bookings: state.bookings.map((b) =>
            b.id === bookingId ? { ...b, status } : b
          ),
        })),

      updateMyProviderProfile: (patch) =>
        set((state) => ({
          professionals: state.professionals.map((pro) =>
            pro.id === ACTIVE_PROVIDER_ID ? { ...pro, ...patch } : pro
          ),
        })),

      addService: ({ title, categoryId, description, price, durationMinutes, active }) =>
        set((state) => {
          const cat = state.categories.find((c) => c.id === categoryId);
          const newService: Service = {
            id: `srv-${Date.now()}`,
            providerId: ACTIVE_PROVIDER_ID,
            title: title.trim(),
            categoryId,
            categoryName: cat?.name ?? 'Finance & Tax',
            description: description.trim(),
            price,
            durationMinutes,
            active,
            imageKey: 'service-office',
            isRecommended: false,
            bookingsCount: 0,
          };
          return {
            services: [newService, ...state.services],
          };
        }),

      updateService: (serviceId, patch) =>
        set((state) => {
          const cat = patch.categoryId
            ? state.categories.find((c) => c.id === patch.categoryId)
            : undefined;
          return {
            services: state.services.map((s) =>
              s.id === serviceId
                ? {
                    ...s,
                    ...patch,
                    categoryName: cat ? cat.name : s.categoryName,
                  }
                : s
            ),
          };
        }),

      deleteService: (serviceId) =>
        set((state) => ({
          services: state.services.filter((s) => s.id !== serviceId),
        })),

      toggleServiceActive: (serviceId) =>
        set((state) => ({
          services: state.services.map((s) =>
            s.id === serviceId ? { ...s, active: !s.active } : s
          ),
        })),

      addCustomerNote: (customerId, text) =>
        set((state) => ({
          customers: state.customers.map((c) =>
            c.id === customerId
              ? {
                  ...c,
                  notes: [
                    {
                      id: `note-${Date.now()}`,
                      text: text.trim(),
                      createdAt: 'Just now',
                    },
                    ...c.notes,
                  ],
                }
              : c
          ),
        })),

      addCustomerReminder: (customerId, title, dueDate) =>
        set((state) => ({
          customers: state.customers.map((c) =>
            c.id === customerId
              ? {
                  ...c,
                  reminders: [
                    {
                      id: `rem-${Date.now()}`,
                      title: title.trim(),
                      dueDate: dueDate.trim() || 'Dec 22, 2026',
                      completed: false,
                    },
                    ...c.reminders,
                  ],
                }
              : c
          ),
        })),

      toggleCustomerReminder: (customerId, reminderId) =>
        set((state) => ({
          customers: state.customers.map((c) =>
            c.id === customerId
              ? {
                  ...c,
                  reminders: c.reminders.map((r) =>
                    r.id === reminderId ? { ...r, completed: !r.completed } : r
                  ),
                }
              : c
          ),
        })),

      sendMessage: (conversationId, text) =>
        set((state) => ({
          conversations: state.conversations.map((conv) => {
            if (conv.id !== conversationId) return conv;
            const trimmed = text.trim();
            if (!trimmed) return conv;
            return {
              ...conv,
              lastMessage: trimmed,
              lastTimestamp: 'Just now',
              unreadCount: 0,
              messages: [
                ...conv.messages,
                {
                  id: `msg-${Date.now()}`,
                  sender: 'me',
                  text: trimmed,
                  timestamp: 'Just now',
                },
              ],
            };
          }),
        })),

      markConversationRead: (conversationId) =>
        set((state) => ({
          conversations: state.conversations.map((conv) =>
            conv.id === conversationId ? { ...conv, unreadCount: 0 } : conv
          ),
        })),

      ensureConversationWith: ({
        participantId,
        participantName,
        participantRoleLabel,
        participantAvatarKey,
        roleContext,
      }) => {
        const state = get();
        const existing = state.conversations.find(
          (c) => c.participantId === participantId && c.roleContext === roleContext
        );
        if (existing) return existing.id;

        const fallback = state.conversations.find(
          (c) => c.participantId === participantId
        );
        if (fallback) return fallback.id;

        const newId = `conv-${Date.now()}`;
        const newConv: Conversation = {
          id: newId,
          participantId,
          participantName,
          participantRoleLabel,
          participantAvatarKey,
          roleContext,
          lastMessage: 'Start a conversation...',
          lastTimestamp: 'New',
          unreadCount: 0,
          messages: [
            {
              id: `msg-welcome-${Date.now()}`,
              sender: 'them',
              text: `Hi! Thanks for reaching out to ${participantName}. How can we assist you today?`,
              timestamp: 'Just now',
            },
          ],
        };

        set((prev) => ({
          conversations: [newConv, ...prev.conversations],
        }));

        return newId;
      },

      applyToJob: (jobId) =>
        set((state) => ({
          appliedJobIds: state.appliedJobIds.includes(jobId)
            ? state.appliedJobIds
            : [...state.appliedJobIds, jobId],
        })),

      requestBusinessInfo: (businessId) =>
        set((state) => ({
          requestedBusinessIds: state.requestedBusinessIds.includes(businessId)
            ? state.requestedBusinessIds
            : [...state.requestedBusinessIds, businessId],
        })),

      enrollInCourse: (courseId) =>
        set((state) => ({
          enrolledCourseIds: state.enrolledCourseIds.includes(courseId)
            ? state.enrolledCourseIds
            : [...state.enrolledCourseIds, courseId],
        })),

      toggleFavoriteEquipment: (equipmentId) =>
        set((state) => {
          const exists = state.favoriteEquipmentIds.includes(equipmentId);
          return {
            favoriteEquipmentIds: exists
              ? state.favoriteEquipmentIds.filter((id) => id !== equipmentId)
              : [equipmentId, ...state.favoriteEquipmentIds],
          };
        }),

      inquireEquipment: (equipmentId) =>
        set((state) => ({
          inquiredEquipmentIds: state.inquiredEquipmentIds.includes(equipmentId)
            ? state.inquiredEquipmentIds
            : [...state.inquiredEquipmentIds, equipmentId],
        })),

      toggleJoinCommunity: (communityId) =>
        set((state) => ({
          communities: state.communities.map((comm) =>
            comm.id === communityId
              ? {
                  ...comm,
                  joined: !comm.joined,
                  memberCount: comm.joined
                    ? comm.memberCount - 1
                    : comm.memberCount + 1,
                }
              : comm
          ),
        })),

      toggleLikePost: (communityId, postId) =>
        set((state) => ({
          communities: state.communities.map((comm) =>
            comm.id === communityId
              ? {
                  ...comm,
                  posts: comm.posts.map((post) =>
                    post.id === postId
                      ? {
                          ...post,
                          likedByMe: !post.likedByMe,
                          likes: post.likedByMe ? post.likes - 1 : post.likes + 1,
                        }
                      : post
                  ),
                }
              : comm
          ),
        })),

      addPostComment: (communityId, postId, text) =>
        set((state) => {
          const trimmed = text.trim();
          if (!trimmed) return state;
          const authorName =
            state.role === 'provider'
              ? 'Claire Bennett, CPA'
              : state.customerProfile.name;
          const authorRole =
            state.role === 'provider'
              ? 'Fractional CFO · New York, NY'
              : `${state.customerProfile.title} · ${state.customerProfile.location}`;
          return {
            communities: state.communities.map((comm) =>
              comm.id === communityId
                ? {
                    ...comm,
                    posts: comm.posts.map((post) =>
                      post.id === postId
                        ? {
                            ...post,
                            comments: [
                              ...post.comments,
                              {
                                id: `cmt-${Date.now()}`,
                                authorName,
                                authorRole,
                                text: trimmed,
                                timestamp: 'Just now',
                              },
                            ],
                          }
                        : post
                    ),
                  }
                : comm
            ),
          };
        }),

      createCommunityPost: (communityId, title, body) =>
        set((state) => {
          const cleanTitle = title.trim();
          const cleanBody = body.trim();
          if (!cleanTitle || !cleanBody) return state;
          const isPro = state.role === 'provider';
          return {
            communities: state.communities.map((comm) =>
              comm.id === communityId
                ? {
                    ...comm,
                    posts: [
                      {
                        id: `post-${Date.now()}`,
                        authorName: isPro
                          ? 'Claire Bennett, CPA'
                          : state.customerProfile.name,
                        authorRole: isPro
                          ? 'Fractional CFO · New York, NY'
                          : `${state.customerProfile.title} · ${state.customerProfile.location}`,
                        authorAvatarKey: isPro ? 'pro-1' : 'pro-4',
                        timestamp: 'Just now',
                        title: cleanTitle,
                        body: cleanBody,
                        likes: 1,
                        likedByMe: true,
                        comments: [],
                      },
                      ...comm.posts,
                    ],
                  }
                : comm
            ),
          };
        }),

      resetDemoData: () =>
        set((state) => ({
          ...getInitialData(),
          role: state.role,
        })),
    }),
    {
      name: 'meridian-pro-demo-store-v1',
      storage: createJSONStorage(() => AsyncStorage),
      partialize: (state) => ({
        role: state.role,
        selectedLocation: state.selectedLocation,
        services: state.services,
        bookings: state.bookings,
        customers: state.customers,
        conversations: state.conversations,
        communities: state.communities,
        favoriteProIds: state.favoriteProIds,
        favoriteEquipmentIds: state.favoriteEquipmentIds,
        appliedJobIds: state.appliedJobIds,
        enrolledCourseIds: state.enrolledCourseIds,
        requestedBusinessIds: state.requestedBusinessIds,
        inquiredEquipmentIds: state.inquiredEquipmentIds,
        recentlyViewedProIds: state.recentlyViewedProIds,
      }),
    }
  )
);

export const ACTIVE_PROVIDER_ID_CONST = ACTIVE_PROVIDER_ID;
