import React from 'react';
import { Image, Pressable, StyleSheet, Text, View } from 'react-native';
import { BadgeCheck, Clock, Heart, MapPin, Star } from 'lucide-react-native';
import { Card } from '@/components/ui/Card';
import { Colors, FontFamily, Radius, Spacing } from '@/theme';
import { Professional } from '@/types';
import { formatCurrency } from '@/utils/format';
import { getImageSource } from '@/utils/images';

interface ProfessionalCardProps {
  professional: Professional;
  isFavorite: boolean;
  onPress: () => void;
  onToggleFavorite: () => void;
  variant?: 'list' | 'compact';
}

export function ProfessionalCard({
  professional,
  isFavorite,
  onPress,
  onToggleFavorite,
  variant = 'list',
}: ProfessionalCardProps) {
  const coverKey = professional.portfolioKeys[0] ?? 'service-office';

  if (variant === 'compact') {
    return (
      <Card onPress={onPress} padded={false} style={styles.compactCard}>
        <View style={styles.compactCoverWrap}>
          <Image
            source={getImageSource(coverKey)}
            style={styles.compactCover}
          />
          <Pressable
            onPress={(e) => {
              e.stopPropagation?.();
              onToggleFavorite();
            }}
            hitSlop={10}
            style={styles.floatingHeart}>
            <Heart
              size={15}
              color={isFavorite ? Colors.danger : Colors.navy}
              fill={isFavorite ? Colors.danger : 'transparent'}
            />
          </Pressable>
          <View style={styles.ratingFloating}>
            <Star size={11} color="#F59E0B" fill="#F59E0B" />
            <Text style={styles.ratingFloatingText}>
              {professional.rating.toFixed(1)}
            </Text>
          </View>
        </View>

        <View style={styles.compactBody}>
          <View style={styles.compactAvatarOverlap}>
            <Image
              source={getImageSource(professional.avatarKey)}
              style={styles.compactAvatar}
            />
          </View>
          <View style={styles.nameRow}>
            <Text style={styles.compactName} numberOfLines={1}>
              {professional.name}
            </Text>
            {professional.verified ? (
              <BadgeCheck size={15} color={Colors.blueBright} />
            ) : null}
          </View>
          <Text style={styles.designation} numberOfLines={1}>
            {professional.designation}
          </Text>
          <Text style={styles.companyCaption} numberOfLines={1}>
            {professional.company} · {professional.location.split(',')[0]}
          </Text>

          <View style={styles.compactFooter}>
            <Text style={styles.categoryLabel} numberOfLines={1}>
              {professional.categoryName}
            </Text>
            <Text style={styles.priceText}>
              {formatCurrency(professional.startingPrice)}
              <Text style={styles.priceUnit}>+</Text>
            </Text>
          </View>
        </View>
      </Card>
    );
  }

  return (
    <Card onPress={onPress} padded={false} style={styles.listCard}>
      {/* Editorial Top Banner */}
      <View style={styles.listBannerWrap}>
        <Image source={getImageSource(coverKey)} style={styles.listBanner} />
        <View style={styles.bannerTopBar}>
          <View style={styles.catPillOverlay}>
            <Text style={styles.catPillOverlayText}>
              {professional.categoryName}
            </Text>
          </View>
          <Pressable
            onPress={(e) => {
              e.stopPropagation?.();
              onToggleFavorite();
            }}
            hitSlop={10}
            style={styles.floatingHeart}>
            <Heart
              size={16}
              color={isFavorite ? Colors.danger : Colors.navy}
              fill={isFavorite ? Colors.danger : 'transparent'}
            />
          </Pressable>
        </View>
      </View>

      <View style={styles.listContent}>
        <View style={styles.listHeaderRow}>
          <Image
            source={getImageSource(professional.avatarKey)}
            style={styles.listAvatar}
          />
          <View style={styles.listInfo}>
            <View style={styles.nameRow}>
              <Text style={styles.listName} numberOfLines={1}>
                {professional.name}
              </Text>
              {professional.verified ? (
                <BadgeCheck size={16} color={Colors.blueBright} />
              ) : null}
            </View>
            <Text style={styles.designation} numberOfLines={1}>
              {professional.designation} · {professional.company}
            </Text>
          </View>
          <View style={styles.scoreBadge}>
            <Star size={12} color="#F59E0B" fill="#F59E0B" />
            <Text style={styles.scoreText}>
              {professional.rating.toFixed(1)}
            </Text>
            <Text style={styles.reviewCountText}>
              ({professional.reviewCount})
            </Text>
          </View>
        </View>

        <Text style={styles.aboutSnippet} numberOfLines={2}>
          {professional.about}
        </Text>

        <View style={styles.listFooter}>
          <View style={styles.footerMetaLeft}>
            <View style={styles.metaItem}>
              <MapPin size={13} color={Colors.textMuted} />
              <Text style={styles.metaText}>{professional.location}</Text>
            </View>
            <View style={styles.metaItem}>
              <Clock size={13} color={Colors.textMuted} />
              <Text style={styles.metaText}>{professional.responseTime}</Text>
            </View>
          </View>
          <View style={styles.priceWrap}>
            <Text style={styles.priceLabel}>From </Text>
            <Text style={styles.priceText}>
              {formatCurrency(professional.startingPrice)}
            </Text>
          </View>
        </View>
      </View>
    </Card>
  );
}

const styles = StyleSheet.create({
  compactCard: {
    width: 238,
    marginRight: Spacing.md,
    overflow: 'hidden',
  },
  compactCoverWrap: {
    height: 92,
    position: 'relative',
    backgroundColor: Colors.surfaceSubtle,
  },
  compactCover: {
    width: '100%',
    height: '100%',
  },
  floatingHeart: {
    position: 'absolute',
    top: 10,
    right: 10,
    width: 30,
    height: 30,
    borderRadius: Radius.full,
    backgroundColor: 'rgba(255,255,255,0.92)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  ratingFloating: {
    position: 'absolute',
    bottom: 8,
    right: 10,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    backgroundColor: 'rgba(10, 25, 47, 0.82)',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: Radius.full,
  },
  ratingFloatingText: {
    fontFamily: FontFamily.bold,
    fontSize: 11,
    color: Colors.textOnDark,
    fontVariant: ['tabular-nums'],
  },
  compactBody: {
    paddingHorizontal: Spacing.md,
    paddingBottom: Spacing.md,
    paddingTop: 26,
    position: 'relative',
  },
  compactAvatarOverlap: {
    position: 'absolute',
    top: -24,
    left: Spacing.md,
    borderRadius: Radius.full,
    borderWidth: 2.5,
    borderColor: Colors.surface,
    backgroundColor: Colors.surface,
  },
  compactAvatar: {
    width: 44,
    height: 44,
    borderRadius: Radius.full,
  },
  compactName: {
    fontFamily: FontFamily.bold,
    fontSize: 14,
    color: Colors.text,
    flexShrink: 1,
  },
  companyCaption: {
    fontFamily: FontFamily.medium,
    fontSize: 11,
    color: Colors.textMuted,
    marginTop: 2,
  },
  compactFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: Spacing.md,
    paddingTop: Spacing.sm,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: Colors.border,
  },
  categoryLabel: {
    fontFamily: FontFamily.semibold,
    fontSize: 11,
    color: Colors.blue,
    flex: 1,
    marginRight: 6,
  },
  listCard: {
    marginBottom: Spacing.base,
    overflow: 'hidden',
  },
  listBannerWrap: {
    height: 112,
    position: 'relative',
    backgroundColor: Colors.surfaceSubtle,
  },
  listBanner: {
    width: '100%',
    height: '100%',
  },
  bannerTopBar: {
    position: 'absolute',
    top: 10,
    left: 12,
    right: 12,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  catPillOverlay: {
    backgroundColor: 'rgba(10, 25, 47, 0.78)',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: Radius.full,
  },
  catPillOverlayText: {
    fontFamily: FontFamily.semibold,
    fontSize: 11,
    color: Colors.textOnDark,
  },
  listContent: {
    padding: Spacing.base,
    gap: Spacing.sm,
  },
  listHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
  },
  listAvatar: {
    width: 46,
    height: 46,
    borderRadius: Radius.full,
    backgroundColor: Colors.surfaceSubtle,
  },
  listInfo: {
    flex: 1,
  },
  listName: {
    fontFamily: FontFamily.bold,
    fontSize: 15,
    color: Colors.text,
    flexShrink: 1,
  },
  nameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  designation: {
    fontFamily: FontFamily.medium,
    fontSize: 12,
    color: Colors.textSecondary,
    marginTop: 1,
  },
  scoreBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    backgroundColor: Colors.surfaceSubtle,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: Radius.sm,
  },
  scoreText: {
    fontFamily: FontFamily.bold,
    fontSize: 12,
    color: Colors.text,
    fontVariant: ['tabular-nums'],
  },
  reviewCountText: {
    fontFamily: FontFamily.medium,
    fontSize: 11,
    color: Colors.textMuted,
    fontVariant: ['tabular-nums'],
  },
  aboutSnippet: {
    fontFamily: FontFamily.regular,
    fontSize: 13,
    color: Colors.textSecondary,
    lineHeight: 19,
  },
  listFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: Spacing.sm,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: Colors.border,
  },
  footerMetaLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
  },
  metaItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  metaText: {
    fontFamily: FontFamily.medium,
    fontSize: 12,
    color: Colors.textMuted,
  },
  priceWrap: {
    flexDirection: 'row',
    alignItems: 'baseline',
  },
  priceLabel: {
    fontFamily: FontFamily.medium,
    fontSize: 11,
    color: Colors.textMuted,
  },
  priceText: {
    fontFamily: FontFamily.extrabold,
    fontSize: 15,
    color: Colors.navy,
    fontVariant: ['tabular-nums'],
  },
  priceUnit: {
    fontFamily: FontFamily.semibold,
    fontSize: 12,
    color: Colors.textMuted,
  },
});
