import React from 'react';
import { Image, StyleSheet, Text, View } from 'react-native';
import { Calendar, Clock, MapPin } from 'lucide-react-native';
import { Badge, BadgeVariant } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Colors, FontFamily, Radius, Spacing } from '@/theme';
import { Booking, BookingStatus } from '@/types';
import { formatCurrency, formatDuration } from '@/utils/format';
import { getImageSource } from '@/utils/images';

interface BookingCardProps {
  booking: Booking;
  perspective: 'customer' | 'provider';
  onPressCard?: () => void;
  onUpdateStatus?: (status: BookingStatus) => void;
}

const STATUS_BADGE: Record<
  BookingStatus,
  { label: string; variant: BadgeVariant; stripe: string }
> = {
  pending: { label: 'Pending Confirmation', variant: 'warning', stripe: '#D97706' },
  confirmed: { label: 'Confirmed', variant: 'primary', stripe: Colors.blueBright },
  completed: { label: 'Completed', variant: 'success', stripe: Colors.success },
  cancelled: { label: 'Cancelled', variant: 'danger', stripe: Colors.danger },
};

export function BookingCard({
  booking,
  perspective,
  onPressCard,
  onUpdateStatus,
}: BookingCardProps) {
  const statusInfo = STATUS_BADGE[booking.status];

  return (
    <Card onPress={onPressCard} padded={false} style={styles.card}>
      <View style={[styles.accentStripe, { backgroundColor: statusInfo.stripe }]} />
      <View style={styles.inner}>
        <View style={styles.topRow}>
          <Badge label={statusInfo.label} variant={statusInfo.variant} />
          <Text style={styles.price}>{formatCurrency(booking.price)}</Text>
        </View>

        <Text style={styles.serviceTitle}>{booking.serviceTitle}</Text>

        <View style={styles.schedulePill}>
          <View style={styles.scheduleItem}>
            <Calendar size={13} color={Colors.navy} />
            <Text style={styles.scheduleText}>{booking.date}</Text>
          </View>
          <View style={styles.dot} />
          <View style={styles.scheduleItem}>
            <Clock size={13} color={Colors.navy} />
            <Text style={styles.scheduleText}>
              {booking.time} ({formatDuration(booking.durationMinutes)})
            </Text>
          </View>
        </View>

        <View style={styles.personRow}>
          <Image
            source={getImageSource(booking.providerAvatarKey)}
            style={styles.avatar}
          />
          <View style={styles.personText}>
            <Text style={styles.personName}>
              {perspective === 'customer'
                ? booking.providerName
                : booking.customerName}
            </Text>
            <View style={styles.locRow}>
              <MapPin size={11} color={Colors.textMuted} />
              <Text style={styles.locText}>{booking.location}</Text>
            </View>
          </View>
        </View>

        {booking.notes ? (
          <Text style={styles.notesText} numberOfLines={2}>
            Note: {booking.notes}
          </Text>
        ) : null}

        {perspective === 'provider' && onUpdateStatus ? (
          <View style={styles.actionsRow}>
            {booking.status === 'pending' ? (
              <>
                <Button
                  title="Confirm"
                  size="sm"
                  variant="navy"
                  onPress={() => onUpdateStatus('confirmed')}
                  style={styles.actionBtn}
                />
                <Button
                  title="Decline"
                  size="sm"
                  variant="outline"
                  onPress={() => onUpdateStatus('cancelled')}
                  style={styles.actionBtn}
                />
              </>
            ) : null}
            {booking.status === 'confirmed' ? (
              <>
                <Button
                  title="Mark Completed"
                  size="sm"
                  variant="primary"
                  onPress={() => onUpdateStatus('completed')}
                  style={styles.actionBtn}
                />
                <Button
                  title="Cancel"
                  size="sm"
                  variant="outline"
                  onPress={() => onUpdateStatus('cancelled')}
                  style={styles.actionBtn}
                />
              </>
            ) : null}
          </View>
        ) : null}

        {perspective === 'customer' &&
        onUpdateStatus &&
        (booking.status === 'pending' || booking.status === 'confirmed') ? (
          <View style={styles.actionsRow}>
            <Button
              title="Cancel Appointment"
              size="sm"
              variant="outline"
              onPress={() => onUpdateStatus('cancelled')}
              style={styles.actionBtn}
            />
          </View>
        ) : null}
      </View>
    </Card>
  );
}

const styles = StyleSheet.create({
  card: {
    marginBottom: Spacing.md,
    flexDirection: 'row',
    overflow: 'hidden',
  },
  accentStripe: {
    width: 4,
  },
  inner: {
    flex: 1,
    padding: Spacing.base,
    gap: Spacing.sm,
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  price: {
    fontFamily: FontFamily.extrabold,
    fontSize: 16,
    color: Colors.navy,
    fontVariant: ['tabular-nums'],
  },
  serviceTitle: {
    fontFamily: FontFamily.bold,
    fontSize: 15,
    color: Colors.text,
  },
  schedulePill: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 8,
    backgroundColor: Colors.surfaceSubtle,
    paddingHorizontal: Spacing.md,
    paddingVertical: 8,
    borderRadius: Radius.sm,
  },
  scheduleItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  scheduleText: {
    fontFamily: FontFamily.semibold,
    fontSize: 12,
    color: Colors.navy,
  },
  dot: {
    width: 3,
    height: 3,
    borderRadius: Radius.full,
    backgroundColor: Colors.textLight,
  },
  personRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    paddingTop: 2,
  },
  avatar: {
    width: 34,
    height: 34,
    borderRadius: Radius.full,
  },
  personText: {
    flex: 1,
  },
  personName: {
    fontFamily: FontFamily.semibold,
    fontSize: 13,
    color: Colors.text,
  },
  locRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    marginTop: 1,
  },
  locText: {
    fontFamily: FontFamily.regular,
    fontSize: 11,
    color: Colors.textMuted,
  },
  notesText: {
    fontFamily: FontFamily.regular,
    fontSize: 12,
    color: Colors.textSecondary,
    lineHeight: 17,
  },
  actionsRow: {
    flexDirection: 'row',
    gap: Spacing.sm,
    marginTop: 4,
    paddingTop: Spacing.sm,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: Colors.border,
  },
  actionBtn: {
    flex: 1,
  },
});
