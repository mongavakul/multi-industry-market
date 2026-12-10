import React from 'react';
import {
  Briefcase,
  Building2,
  Compass,
  HeartPulse,
  Landmark,
  Megaphone,
  Scale,
  ShieldCheck,
  Truck,
  Users,
  Wrench,
} from 'lucide-react-native';

interface CategoryIconProps {
  name: string;
  size?: number;
  color: string;
}

export function CategoryIcon({ name, size = 20, color }: CategoryIconProps) {
  switch (name) {
    case 'Landmark':
      return <Landmark size={size} color={color} />;
    case 'Scale':
      return <Scale size={size} color={color} />;
    case 'ShieldCheck':
      return <ShieldCheck size={size} color={color} />;
    case 'Compass':
      return <Compass size={size} color={color} />;
    case 'Wrench':
      return <Wrench size={size} color={color} />;
    case 'Megaphone':
      return <Megaphone size={size} color={color} />;
    case 'HeartPulse':
      return <HeartPulse size={size} color={color} />;
    case 'Building2':
      return <Building2 size={size} color={color} />;
    case 'Truck':
      return <Truck size={size} color={color} />;
    case 'Users':
      return <Users size={size} color={color} />;
    default:
      return <Briefcase size={size} color={color} />;
  }
}
