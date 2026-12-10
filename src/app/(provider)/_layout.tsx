import React from 'react';
import { Platform } from 'react-native';
import { Tabs } from 'expo-router';
import {
  Briefcase,
  CalendarClock,
  LayoutDashboard,
  UserCheck,
  Users,
} from 'lucide-react-native';
import { useAppStore } from '@/store/useAppStore';
import { Colors } from '@/theme';

export default function ProviderTabsLayout() {
  const pendingCount = useAppStore(
    (s) => s.bookings.filter((b) => b.status === 'pending').length
  );

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: Colors.navy,
        tabBarInactiveTintColor: Colors.textMuted,
        tabBarStyle: {
          backgroundColor: Colors.surface,
          borderTopColor: Colors.border,
          borderTopWidth: 1,
          height: Platform.OS === 'ios' ? 84 : 64,
          paddingTop: 6,
          paddingBottom: Platform.OS === 'ios' ? 24 : 8,
        },
        tabBarLabelStyle: {
          fontSize: 11,
          fontWeight: '600',
        },
      }}>
      <Tabs.Screen
        name="index"
        options={{
          title: 'Dashboard',
          tabBarIcon: ({ color, size }) => (
            <LayoutDashboard size={size - 2} color={color} />
          ),
        }}
      />
      <Tabs.Screen
        name="services"
        options={{
          title: 'Services',
          tabBarIcon: ({ color, size }) => (
            <Briefcase size={size - 2} color={color} />
          ),
        }}
      />
      <Tabs.Screen
        name="bookings"
        options={{
          title: 'Bookings',
          tabBarBadge: pendingCount > 0 ? pendingCount : undefined,
          tabBarBadgeStyle: {
            backgroundColor: Colors.warning,
            color: Colors.textOnDark,
            fontSize: 10,
          },
          tabBarIcon: ({ color, size }) => (
            <CalendarClock size={size - 2} color={color} />
          ),
        }}
      />
      <Tabs.Screen
        name="customers"
        options={{
          title: 'Customers',
          tabBarIcon: ({ color, size }) => <Users size={size - 2} color={color} />,
        }}
      />
      <Tabs.Screen
        name="profile"
        options={{
          title: 'Profile',
          tabBarIcon: ({ color, size }) => (
            <UserCheck size={size - 2} color={color} />
          ),
        }}
      />
    </Tabs>
  );
}
