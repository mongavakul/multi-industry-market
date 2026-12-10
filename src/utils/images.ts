import { ImageSourcePropType } from 'react-native';
import { ImageKey } from '@/types';

export const IMAGE_ASSETS: Record<ImageKey, ImageSourcePropType> = {
  'pro-1': require('../../assets/images/mock/pro-1.jpg'),
  'pro-2': require('../../assets/images/mock/pro-2.jpg'),
  'pro-3': require('../../assets/images/mock/pro-3.jpg'),
  'pro-4': require('../../assets/images/mock/pro-4.jpg'),
  'pro-5': require('../../assets/images/mock/pro-5.jpg'),
  'pro-6': require('../../assets/images/mock/pro-6.jpg'),
  'pro-7': require('../../assets/images/mock/pro-7.jpg'),
  'pro-8': require('../../assets/images/mock/pro-8.jpg'),
  'service-office': require('../../assets/images/mock/service-office.jpg'),
  'service-arch': require('../../assets/images/mock/service-arch.jpg'),
  'service-tech': require('../../assets/images/mock/service-tech.jpg'),
  'service-wellness': require('../../assets/images/mock/service-wellness.jpg'),
  'equip-1': require('../../assets/images/mock/equip-1.jpg'),
  'equip-2': require('../../assets/images/mock/service-tech.jpg'),
  'equip-3': require('../../assets/images/mock/service-wellness.jpg'),
  'equip-4': require('../../assets/images/mock/service-arch.jpg'),
};

export function getImageSource(key: ImageKey): ImageSourcePropType {
  return IMAGE_ASSETS[key] ?? IMAGE_ASSETS['service-office'];
}
