import React, { useMemo, useState } from 'react';
import {
  FlatList,
  Image,
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import {
  CheckCircle2,
  Clock,
  GraduationCap,
  Star,
  Users,
  X,
} from 'lucide-react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { EmptyState } from '@/components/ui/EmptyState';
import { SearchBar } from '@/components/ui/SearchBar';
import { useAppStore } from '@/store/useAppStore';
import { Colors, Radius, Spacing, Typography } from '@/theme';
import { EducationCourse } from '@/types';
import { formatCurrency } from '@/utils/format';
import { getImageSource } from '@/utils/images';

export function EducationTab() {
  const insets = useSafeAreaInsets();
  const courses = useAppStore((s) => s.courses);
  const enrolledCourseIds = useAppStore((s) => s.enrolledCourseIds);
  const enrollInCourse = useAppStore((s) => s.enrollInCourse);

  const [query, setQuery] = useState('');
  const [selectedCourse, setSelectedCourse] = useState<EducationCourse | null>(null);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return courses;
    return courses.filter(
      (c) =>
        c.title.toLowerCase().includes(q) ||
        c.instructorName.toLowerCase().includes(q) ||
        c.category.toLowerCase().includes(q)
    );
  }, [courses, query]);

  return (
    <View style={styles.flex}>
      <View style={styles.searchWrap}>
        <SearchBar
          value={query}
          onChangeText={setQuery}
          placeholder="Search courses, workshops, instructors..."
        />
      </View>

      <FlatList
        data={filtered}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
        renderItem={({ item }) => {
          const enrolled = enrolledCourseIds.includes(item.id);
          return (
            <Card onPress={() => setSelectedCourse(item)} style={styles.card}>
              <Image
                source={getImageSource(item.imageKey)}
                style={styles.bannerImg}
              />
              <View style={styles.topRow}>
                <View style={styles.badges}>
                  <Badge label={item.format} variant="purple" />
                  <Badge label={item.level} variant="neutral" />
                </View>
                <View style={styles.ratingRow}>
                  <Star size={13} color={Colors.warning} fill={Colors.warning} />
                  <Text style={styles.ratingText}>{item.rating.toFixed(1)}</Text>
                </View>
              </View>

              <Text style={styles.title}>{item.title}</Text>
              <Text style={styles.desc} numberOfLines={2}>
                {item.description}
              </Text>

              <View style={styles.instructorRow}>
                <Image
                  source={getImageSource(item.instructorAvatarKey)}
                  style={styles.instAvatar}
                />
                <View style={{ flex: 1 }}>
                  <Text style={styles.instName}>{item.instructorName}</Text>
                  <Text style={styles.instTitle}>{item.instructorTitle}</Text>
                </View>
              </View>

              <View style={styles.footerRow}>
                <View style={styles.metaCol}>
                  <View style={styles.metaItem}>
                    <Clock size={12} color={Colors.textMuted} />
                    <Text style={styles.metaText}>{item.duration}</Text>
                  </View>
                  <Text style={styles.price}>{formatCurrency(item.price)}</Text>
                </View>
                {enrolled ? (
                  <Badge
                    label="Enrolled"
                    variant="success"
                    icon={<CheckCircle2 size={12} color={Colors.success} />}
                  />
                ) : (
                  <Button
                    title="Enroll"
                    size="sm"
                    variant="navy"
                    onPress={() => setSelectedCourse(item)}
                  />
                )}
              </View>
            </Card>
          );
        }}
        ListEmptyComponent={
          <EmptyState
            icon={<GraduationCap size={24} color={Colors.blue} />}
            title="No courses match"
            description="Clear your search to browse all 8 executive workshops & courses."
            actionLabel="Show All"
            onAction={() => setQuery('')}
          />
        }
      />

      {/* Course Syllabus & Enroll Modal */}
      <Modal
        visible={Boolean(selectedCourse)}
        transparent
        animationType="slide"
        onRequestClose={() => setSelectedCourse(null)}>
        <View style={styles.modalBackdrop}>
          <View
            style={[
              styles.modalSheet,
              { paddingBottom: Math.max(insets.bottom + Spacing.base, Spacing.lg) },
            ]}>
            {selectedCourse ? (
              <>
                <View style={styles.modalHeader}>
                  <Badge label={selectedCourse.format} variant="purple" />
                  <Pressable onPress={() => setSelectedCourse(null)} hitSlop={8}>
                    <X size={22} color={Colors.navy} />
                  </Pressable>
                </View>
                <ScrollView showsVerticalScrollIndicator={false}>
                  <Text style={styles.modalTitle}>{selectedCourse.title}</Text>
                  <Text style={styles.modalInstructor}>
                    Led by {selectedCourse.instructorName} · {selectedCourse.duration}
                  </Text>
                  <View style={styles.modalMetaRow}>
                    <Users size={14} color={Colors.textMuted} />
                    <Text style={styles.metaText}>
                      {selectedCourse.enrolledCount} professionals enrolled
                    </Text>
                  </View>

                  <Text style={styles.sectionHeading}>Overview</Text>
                  <Text style={styles.desc}>{selectedCourse.description}</Text>

                  <Text style={styles.sectionHeading}>Curriculum Modules</Text>
                  {selectedCourse.syllabus.map((mod, idx) => (
                    <View key={mod} style={styles.syllabusRow}>
                      <Text style={styles.syllabusNum}>0{idx + 1}</Text>
                      <Text style={styles.syllabusText}>{mod}</Text>
                    </View>
                  ))}
                </ScrollView>
                <View style={styles.modalFooter}>
                  {enrolledCourseIds.includes(selectedCourse.id) ? (
                    <View style={styles.enrolledBanner}>
                      <CheckCircle2 size={18} color={Colors.success} />
                      <Text style={styles.enrolledBannerText}>
                        Enrolled in Course
                      </Text>
                    </View>
                  ) : (
                    <Button
                      title={`Enroll Now · ${formatCurrency(selectedCourse.price)}`}
                      variant="navy"
                      size="lg"
                      fullWidth
                      onPress={() => enrollInCourse(selectedCourse.id)}
                    />
                  )}
                </View>
              </>
            ) : null}
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  searchWrap: {
    paddingHorizontal: Spacing.base,
    paddingTop: Spacing.md,
  },
  listContent: {
    padding: Spacing.base,
    gap: Spacing.md,
    paddingBottom: Spacing.xxl,
  },
  card: {
    gap: Spacing.sm,
  },
  bannerImg: {
    width: '100%',
    height: 140,
    borderRadius: Radius.md,
    backgroundColor: Colors.surfaceSubtle,
  },
  topRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  badges: {
    flexDirection: 'row',
    gap: 6,
  },
  ratingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  ratingText: {
    fontSize: 12,
    fontWeight: '700',
    color: Colors.text,
  },
  title: {
    ...Typography.h3,
  },
  desc: {
    ...Typography.body,
    fontSize: 13,
  },
  instructorRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    backgroundColor: Colors.surfaceSubtle,
    padding: Spacing.sm,
    borderRadius: Radius.md,
  },
  instAvatar: {
    width: 34,
    height: 34,
    borderRadius: Radius.full,
  },
  instName: {
    fontSize: 13,
    fontWeight: '700',
    color: Colors.text,
  },
  instTitle: {
    fontSize: 11,
    color: Colors.textMuted,
  },
  footerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: Spacing.xs,
  },
  metaCol: {
    gap: 2,
  },
  metaItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  metaText: {
    fontSize: 12,
    color: Colors.textMuted,
  },
  price: {
    fontSize: 17,
    fontWeight: '800',
    color: Colors.navy,
  },
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(11, 31, 58, 0.45)',
    justifyContent: 'flex-end',
  },
  modalSheet: {
    backgroundColor: Colors.surface,
    borderTopLeftRadius: Radius.xl,
    borderTopRightRadius: Radius.xl,
    padding: Spacing.lg,
    maxHeight: '85%',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Spacing.sm,
  },
  modalTitle: {
    ...Typography.h1,
  },
  modalInstructor: {
    fontSize: 13,
    fontWeight: '600',
    color: Colors.blue,
    marginTop: 4,
  },
  modalMetaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginTop: 6,
  },
  sectionHeading: {
    ...Typography.h3,
    marginTop: Spacing.base,
    marginBottom: 6,
  },
  syllabusRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    backgroundColor: Colors.surfaceSubtle,
    padding: Spacing.md,
    borderRadius: Radius.md,
    marginBottom: Spacing.xs,
  },
  syllabusNum: {
    fontSize: 12,
    fontWeight: '800',
    color: Colors.blue,
  },
  syllabusText: {
    fontSize: 13,
    fontWeight: '600',
    color: Colors.text,
    flex: 1,
  },
  modalFooter: {
    marginTop: Spacing.lg,
    paddingTop: Spacing.md,
    borderTopWidth: 1,
    borderTopColor: Colors.borderLight,
  },
  enrolledBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: Colors.successSoft,
    borderColor: Colors.successBorder,
    borderWidth: 1,
    borderRadius: Radius.md,
    paddingVertical: 14,
  },
  enrolledBannerText: {
    fontSize: 14,
    fontWeight: '700',
    color: Colors.success,
  },
});
