import React, { useMemo, useState } from 'react';
import {
  Image,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { Check, CheckCircle2, Clock, MapPin } from 'lucide-react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { ScreenHeader } from '@/components/ui/ScreenHeader';
import { useAppStore } from '@/store/useAppStore';
import { Colors, FontFamily, Radius, Shadows, Spacing } from '@/theme';
import { Booking } from '@/types';
import { formatCurrency, formatDuration } from '@/utils/format';
import { getImageSource } from '@/utils/images';

const DATE_OPTIONS = [
  { day: 'Mon', num: '14', month: 'DEC', value: 'Dec 14, 2026' },
  { day: 'Tue', num: '15', month: 'DEC', value: 'Dec 15, 2026' },
  { day: 'Wed', num: '16', month: 'DEC', value: 'Dec 16, 2026' },
  { day: 'Thu', num: '17', month: 'DEC', value: 'Dec 17, 2026' },
  { day: 'Fri', num: '18', month: 'DEC', value: 'Dec 18, 2026' },
];

const TIME_SLOTS = [
  '9:00 AM',
  '10:30 AM',
  '12:00 PM',
  '2:00 PM',
  '3:30 PM',
  '5:00 PM',
];

export default function BookingFlowScreen() {
  const insets = useSafeAreaInsets();
  const { proId, serviceId } = useLocalSearchParams<{
    proId: string;
    serviceId?: string;
  }>();

  const professionals = useAppStore((s) => s.professionals);
  const services = useAppStore((s) => s.services);
  const createBooking = useAppStore((s) => s.createBooking);

  const pro = useMemo(
    () => professionals.find((p) => p.id === proId),
    [professionals, proId]
  );

  const proServices = useMemo(() => {
    const active = services.filter((s) => s.providerId === proId && s.active);
    return active.length > 0 ? active : services.slice(0, 2);
  }, [services, proId]);

  const [selectedServiceId, setSelectedServiceId] = useState<string>(
    serviceId && proServices.some((s) => s.id === serviceId)
      ? serviceId
      : (proServices[0]?.id ?? '')
  );
  const [selectedDate, setSelectedDate] = useState(DATE_OPTIONS[0].value);
  const [selectedTime, setSelectedTime] = useState(TIME_SLOTS[1]);
  const [notes, setNotes] = useState('');
  const [confirmedBooking, setConfirmedBooking] = useState<Booking | null>(null);

  const selectedService = useMemo(
    () => proServices.find((s) => s.id === selectedServiceId) ?? proServices[0],
    [proServices, selectedServiceId]
  );

  if (!pro || !selectedService) {
    return (
      <View style={styles.screen}>
        <ScreenHeader title="Book Consultation" showBack />
        <View style={styles.centerEmpty}>
          <Text style={styles.emptyText}>Booking details unavailable.</Text>
        </View>
      </View>
    );
  }

  const handleConfirm = () => {
    const created = createBooking({
      serviceId: selectedService.id,
      date: selectedDate,
      time: selectedTime,
      notes,
    });
    if (created) {
      setConfirmedBooking(created);
    }
  };

  if (confirmedBooking) {
    return (
      <View style={styles.screen}>
        <ScreenHeader title="Confirmation" />
        <ScrollView
          contentContainerStyle={[
            styles.confirmWrap,
            { paddingBottom: Math.max(insets.bottom + Spacing.xl, Spacing.xl) },
          ]}>
          <View style={styles.successCircle}>
            <CheckCircle2 size={42} color={Colors.success} />
          </View>
          <Text style={styles.confirmTitle}>Consultation Scheduled</Text>
          <Text style={styles.confirmSub}>
            Your session with {confirmedBooking.providerName} is confirmed and
            added to your schedule.
          </Text>

          <Card style={styles.receiptCard}>
            <View style={styles.receiptHeader}>
              <Text style={styles.receiptLabel}>APPOINTMENT DETAILS</Text>
              <Text style={styles.receiptId}>
                #{confirmedBooking.id.slice(-5).toUpperCase()}
              </Text>
            </View>
            <View style={styles.summaryRow}>
              <Text style={styles.summaryKey}>Service</Text>
              <Text style={styles.summaryVal}>
                {confirmedBooking.serviceTitle}
              </Text>
            </View>
            <View style={styles.summaryRow}>
              <Text style={styles.summaryKey}>Specialist</Text>
              <Text style={styles.summaryVal}>
                {confirmedBooking.providerName}
              </Text>
            </View>
            <View style={styles.summaryRow}>
              <Text style={styles.summaryKey}>Date & Time</Text>
              <Text style={styles.summaryVal}>
                {confirmedBooking.date} · {confirmedBooking.time}
              </Text>
            </View>
            <View style={styles.summaryRow}>
              <Text style={styles.summaryKey}>Duration</Text>
              <Text style={styles.summaryVal}>
                {formatDuration(confirmedBooking.durationMinutes)}
              </Text>
            </View>
            <View style={[styles.summaryRow, styles.summaryTotalRow]}>
              <Text style={styles.totalKey}>Quoted Rate</Text>
              <Text style={styles.totalVal}>
                {formatCurrency(confirmedBooking.price)}
              </Text>
            </View>
          </Card>

          <View style={styles.confirmActions}>
            <Button
              title="View My Bookings"
              variant="navy"
              size="lg"
              fullWidth
              onPress={() => router.replace('/(customer)/bookings')}
            />
            <Button
              title="Return Home"
              variant="outline"
              size="lg"
              fullWidth
              onPress={() => router.replace('/(customer)')}
            />
          </View>
        </ScrollView>
      </View>
    );
  }

  return (
    <View style={styles.screen}>
      <ScreenHeader
        title="Schedule Consultation"
        subtitle={pro.name}
        showBack
      />

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}>
        {/* Provider Summary */}
        <Card style={styles.proCard}>
          <Image
            source={getImageSource(pro.avatarKey)}
            style={styles.proAvatar}
          />
          <View style={{ flex: 1 }}>
            <Text style={styles.proName}>{pro.name}</Text>
            <Text style={styles.proSub}>{pro.designation}</Text>
            <View style={styles.locRow}>
              <MapPin size={12} color={Colors.textMuted} />
              <Text style={styles.locText}>{pro.location}</Text>
            </View>
          </View>
        </Card>

        {/* 1. Service */}
        <View style={styles.stepBlock}>
          <Text style={styles.stepTitle}>1 · Choose Service</Text>
          {proServices.map((srv) => {
            const active = srv.id === selectedService.id;
            return (
              <Pressable
                key={srv.id}
                onPress={() => setSelectedServiceId(srv.id)}
                style={[styles.serviceOption, active && styles.serviceOptionActive]}>
                <View style={styles.srvTop}>
                  <Text style={styles.srvTitle}>{srv.title}</Text>
                  <View style={styles.srvCheckWrap}>
                    <Text style={styles.srvPrice}>
                      {formatCurrency(srv.price)}
                    </Text>
                    {active ? (
                      <View style={styles.checkDot}>
                        <Check size={12} color={Colors.textOnDark} />
                      </View>
                    ) : null}
                  </View>
                </View>
                <Text style={styles.srvDesc} numberOfLines={2}>
                  {srv.description}
                </Text>
                <View style={styles.srvDuration}>
                  <Clock size={12} color={Colors.textMuted} />
                  <Text style={styles.srvDurationText}>
                    {formatDuration(srv.durationMinutes)}
                  </Text>
                </View>
              </Pressable>
            );
          })}
        </View>

        {/* 2. Date Cards (Calendly-style) */}
        <View style={styles.stepBlock}>
          <Text style={styles.stepTitle}>2 · Select Date</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false}>
            {DATE_OPTIONS.map((d) => {
              const active = selectedDate === d.value;
              return (
                <Pressable
                  key={d.value}
                  onPress={() => setSelectedDate(d.value)}
                  style={[styles.dateCard, active && styles.dateCardActive]}>
                  <Text
                    style={[
                      styles.dateMonth,
                      active && styles.dateTextOnDarkMuted,
                    ]}>
                    {d.month}
                  </Text>
                  <Text
                    style={[
                      styles.dateNum,
                      active && styles.dateTextOnDark,
                    ]}>
                    {d.num}
                  </Text>
                  <Text
                    style={[
                      styles.dateDay,
                      active && styles.dateTextOnDarkMuted,
                    ]}>
                    {d.day}
                  </Text>
                </Pressable>
              );
            })}
          </ScrollView>
        </View>

        {/* 3. Time Slots */}
        <View style={styles.stepBlock}>
          <Text style={styles.stepTitle}>3 · Select Time (EST)</Text>
          <View style={styles.timeGrid}>
            {TIME_SLOTS.map((slot) => {
              const active = selectedTime === slot;
              return (
                <Pressable
                  key={slot}
                  onPress={() => setSelectedTime(slot)}
                  style={[styles.timeChip, active && styles.timeChipActive]}>
                  <Text
                    style={[
                      styles.timeText,
                      active && styles.timeTextActive,
                    ]}>
                    {slot}
                  </Text>
                </Pressable>
              );
            })}
          </View>
        </View>

        {/* 4. Notes & Summary */}
        <View style={styles.stepBlock}>
          <Text style={styles.stepTitle}>4 · Agenda & Review</Text>
          <TextInput
            value={notes}
            onChangeText={setNotes}
            placeholder="Share context, key questions, or preferred format..."
            placeholderTextColor={Colors.textLight}
            multiline
            style={styles.notesInput}
          />

          <Card style={styles.reviewCard}>
            <View style={styles.reviewRow}>
              <Text style={styles.reviewKey}>Service</Text>
              <Text style={styles.reviewVal}>{selectedService.title}</Text>
            </View>
            <View style={styles.reviewRow}>
              <Text style={styles.reviewKey}>Schedule</Text>
              <Text style={styles.reviewVal}>
                {selectedDate} · {selectedTime}
              </Text>
            </View>
            <View style={styles.reviewRow}>
              <Text style={styles.reviewKey}>Duration</Text>
              <Text style={styles.reviewVal}>
                {formatDuration(selectedService.durationMinutes)}
              </Text>
            </View>
            <View style={[styles.reviewRow, styles.reviewTotal]}>
              <Text style={styles.totalKey}>Estimated Total</Text>
              <Text style={styles.totalVal}>
                {formatCurrency(selectedService.price)}
              </Text>
            </View>
          </Card>
        </View>
      </ScrollView>

      <View
        style={[
          styles.footer,
          Shadows.elevated,
          { paddingBottom: Math.max(insets.bottom, Spacing.base) },
        ]}>
        <Button
          title={`Confirm Consultation · ${formatCurrency(selectedService.price)}`}
          variant="navy"
          size="lg"
          fullWidth
          onPress={handleConfirm}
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
  centerEmpty: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptyText: {
    fontFamily: FontFamily.medium,
    fontSize: 14,
    color: Colors.textMuted,
  },
  scrollContent: {
    padding: Spacing.base,
    gap: Spacing.lg,
    paddingBottom: 110,
  },
  proCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
  },
  proAvatar: {
    width: 48,
    height: 48,
    borderRadius: Radius.full,
  },
  proName: {
    fontFamily: FontFamily.bold,
    fontSize: 15,
    color: Colors.text,
  },
  proSub: {
    fontFamily: FontFamily.medium,
    fontSize: 12,
    color: Colors.textSecondary,
    marginTop: 1,
  },
  locRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginTop: 2,
  },
  locText: {
    fontFamily: FontFamily.medium,
    fontSize: 11,
    color: Colors.textMuted,
  },
  stepBlock: {
    gap: Spacing.sm,
  },
  stepTitle: {
    fontFamily: FontFamily.bold,
    fontSize: 15,
    color: Colors.navy,
  },
  serviceOption: {
    backgroundColor: Colors.surface,
    borderRadius: Radius.lg,
    borderWidth: 1.5,
    borderColor: Colors.border,
    padding: Spacing.base,
    gap: 5,
  },
  serviceOptionActive: {
    borderColor: Colors.navy,
    backgroundColor: Colors.blueSoft,
  },
  srvTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: Spacing.sm,
  },
  srvTitle: {
    fontFamily: FontFamily.bold,
    fontSize: 14,
    color: Colors.text,
    flex: 1,
  },
  srvCheckWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  srvPrice: {
    fontFamily: FontFamily.extrabold,
    fontSize: 15,
    color: Colors.navy,
    fontVariant: ['tabular-nums'],
  },
  checkDot: {
    width: 20,
    height: 20,
    borderRadius: Radius.full,
    backgroundColor: Colors.navy,
    alignItems: 'center',
    justifyContent: 'center',
  },
  srvDesc: {
    fontFamily: FontFamily.regular,
    fontSize: 12,
    color: Colors.textSecondary,
    lineHeight: 17,
  },
  srvDuration: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginTop: 2,
  },
  srvDurationText: {
    fontFamily: FontFamily.medium,
    fontSize: 11,
    color: Colors.textMuted,
  },
  dateCard: {
    width: 68,
    paddingVertical: 12,
    borderRadius: Radius.lg,
    backgroundColor: Colors.surface,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: Colors.border,
    alignItems: 'center',
    marginRight: Spacing.sm,
    gap: 2,
  },
  dateCardActive: {
    backgroundColor: Colors.navy,
    borderColor: Colors.navy,
  },
  dateMonth: {
    fontFamily: FontFamily.bold,
    fontSize: 10,
    color: Colors.textMuted,
    letterSpacing: 0.6,
  },
  dateNum: {
    fontFamily: FontFamily.extrabold,
    fontSize: 20,
    color: Colors.text,
    fontVariant: ['tabular-nums'],
  },
  dateDay: {
    fontFamily: FontFamily.medium,
    fontSize: 11,
    color: Colors.textSecondary,
  },
  dateTextOnDark: {
    color: Colors.textOnDark,
  },
  dateTextOnDarkMuted: {
    color: Colors.textOnDarkMuted,
  },
  timeGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.sm,
  },
  timeChip: {
    width: '31.5%',
    backgroundColor: Colors.surface,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: Colors.border,
    borderRadius: Radius.md,
    paddingVertical: 11,
    alignItems: 'center',
  },
  timeChipActive: {
    backgroundColor: Colors.blueBright,
    borderColor: Colors.blueBright,
  },
  timeText: {
    fontFamily: FontFamily.semibold,
    fontSize: 13,
    color: Colors.text,
    fontVariant: ['tabular-nums'],
  },
  timeTextActive: {
    color: Colors.textOnDark,
  },
  notesInput: {
    backgroundColor: Colors.surface,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: Colors.border,
    borderRadius: Radius.md,
    padding: Spacing.md,
    minHeight: 82,
    textAlignVertical: 'top',
    fontFamily: FontFamily.regular,
    fontSize: 14,
    color: Colors.text,
  },
  reviewCard: {
    gap: Spacing.sm,
  },
  reviewRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: Spacing.md,
  },
  reviewKey: {
    fontFamily: FontFamily.medium,
    fontSize: 13,
    color: Colors.textMuted,
  },
  reviewVal: {
    fontFamily: FontFamily.semibold,
    fontSize: 13,
    color: Colors.text,
    flex: 1,
    textAlign: 'right',
  },
  reviewTotal: {
    paddingTop: Spacing.sm,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: Colors.border,
  },
  totalKey: {
    fontFamily: FontFamily.bold,
    fontSize: 14,
    color: Colors.navy,
  },
  totalVal: {
    fontFamily: FontFamily.extrabold,
    fontSize: 18,
    color: Colors.navy,
    fontVariant: ['tabular-nums'],
  },
  footer: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: Colors.surface,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: Colors.border,
    paddingHorizontal: Spacing.base,
    paddingTop: Spacing.md,
  },
  confirmWrap: {
    padding: Spacing.lg,
    alignItems: 'center',
    gap: Spacing.md,
  },
  successCircle: {
    width: 78,
    height: 78,
    borderRadius: Radius.full,
    backgroundColor: Colors.successSoft,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: Spacing.lg,
  },
  confirmTitle: {
    fontFamily: FontFamily.extrabold,
    fontSize: 24,
    color: Colors.text,
    letterSpacing: -0.5,
    textAlign: 'center',
  },
  confirmSub: {
    fontFamily: FontFamily.regular,
    fontSize: 14,
    lineHeight: 20,
    color: Colors.textSecondary,
    textAlign: 'center',
    maxWidth: 320,
  },
  receiptCard: {
    width: '100%',
    gap: Spacing.sm,
    marginTop: Spacing.sm,
  },
  receiptHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingBottom: Spacing.sm,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: Colors.border,
  },
  receiptLabel: {
    fontFamily: FontFamily.bold,
    fontSize: 11,
    color: Colors.textMuted,
    letterSpacing: 0.7,
  },
  receiptId: {
    fontFamily: FontFamily.bold,
    fontSize: 12,
    color: Colors.blueBright,
  },
  summaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: Spacing.md,
  },
  summaryKey: {
    fontFamily: FontFamily.medium,
    fontSize: 13,
    color: Colors.textMuted,
  },
  summaryVal: {
    fontFamily: FontFamily.semibold,
    fontSize: 13,
    color: Colors.text,
    flex: 1,
    textAlign: 'right',
  },
  summaryTotalRow: {
    paddingTop: Spacing.sm,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: Colors.border,
  },
  confirmActions: {
    width: '100%',
    gap: Spacing.sm,
    marginTop: Spacing.sm,
  },
});
