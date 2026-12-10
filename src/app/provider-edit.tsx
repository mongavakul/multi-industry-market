import React, { useMemo, useState } from 'react';
import {
  Alert,
  Image,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { router } from 'expo-router';
import { Check, Plus, X } from 'lucide-react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { ScreenHeader } from '@/components/ui/ScreenHeader';
import { ACTIVE_PROVIDER_ID_CONST, useAppStore } from '@/store/useAppStore';
import { Colors, Radius, Spacing, Typography } from '@/theme';
import { ImageKey, USLocation } from '@/types';
import { getImageSource } from '@/utils/images';

const US_CITIES: Exclude<USLocation, 'All Locations'>[] = [
  'New York, NY',
  'Los Angeles, CA',
  'Chicago, IL',
  'Houston, TX',
  'Miami, FL',
];

const AVATAR_PRESETS: ImageKey[] = ['pro-1', 'pro-3', 'pro-5', 'pro-7'];
const PORTFOLIO_PRESETS: { key: ImageKey; label: string }[] = [
  { key: 'service-office', label: 'Manhattan Office' },
  { key: 'service-tech', label: 'Analytics Workspace' },
  { key: 'service-arch', label: 'Studio Lobby' },
  { key: 'service-wellness', label: 'Executive Suite' },
];

export default function ProviderEditProfileScreen() {
  const insets = useSafeAreaInsets();
  const professionals = useAppStore((s) => s.professionals);
  const categories = useAppStore((s) => s.categories);
  const updateMyProviderProfile = useAppStore((s) => s.updateMyProviderProfile);

  const me = useMemo(
    () =>
      professionals.find((p) => p.id === ACTIVE_PROVIDER_ID_CONST) ??
      professionals[0],
    [professionals]
  );

  const [name, setName] = useState(me.name);
  const [designation, setDesignation] = useState(me.designation);
  const [company, setCompany] = useState(me.company);
  const [categoryId, setCategoryId] = useState(me.categoryId);
  const [location, setLocation] = useState(me.location);
  const [about, setAbout] = useState(me.about);
  const [skills, setSkills] = useState<string[]>(me.skills);
  const [newSkill, setNewSkill] = useState('');
  const [avatarKey, setAvatarKey] = useState<ImageKey>(me.avatarKey);
  const [portfolioKeys, setPortfolioKeys] = useState<ImageKey[]>(me.portfolioKeys);

  const handleAddSkill = () => {
    const clean = newSkill.trim();
    if (!clean) return;
    if (!skills.includes(clean)) {
      setSkills((prev) => [...prev, clean]);
    }
    setNewSkill('');
  };

  const togglePortfolio = (key: ImageKey) => {
    setPortfolioKeys((prev) =>
      prev.includes(key) ? prev.filter((k) => k !== key) : [...prev, key]
    );
  };

  const handleSave = () => {
    const cat = categories.find((c) => c.id === categoryId);
    updateMyProviderProfile({
      name: name.trim() || me.name,
      designation: designation.trim() || me.designation,
      company: company.trim() || me.company,
      categoryId,
      categoryName: cat?.name ?? me.categoryName,
      location,
      about: about.trim() || me.about,
      skills,
      avatarKey,
      portfolioKeys,
    });
    Alert.alert('Profile Updated', 'Your professional profile changes are saved locally.', [
      { text: 'Done', onPress: () => router.back() },
    ]);
  };

  return (
    <View style={styles.screen}>
      <ScreenHeader
        title="Manage Provider Profile"
        subtitle="Public marketplace listing & credentials"
        showBack
      />

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[
          styles.content,
          { paddingBottom: Math.max(insets.bottom + 90, 100) },
        ]}>
        {/* Avatar Selector */}
        <Card style={styles.card}>
          <Text style={styles.sectionTitle}>Profile Photograph</Text>
          <View style={styles.avatarRow}>
            {AVATAR_PRESETS.map((key) => {
              const selected = avatarKey === key;
              return (
                <Pressable
                  key={key}
                  onPress={() => setAvatarKey(key)}
                  style={[
                    styles.avatarOption,
                    selected && styles.avatarOptionActive,
                  ]}>
                  <Image
                    source={getImageSource(key)}
                    style={styles.avatarImg}
                  />
                  {selected ? (
                    <View style={styles.avatarCheck}>
                      <Check size={12} color={Colors.textOnDark} />
                    </View>
                  ) : null}
                </Pressable>
              );
            })}
          </View>
        </Card>

        {/* Core Details */}
        <Card style={styles.card}>
          <Text style={styles.sectionTitle}>Business Information</Text>
          <Text style={styles.label}>Display Name</Text>
          <TextInput
            value={name}
            onChangeText={setName}
            style={styles.input}
            placeholder="Full name & credentials"
          />

          <Text style={styles.label}>Designation / Headline</Text>
          <TextInput
            value={designation}
            onChangeText={setDesignation}
            style={styles.input}
            placeholder="e.g., Fractional CFO & Tax Strategist"
          />

          <Text style={styles.label}>Practice / Company Name</Text>
          <TextInput
            value={company}
            onChangeText={setCompany}
            style={styles.input}
            placeholder="Company name"
          />

          <Text style={styles.label}>About & Value Proposition</Text>
          <TextInput
            value={about}
            onChangeText={setAbout}
            style={[styles.input, styles.textArea]}
            multiline
            placeholder="Describe your expertise and ideal clients..."
          />
        </Card>

        {/* Industry & Location */}
        <Card style={styles.card}>
          <Text style={styles.sectionTitle}>Industry Category</Text>
          <View style={styles.wrapRow}>
            {categories.slice(0, 6).map((cat) => {
              const active = categoryId === cat.id;
              return (
                <Pressable
                  key={cat.id}
                  onPress={() => setCategoryId(cat.id)}
                  style={[styles.chip, active && styles.chipActive]}>
                  <Text style={[styles.chipText, active && styles.chipTextActive]}>
                    {cat.name}
                  </Text>
                </Pressable>
              );
            })}
          </View>

          <Text style={[styles.sectionTitle, { marginTop: Spacing.md }]}>
            Primary US Market
          </Text>
          <View style={styles.wrapRow}>
            {US_CITIES.map((city) => {
              const active = location === city;
              return (
                <Pressable
                  key={city}
                  onPress={() => setLocation(city)}
                  style={[styles.chip, active && styles.chipActive]}>
                  <Text style={[styles.chipText, active && styles.chipTextActive]}>
                    {city}
                  </Text>
                </Pressable>
              );
            })}
          </View>
        </Card>

        {/* Skills & Expertise */}
        <Card style={styles.card}>
          <Text style={styles.sectionTitle}>Skills & Expertise</Text>
          <View style={styles.addSkillRow}>
            <TextInput
              value={newSkill}
              onChangeText={setNewSkill}
              placeholder="Add skill (e.g., M&A Due Diligence)"
              placeholderTextColor={Colors.textLight}
              style={[styles.input, { flex: 1 }]}
              onSubmitEditing={handleAddSkill}
            />
            <Button
              title="Add"
              size="sm"
              variant="primary"
              icon={<Plus size={15} color={Colors.textOnDark} />}
              onPress={handleAddSkill}
            />
          </View>
          <View style={styles.wrapRow}>
            {skills.map((skill) => (
              <Pressable
                key={skill}
                onPress={() =>
                  setSkills((prev) => prev.filter((s) => s !== skill))
                }
                style={styles.skillTag}>
                <Text style={styles.skillTagText}>{skill}</Text>
                <X size={13} color={Colors.navy} />
              </Pressable>
            ))}
          </View>
        </Card>

        {/* Portfolio Gallery */}
        <Card style={styles.card}>
          <Text style={styles.sectionTitle}>Portfolio Showcase</Text>
          <Text style={styles.helperText}>
            Tap images to include or remove them from your public profile gallery.
          </Text>
          <View style={styles.portfolioGrid}>
            {PORTFOLIO_PRESETS.map((item) => {
              const active = portfolioKeys.includes(item.key);
              return (
                <Pressable
                  key={item.key}
                  onPress={() => togglePortfolio(item.key)}
                  style={[
                    styles.portfolioTile,
                    active && styles.portfolioTileActive,
                  ]}>
                  <Image
                    source={getImageSource(item.key)}
                    style={styles.portfolioImg}
                  />
                  <Text style={styles.portfolioLabel} numberOfLines={1}>
                    {item.label}
                  </Text>
                </Pressable>
              );
            })}
          </View>
        </Card>
      </ScrollView>

      <View
        style={[
          styles.footer,
          { paddingBottom: Math.max(insets.bottom, Spacing.base) },
        ]}>
        <Button
          title="Save Profile Changes"
          variant="navy"
          size="lg"
          fullWidth
          onPress={handleSave}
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
  content: {
    padding: Spacing.base,
    gap: Spacing.base,
  },
  card: {
    gap: Spacing.sm,
  },
  sectionTitle: {
    ...Typography.h3,
  },
  helperText: {
    ...Typography.caption,
  },
  avatarRow: {
    flexDirection: 'row',
    gap: Spacing.md,
    marginTop: 4,
  },
  avatarOption: {
    borderRadius: Radius.full,
    padding: 3,
    borderWidth: 2,
    borderColor: 'transparent',
  },
  avatarOptionActive: {
    borderColor: Colors.blue,
  },
  avatarImg: {
    width: 58,
    height: 58,
    borderRadius: Radius.full,
  },
  avatarCheck: {
    position: 'absolute',
    right: 0,
    bottom: 0,
    width: 20,
    height: 20,
    borderRadius: Radius.full,
    backgroundColor: Colors.blue,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: Colors.surface,
  },
  label: {
    fontSize: 12,
    fontWeight: '700',
    color: Colors.navy,
    marginTop: 6,
  },
  input: {
    backgroundColor: Colors.surfaceSubtle,
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: Radius.md,
    paddingHorizontal: Spacing.md,
    paddingVertical: 10,
    fontSize: 14,
    color: Colors.text,
  },
  textArea: {
    minHeight: 90,
    textAlignVertical: 'top',
  },
  wrapRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.xs,
    marginTop: 4,
  },
  chip: {
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: Radius.full,
    backgroundColor: Colors.surfaceSubtle,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  chipActive: {
    backgroundColor: Colors.navy,
    borderColor: Colors.navy,
  },
  chipText: {
    fontSize: 12,
    fontWeight: '600',
    color: Colors.textSecondary,
  },
  chipTextActive: {
    color: Colors.textOnDark,
  },
  addSkillRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
  },
  skillTag: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: Colors.blueSoft,
    borderColor: Colors.blueBorder,
    borderWidth: 1,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: Radius.full,
  },
  skillTagText: {
    fontSize: 12,
    fontWeight: '600',
    color: Colors.navy,
  },
  portfolioGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    rowGap: Spacing.sm,
    marginTop: 4,
  },
  portfolioTile: {
    width: '48.5%',
    borderRadius: Radius.md,
    borderWidth: 2,
    borderColor: Colors.border,
    overflow: 'hidden',
    backgroundColor: Colors.surfaceSubtle,
  },
  portfolioTileActive: {
    borderColor: Colors.blue,
  },
  portfolioImg: {
    width: '100%',
    height: 92,
  },
  portfolioLabel: {
    fontSize: 12,
    fontWeight: '600',
    color: Colors.text,
    padding: 8,
  },
  footer: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: Colors.surface,
    borderTopWidth: 1,
    borderTopColor: Colors.border,
    paddingHorizontal: Spacing.base,
    paddingTop: Spacing.md,
  },
});
