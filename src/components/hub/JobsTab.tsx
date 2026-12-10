import React, { useMemo, useState } from 'react';
import {
  FlatList,
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import {
  Briefcase,
  Building2,
  CheckCircle2,
  DollarSign,
  MapPin,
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
import { JobListing } from '@/types';

export function JobsTab() {
  const insets = useSafeAreaInsets();
  const jobs = useAppStore((s) => s.jobs);
  const appliedJobIds = useAppStore((s) => s.appliedJobIds);
  const applyToJob = useAppStore((s) => s.applyToJob);

  const [query, setQuery] = useState('');
  const [selectedJob, setSelectedJob] = useState<JobListing | null>(null);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return jobs;
    return jobs.filter(
      (j) =>
        j.title.toLowerCase().includes(q) ||
        j.company.toLowerCase().includes(q) ||
        j.location.toLowerCase().includes(q) ||
        j.category.toLowerCase().includes(q)
    );
  }, [jobs, query]);

  return (
    <View style={styles.flex}>
      <View style={styles.searchWrap}>
        <SearchBar
          value={query}
          onChangeText={setQuery}
          placeholder="Search roles, companies, US cities..."
        />
      </View>

      <FlatList
        data={filtered}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
        renderItem={({ item }) => {
          const applied = appliedJobIds.includes(item.id);
          return (
            <Card onPress={() => setSelectedJob(item)} style={styles.card}>
              <View style={styles.topRow}>
                <Badge label={item.jobType} variant="primary" />
                <Text style={styles.postedText}>{item.postedAgo}</Text>
              </View>
              <Text style={styles.title}>{item.title}</Text>
              <View style={styles.metaRow}>
                <Building2 size={13} color={Colors.textMuted} />
                <Text style={styles.metaText}>{item.company}</Text>
              </View>
              <View style={styles.metaRow}>
                <MapPin size={13} color={Colors.textMuted} />
                <Text style={styles.metaText}>{item.location}</Text>
              </View>
              <View style={styles.metaRow}>
                <DollarSign size={13} color={Colors.success} />
                <Text style={styles.salaryText}>{item.salaryRange}</Text>
              </View>
              <View style={styles.footerRow}>
                <Text style={styles.applicants}>
                  {item.applicantsCount + (applied ? 1 : 0)} applicants
                </Text>
                {applied ? (
                  <Badge
                    label="Applied"
                    variant="success"
                    icon={<CheckCircle2 size={12} color={Colors.success} />}
                  />
                ) : (
                  <Button
                    title="View Role"
                    size="sm"
                    variant="navy"
                    onPress={() => setSelectedJob(item)}
                  />
                )}
              </View>
            </Card>
          );
        }}
        ListEmptyComponent={
          <EmptyState
            icon={<Briefcase size={24} color={Colors.blue} />}
            title="No matching roles"
            description="Try a different job title, industry, or US city."
            actionLabel="Clear Search"
            onAction={() => setQuery('')}
          />
        }
      />

      {/* Job Details Modal */}
      <Modal
        visible={Boolean(selectedJob)}
        transparent
        animationType="slide"
        onRequestClose={() => setSelectedJob(null)}>
        <View style={styles.modalBackdrop}>
          <View
            style={[
              styles.modalSheet,
              { paddingBottom: Math.max(insets.bottom + Spacing.base, Spacing.lg) },
            ]}>
            {selectedJob ? (
              <>
                <View style={styles.modalHeader}>
                  <Badge label={selectedJob.jobType} variant="primary" />
                  <Pressable onPress={() => setSelectedJob(null)} hitSlop={8}>
                    <X size={22} color={Colors.navy} />
                  </Pressable>
                </View>

                <ScrollView showsVerticalScrollIndicator={false}>
                  <Text style={styles.modalTitle}>{selectedJob.title}</Text>
                  <Text style={styles.modalSub}>
                    {selectedJob.company} · {selectedJob.location}
                  </Text>
                  <Text style={styles.modalSalary}>{selectedJob.salaryRange}</Text>

                  <Text style={styles.sectionHeading}>Role Overview</Text>
                  <Text style={styles.bodyText}>{selectedJob.description}</Text>

                  <Text style={styles.sectionHeading}>Key Requirements</Text>
                  {selectedJob.requirements.map((req) => (
                    <Text key={req} style={styles.bulletText}>
                      • {req}
                    </Text>
                  ))}

                  <Text style={styles.sectionHeading}>Compensation & Benefits</Text>
                  {selectedJob.benefits.map((ben) => (
                    <Text key={ben} style={styles.bulletText}>
                      • {ben}
                    </Text>
                  ))}
                </ScrollView>

                <View style={styles.modalFooter}>
                  {appliedJobIds.includes(selectedJob.id) ? (
                    <View style={styles.appliedBanner}>
                      <CheckCircle2 size={18} color={Colors.success} />
                      <Text style={styles.appliedBannerText}>
                        Application Sent to {selectedJob.company}
                      </Text>
                    </View>
                  ) : (
                    <Button
                      title="Submit Application"
                      variant="navy"
                      size="lg"
                      fullWidth
                      onPress={() => applyToJob(selectedJob.id)}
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
    gap: 5,
  },
  topRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  postedText: {
    fontSize: 11,
    color: Colors.textMuted,
  },
  title: {
    ...Typography.h3,
    marginTop: 2,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  metaText: {
    fontSize: 13,
    color: Colors.textSecondary,
  },
  salaryText: {
    fontSize: 13,
    fontWeight: '700',
    color: Colors.success,
  },
  footerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: Spacing.sm,
    paddingTop: Spacing.sm,
    borderTopWidth: 1,
    borderTopColor: Colors.borderLight,
  },
  applicants: {
    fontSize: 12,
    color: Colors.textMuted,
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
  modalSub: {
    fontSize: 14,
    color: Colors.textSecondary,
    marginTop: 3,
  },
  modalSalary: {
    fontSize: 16,
    fontWeight: '700',
    color: Colors.success,
    marginTop: 6,
  },
  sectionHeading: {
    ...Typography.h3,
    marginTop: Spacing.base,
    marginBottom: 6,
  },
  bodyText: {
    ...Typography.body,
  },
  bulletText: {
    fontSize: 14,
    color: Colors.textSecondary,
    lineHeight: 21,
  },
  modalFooter: {
    marginTop: Spacing.lg,
    paddingTop: Spacing.md,
    borderTopWidth: 1,
    borderTopColor: Colors.borderLight,
  },
  appliedBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: Colors.successSoft,
    borderColor: Colors.successBorder,
    borderWidth: 1,
    borderRadius: Radius.md,
    paddingVertical: 14,
    paddingHorizontal: Spacing.md,
  },
  appliedBannerText: {
    fontSize: 13,
    fontWeight: '700',
    color: Colors.success,
  },
});
