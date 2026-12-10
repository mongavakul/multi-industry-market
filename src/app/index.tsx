import React from 'react';
import { Image, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Redirect, router } from 'expo-router';
import { ArrowRight, Briefcase, Building2, User } from 'lucide-react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useAppStore } from '@/store/useAppStore';
import { Colors, FontFamily, Radius, Shadows, Spacing } from '@/theme';
import { getImageSource } from '@/utils/images';

export default function RoleSelectScreen() {
  const insets = useSafeAreaInsets();
  const role = useAppStore((s) => s.role);
  const setRole = useAppStore((s) => s.setRole);

  if (role === 'customer') {
    return <Redirect href="/(customer)" />;
  }
  if (role === 'provider') {
    return <Redirect href="/(provider)" />;
  }

  const handleSelect = (chosen: 'customer' | 'provider') => {
    setRole(chosen);
    router.replace(chosen === 'customer' ? '/(customer)' : '/(provider)');
  };

  return (
    <View style={styles.screen}>
      {/* Midnight Navy Hero */}
      <View
        style={[
          styles.heroSection,
          { paddingTop: Math.max(insets.top + Spacing.lg, Spacing.xl) },
        ]}>
        <View style={styles.brandBar}>
          <View style={styles.brandLeft}>
            <View style={styles.logoMark}>
              <Building2 size={18} color={Colors.navy} />
            </View>
            <Text style={styles.brandName}>Meridian</Text>
          </View>
          <View style={styles.marketPill}>
            <Text style={styles.marketPillText}>US NETWORK</Text>
          </View>
        </View>

        <Text style={styles.heroHeadline}>
          Advisory, services &{'\n'}business commerce.
        </Text>
        <Text style={styles.heroBody}>
          Connect with vetted CPAs, architects, engineers, and commercial
          partners across New York, Los Angeles, Chicago, Houston & Miami.
        </Text>

        {/* Overlapping Real Avatar Stack */}
        <View style={styles.trustRow}>
          <View style={styles.avatarStack}>
            {(['pro-1', 'pro-2', 'pro-4', 'pro-5'] as const).map((key, i) => (
              <Image
                key={key}
                source={getImageSource(key)}
                style={[styles.stackAvatar, i > 0 && { marginLeft: -10 }]}
              />
            ))}
          </View>
          <Text style={styles.trustText}>
            15+ vetted industries · 1,100+ US specialists
          </Text>
        </View>
      </View>

      {/* Bottom Workspace Sheet */}
      <ScrollView
        style={styles.sheet}
        contentContainerStyle={[
          styles.sheetContent,
          { paddingBottom: Math.max(insets.bottom + Spacing.xl, Spacing.xl) },
        ]}
        showsVerticalScrollIndicator={false}>
        <Text style={styles.sheetOverline}>SELECT WORKSPACE</Text>
        <Text style={styles.sheetTitle}>How would you like to continue?</Text>

        <View style={styles.optionsList}>
          <Pressable
            onPress={() => handleSelect('customer')}
            style={({ pressed }) => [
              styles.optionCard,
              Shadows.card,
              pressed && styles.cardPressed,
            ]}>
            <View style={styles.optionIconWrap}>
              <User size={21} color={Colors.blueBright} />
            </View>
            <View style={styles.optionBody}>
              <Text style={styles.optionTitle}>Customer & Buyer</Text>
              <Text style={styles.optionDesc}>
                Book vetted professionals, manage appointments, message experts,
                and explore jobs, businesses & gear.
              </Text>
            </View>
            <View style={styles.arrowCircle}>
              <ArrowRight size={17} color={Colors.navy} />
            </View>
          </Pressable>

          <Pressable
            onPress={() => handleSelect('provider')}
            style={({ pressed }) => [
              styles.optionCard,
              Shadows.card,
              pressed && styles.cardPressed,
            ]}>
            <View
              style={[
                styles.optionIconWrap,
                { backgroundColor: Colors.navy },
              ]}>
              <Briefcase size={20} color={Colors.textOnDark} />
            </View>
            <View style={styles.optionBody}>
              <Text style={styles.optionTitle}>Service Provider</Text>
              <Text style={styles.optionDesc}>
                Manage your service catalog, booking pipeline, client CRM,
                notes, follow-ups, and revenue metrics.
              </Text>
            </View>
            <View style={styles.arrowCircle}>
              <ArrowRight size={17} color={Colors.navy} />
            </View>
          </Pressable>
        </View>

        <Text style={styles.footerHint}>
          You can switch seamlessly between workspaces anytime in Profile.
        </Text>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: Colors.navy,
  },
  heroSection: {
    paddingHorizontal: Spacing.lg,
    paddingBottom: Spacing.xl,
  },
  brandBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: Spacing.xl,
  },
  brandLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
  },
  logoMark: {
    width: 34,
    height: 34,
    borderRadius: Radius.sm,
    backgroundColor: Colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  brandName: {
    fontFamily: FontFamily.extrabold,
    fontSize: 20,
    color: Colors.textOnDark,
    letterSpacing: -0.4,
  },
  marketPill: {
    backgroundColor: 'rgba(255,255,255,0.1)',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: Radius.full,
  },
  marketPillText: {
    fontFamily: FontFamily.bold,
    fontSize: 10,
    color: Colors.textOnDarkMuted,
    letterSpacing: 0.8,
  },
  heroHeadline: {
    fontFamily: FontFamily.extrabold,
    fontSize: 30,
    lineHeight: 37,
    color: Colors.textOnDark,
    letterSpacing: -0.8,
  },
  heroBody: {
    fontFamily: FontFamily.regular,
    fontSize: 14,
    lineHeight: 21,
    color: Colors.textOnDarkMuted,
    marginTop: Spacing.md,
  },
  trustRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
    marginTop: Spacing.lg,
  },
  avatarStack: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  stackAvatar: {
    width: 32,
    height: 32,
    borderRadius: Radius.full,
    borderWidth: 2,
    borderColor: Colors.navy,
  },
  trustText: {
    fontFamily: FontFamily.medium,
    fontSize: 12,
    color: Colors.textOnDarkMuted,
    flex: 1,
  },
  sheet: {
    flex: 1,
    backgroundColor: Colors.background,
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
  },
  sheetContent: {
    paddingHorizontal: Spacing.lg,
    paddingTop: Spacing.xl,
  },
  sheetOverline: {
    fontFamily: FontFamily.bold,
    fontSize: 11,
    color: Colors.blueBright,
    letterSpacing: 0.9,
  },
  sheetTitle: {
    fontFamily: FontFamily.bold,
    fontSize: 20,
    color: Colors.text,
    letterSpacing: -0.3,
    marginTop: 4,
    marginBottom: Spacing.lg,
  },
  optionsList: {
    gap: Spacing.md,
  },
  optionCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.surface,
    borderRadius: Radius.xl,
    padding: Spacing.base,
    gap: Spacing.md,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: Colors.border,
  },
  cardPressed: {
    opacity: 0.92,
    transform: [{ scale: 0.99 }],
  },
  optionIconWrap: {
    width: 48,
    height: 48,
    borderRadius: Radius.md,
    backgroundColor: Colors.blueSoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  optionBody: {
    flex: 1,
    gap: 3,
  },
  optionTitle: {
    fontFamily: FontFamily.bold,
    fontSize: 16,
    color: Colors.text,
  },
  optionDesc: {
    fontFamily: FontFamily.regular,
    fontSize: 12,
    lineHeight: 18,
    color: Colors.textSecondary,
  },
  arrowCircle: {
    width: 34,
    height: 34,
    borderRadius: Radius.full,
    backgroundColor: Colors.surfaceSubtle,
    alignItems: 'center',
    justifyContent: 'center',
  },
  footerHint: {
    fontFamily: FontFamily.regular,
    fontSize: 12,
    color: Colors.textMuted,
    textAlign: 'center',
    marginTop: Spacing.xl,
  },
});
