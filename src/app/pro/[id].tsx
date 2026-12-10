import React, { useEffect, useMemo } from 'react';
import {
  Alert,
  Image,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import {
  ArrowLeft,
  BadgeCheck,
  Calendar,
  Clock,
  Heart,
  MapPin,
  MessageSquare,
  Phone,
  Star,
} from 'lucide-react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { useAppStore } from '@/store/useAppStore';
import { Colors, FontFamily, Radius, Shadows, Spacing } from '@/theme';
import { formatCurrency, formatDuration } from '@/utils/format';
import { getImageSource } from '@/utils/images';

export default function ProfessionalProfileScreen() {
  const insets = useSafeAreaInsets();
  const { id } = useLocalSearchParams<{ id: string }>();

  const professionals = useAppStore((s) => s.professionals);
  const services = useAppStore((s) => s.services);
  const favoriteProIds = useAppStore((s) => s.favoriteProIds);
  const toggleFavoritePro = useAppStore((s) => s.toggleFavoritePro);
  const markRecentlyViewed = useAppStore((s) => s.markRecentlyViewed);
  const ensureConversationWith = useAppStore((s) => s.ensureConversationWith);

  const pro = useMemo(
    () => professionals.find((p) => p.id === id),
    [professionals, id]
  );

  const proServices = useMemo(
    () => services.filter((s) => s.providerId === id && s.active),
    [services, id]
  );

  const isFavorite = pro ? favoriteProIds.includes(pro.id) : false;

  const proId = pro?.id;
  useEffect(() => {
    if (proId) {
      markRecentlyViewed(proId);
    }
  }, [proId, markRecentlyViewed]);

  if (!pro) {
    return (
      <View style={styles.missing}>
        <Text style={styles.missingText}>Professional profile not found.</Text>
      </View>
    );
  }

  const coverKey = pro.portfolioKeys[0] ?? 'service-office';

  const handleMessage = () => {
    const convId = ensureConversationWith({
      participantId: pro.id,
      participantName: pro.name,
      participantRoleLabel: `${pro.designation} · ${pro.location}`,
      participantAvatarKey: pro.avatarKey,
      roleContext: 'customer',
    });
    router.push(`/chat/${convId}`);
  };

  const handleContact = () => {
    Alert.alert(
      pro.company,
      `${pro.name}\nOffice: (212) 555-0190\nLocation: ${pro.location}\nTypical Response: ${pro.responseTime}`,
      [
        { text: 'Send Message', onPress: handleMessage },
        { text: 'Close', style: 'cancel' },
      ]
    );
  };

  return (
    <View style={styles.screen}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}>
        {/* Full-Bleed Editorial Cover Photo */}
        <View style={styles.heroWrap}>
          <Image source={getImageSource(coverKey)} style={styles.coverPhoto} />
          <View
            style={[
              styles.floatingBar,
              { top: Math.max(insets.top + 8, Spacing.base) },
            ]}>
            <Pressable
              onPress={() => router.back()}
              style={({ pressed }) => [styles.glassBtn, pressed && styles.pressed]}>
              <ArrowLeft size={19} color={Colors.navy} />
            </Pressable>
            <Pressable
              onPress={() => toggleFavoritePro(pro.id)}
              style={({ pressed }) => [styles.glassBtn, pressed && styles.pressed]}>
              <Heart
                size={19}
                color={isFavorite ? Colors.danger : Colors.navy}
                fill={isFavorite ? Colors.danger : 'transparent'}
              />
            </Pressable>
          </View>
        </View>

        {/* Overlapping Profile Summary Sheet */}
        <View style={styles.profileSheet}>
          <View style={styles.avatarOverlap}>
            <Image
              source={getImageSource(pro.avatarKey)}
              style={styles.avatar}
            />
          </View>

          <View style={styles.headerBlock}>
            <View style={styles.catRow}>
              <Badge label={pro.categoryName} variant="primary" />
              {pro.verified ? (
                <Badge
                  label="Verified Specialist"
                  variant="success"
                  icon={<BadgeCheck size={12} color={Colors.success} />}
                />
              ) : null}
            </View>

            <Text style={styles.name}>{pro.name}</Text>
            <Text style={styles.designation}>
              {pro.designation} · {pro.company}
            </Text>

            <View style={styles.locLine}>
              <MapPin size={13} color={Colors.textMuted} />
              <Text style={styles.locText}>{pro.location}</Text>
              <Text style={styles.dotSep}>·</Text>
              <Clock size={13} color={Colors.textMuted} />
              <Text style={styles.locText}>Replies {pro.responseTime}</Text>
            </View>
          </View>

          {/* Clean Hairline Metrics Row */}
          <View style={styles.metricsStrip}>
            <View style={styles.metricCol}>
              <View style={styles.ratingInline}>
                <Star size={14} color="#F59E0B" fill="#F59E0B" />
                <Text style={styles.metricVal}>{pro.rating.toFixed(1)}</Text>
              </View>
              <Text style={styles.metricLbl}>{pro.reviewCount} reviews</Text>
            </View>
            <View style={styles.metricDivider} />
            <View style={styles.metricCol}>
              <Text style={styles.metricVal}>{pro.yearsExperience} yrs</Text>
              <Text style={styles.metricLbl}>Experience</Text>
            </View>
            <View style={styles.metricDivider} />
            <View style={styles.metricCol}>
              <Text style={styles.metricVal}>{pro.completedProjects}+</Text>
              <Text style={styles.metricLbl}>Completed</Text>
            </View>
          </View>

          {/* Direct Contact Actions */}
          <View style={styles.actionsRow}>
            <Button
              title="Message"
              variant="subtle"
              size="md"
              icon={<MessageSquare size={16} color={Colors.blue} />}
              onPress={handleMessage}
              style={{ flex: 1 }}
            />
            <Button
              title="Contact"
              variant="outline"
              size="md"
              icon={<Phone size={16} color={Colors.navy} />}
              onPress={handleContact}
              style={{ flex: 1 }}
            />
          </View>
        </View>

        {/* Main Content Sections */}
        <View style={styles.bodySections}>
          {/* About & Expertise */}
          <View style={styles.block}>
            <Text style={styles.sectionTitle}>Overview</Text>
            <Text style={styles.aboutText}>{pro.about}</Text>
            <View style={styles.skillsWrap}>
              {pro.skills.map((skill) => (
                <View key={skill} style={styles.skillPill}>
                  <Text style={styles.skillText}>{skill}</Text>
                </View>
              ))}
            </View>
          </View>

          {/* Availability */}
          <View style={styles.block}>
            <Text style={styles.sectionTitle}>Schedule & Availability</Text>
            <Card variant="flat" style={styles.availCard}>
              {pro.availability.map((slot) => (
                <View key={slot} style={styles.availRow}>
                  <Calendar size={15} color={Colors.blueBright} />
                  <Text style={styles.availText}>{slot}</Text>
                </View>
              ))}
            </Card>
          </View>

          {/* Portfolio Gallery */}
          {pro.portfolioKeys.length > 0 ? (
            <View style={styles.block}>
              <Text style={styles.sectionTitle}>Practice & Work Showcase</Text>
              <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                {pro.portfolioKeys.map((imgKey, idx) => (
                  <Image
                    key={`${imgKey}-${idx}`}
                    source={getImageSource(imgKey)}
                    style={styles.portfolioImg}
                  />
                ))}
              </ScrollView>
            </View>
          ) : null}

          {/* Services & Pricing */}
          <View style={styles.block}>
            <Text style={styles.sectionTitle}>
              Services ({proServices.length})
            </Text>
            <Card padded={false} style={styles.servicesCard}>
              {proServices.length === 0 ? (
                <View style={styles.emptySrv}>
                  <Text style={styles.aboutText}>
                    Custom advisory consultations available starting at{' '}
                    {formatCurrency(pro.startingPrice)}.
                  </Text>
                </View>
              ) : (
                proServices.map((srv, idx) => (
                  <Pressable
                    key={srv.id}
                    onPress={() =>
                      router.push({
                        pathname: '/booking/[proId]',
                        params: { proId: pro.id, serviceId: srv.id },
                      })
                    }
                    style={({ pressed }) => [
                      styles.srvRow,
                      idx < proServices.length - 1 && styles.srvDivider,
                      pressed && styles.rowPressed,
                    ]}>
                    <View style={{ flex: 1, gap: 4 }}>
                      <Text style={styles.srvTitle}>{srv.title}</Text>
                      <Text style={styles.srvDesc} numberOfLines={2}>
                        {srv.description}
                      </Text>
                      <Text style={styles.srvMeta}>
                        {formatDuration(srv.durationMinutes)} · {srv.bookingsCount}{' '}
                        completed
                      </Text>
                    </View>
                    <View style={styles.srvRight}>
                      <Text style={styles.srvPrice}>
                        {formatCurrency(srv.price)}
                      </Text>
                      <View style={styles.bookPill}>
                        <Text style={styles.bookPillText}>Book</Text>
                      </View>
                    </View>
                  </Pressable>
                ))
              )}
            </Card>
          </View>

          {/* Reviews */}
          <View style={styles.block}>
            <Text style={styles.sectionTitle}>
              Client Feedback ({pro.reviewCount})
            </Text>
            {pro.reviews.length > 0 ? (
              pro.reviews.map((rev) => (
                <Card key={rev.id} style={styles.reviewCard}>
                  <View style={styles.revTop}>
                    <View>
                      <Text style={styles.revAuthor}>{rev.author}</Text>
                      <Text style={styles.revCompany}>{rev.company}</Text>
                    </View>
                    <View style={styles.revScore}>
                      <Star size={12} color="#F59E0B" fill="#F59E0B" />
                      <Text style={styles.revScoreText}>
                        {rev.rating.toFixed(1)}
                      </Text>
                    </View>
                  </View>
                  <Text style={styles.revComment}>{rev.comment}</Text>
                  <Text style={styles.revDate}>{rev.date}</Text>
                </Card>
              ))
            ) : (
              <Card>
                <Text style={styles.aboutText}>
                  Rated {pro.rating.toFixed(1)} out of 5 across {pro.reviewCount}{' '}
                  verified US client engagements.
                </Text>
              </Card>
            )}
          </View>
        </View>
      </ScrollView>

      {/* Sticky Footer */}
      <View
        style={[
          styles.stickyFooter,
          Shadows.elevated,
          { paddingBottom: Math.max(insets.bottom, Spacing.base) },
        ]}>
        <View>
          <Text style={styles.footerLabel}>Starting rate</Text>
          <Text style={styles.footerPrice}>
            {formatCurrency(pro.startingPrice)}
          </Text>
        </View>
        <Button
          title="Book Consultation"
          variant="navy"
          size="lg"
          onPress={() =>
            router.push({
              pathname: '/booking/[proId]',
              params: { proId: pro.id, serviceId: proServices[0]?.id },
            })
          }
          style={{ flex: 1 }}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  missing: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  missingText: {
    fontFamily: FontFamily.medium,
    fontSize: 15,
    color: Colors.textMuted,
  },
  scrollContent: {
    paddingBottom: 112,
  },
  heroWrap: {
    height: 190,
    position: 'relative',
    backgroundColor: Colors.navy,
  },
  coverPhoto: {
    width: '100%',
    height: '100%',
  },
  floatingBar: {
    position: 'absolute',
    left: Spacing.base,
    right: Spacing.base,
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  glassBtn: {
    width: 40,
    height: 40,
    borderRadius: Radius.full,
    backgroundColor: 'rgba(255,255,255,0.92)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  pressed: {
    opacity: 0.85,
  },
  profileSheet: {
    backgroundColor: Colors.surface,
    paddingHorizontal: Spacing.base,
    paddingTop: 50,
    paddingBottom: Spacing.lg,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: Colors.border,
    position: 'relative',
  },
  avatarOverlap: {
    position: 'absolute',
    top: -42,
    left: Spacing.base,
    borderRadius: Radius.full,
    borderWidth: 4,
    borderColor: Colors.surface,
    backgroundColor: Colors.surface,
  },
  avatar: {
    width: 80,
    height: 80,
    borderRadius: Radius.full,
  },
  headerBlock: {
    gap: 4,
  },
  catRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
    marginBottom: 4,
  },
  name: {
    fontFamily: FontFamily.extrabold,
    fontSize: 22,
    color: Colors.text,
    letterSpacing: -0.4,
  },
  designation: {
    fontFamily: FontFamily.semibold,
    fontSize: 14,
    color: Colors.textSecondary,
  },
  locLine: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 5,
    marginTop: 4,
  },
  locText: {
    fontFamily: FontFamily.medium,
    fontSize: 12,
    color: Colors.textMuted,
  },
  dotSep: {
    color: Colors.textLight,
  },
  metricsStrip: {
    flexDirection: 'row',
    paddingVertical: Spacing.md,
    marginTop: Spacing.base,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderColor: Colors.border,
  },
  metricCol: {
    flex: 1,
    alignItems: 'center',
  },
  ratingInline: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  metricVal: {
    fontFamily: FontFamily.extrabold,
    fontSize: 16,
    color: Colors.navy,
    fontVariant: ['tabular-nums'],
  },
  metricLbl: {
    fontFamily: FontFamily.medium,
    fontSize: 11,
    color: Colors.textMuted,
    marginTop: 2,
  },
  metricDivider: {
    width: StyleSheet.hairlineWidth,
    backgroundColor: Colors.border,
  },
  actionsRow: {
    flexDirection: 'row',
    gap: Spacing.sm,
    marginTop: Spacing.base,
  },
  bodySections: {
    padding: Spacing.base,
    gap: Spacing.xl,
  },
  block: {
    gap: Spacing.sm,
  },
  sectionTitle: {
    fontFamily: FontFamily.bold,
    fontSize: 16,
    color: Colors.text,
    letterSpacing: -0.2,
  },
  aboutText: {
    fontFamily: FontFamily.regular,
    fontSize: 14,
    lineHeight: 21,
    color: Colors.textSecondary,
  },
  skillsWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
    marginTop: 4,
  },
  skillPill: {
    backgroundColor: Colors.surface,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: Colors.border,
    paddingHorizontal: 11,
    paddingVertical: 6,
    borderRadius: Radius.full,
  },
  skillText: {
    fontFamily: FontFamily.semibold,
    fontSize: 12,
    color: Colors.navy,
  },
  availCard: {
    gap: Spacing.sm,
  },
  availRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
  },
  availText: {
    fontFamily: FontFamily.medium,
    fontSize: 13,
    color: Colors.text,
  },
  portfolioImg: {
    width: 240,
    height: 148,
    borderRadius: Radius.lg,
    marginRight: Spacing.md,
    backgroundColor: Colors.surfaceSubtle,
  },
  servicesCard: {
    overflow: 'hidden',
  },
  emptySrv: {
    padding: Spacing.base,
  },
  srvRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: Spacing.base,
    gap: Spacing.md,
  },
  srvDivider: {
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: Colors.border,
  },
  rowPressed: {
    backgroundColor: Colors.surfaceSubtle,
  },
  srvTitle: {
    fontFamily: FontFamily.bold,
    fontSize: 14,
    color: Colors.text,
  },
  srvDesc: {
    fontFamily: FontFamily.regular,
    fontSize: 12,
    lineHeight: 17,
    color: Colors.textSecondary,
  },
  srvMeta: {
    fontFamily: FontFamily.medium,
    fontSize: 11,
    color: Colors.textMuted,
  },
  srvRight: {
    alignItems: 'flex-end',
    gap: 6,
  },
  srvPrice: {
    fontFamily: FontFamily.extrabold,
    fontSize: 16,
    color: Colors.navy,
    fontVariant: ['tabular-nums'],
  },
  bookPill: {
    backgroundColor: Colors.blueSoft,
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: Radius.full,
  },
  bookPillText: {
    fontFamily: FontFamily.bold,
    fontSize: 12,
    color: Colors.blue,
  },
  reviewCard: {
    gap: 6,
    marginBottom: Spacing.xs,
  },
  revTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  revAuthor: {
    fontFamily: FontFamily.bold,
    fontSize: 14,
    color: Colors.text,
  },
  revCompany: {
    fontFamily: FontFamily.medium,
    fontSize: 12,
    color: Colors.textMuted,
  },
  revScore: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: Colors.surfaceSubtle,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: Radius.sm,
  },
  revScoreText: {
    fontFamily: FontFamily.bold,
    fontSize: 12,
    color: Colors.text,
  },
  revComment: {
    fontFamily: FontFamily.regular,
    fontSize: 13,
    lineHeight: 19,
    color: Colors.textSecondary,
  },
  revDate: {
    fontFamily: FontFamily.medium,
    fontSize: 11,
    color: Colors.textLight,
  },
  stickyFooter: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: Colors.surface,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: Colors.border,
    paddingHorizontal: Spacing.base,
    paddingTop: Spacing.md,
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.base,
  },
  footerLabel: {
    fontFamily: FontFamily.medium,
    fontSize: 11,
    color: Colors.textMuted,
  },
  footerPrice: {
    fontFamily: FontFamily.extrabold,
    fontSize: 20,
    color: Colors.navy,
    fontVariant: ['tabular-nums'],
  },
});
