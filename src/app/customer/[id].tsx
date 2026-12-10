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
import { router, useLocalSearchParams } from 'expo-router';
import {
  Bell,
  Calendar,
  CheckCircle2,
  Circle,
  Mail,
  MapPin,
  MessageSquare,
  Phone,
  Plus,
} from 'lucide-react-native';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { ScreenHeader } from '@/components/ui/ScreenHeader';
import { useAppStore } from '@/store/useAppStore';
import { Colors, Radius, Spacing, Typography } from '@/theme';
import { formatCurrency } from '@/utils/format';
import { getImageSource } from '@/utils/images';

export default function CustomerDetailCRMScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();

  const customers = useAppStore((s) => s.customers);
  const bookings = useAppStore((s) => s.bookings);
  const addCustomerNote = useAppStore((s) => s.addCustomerNote);
  const addCustomerReminder = useAppStore((s) => s.addCustomerReminder);
  const toggleCustomerReminder = useAppStore((s) => s.toggleCustomerReminder);
  const ensureConversationWith = useAppStore((s) => s.ensureConversationWith);

  const customer = useMemo(
    () => customers.find((c) => c.id === id),
    [customers, id]
  );

  const clientBookings = useMemo(
    () =>
      bookings.filter(
        (b) =>
          b.customerId === id ||
          (customer && b.customerName.toLowerCase() === customer.name.toLowerCase())
      ),
    [bookings, id, customer]
  );

  const [noteInput, setNoteInput] = useState('');
  const [reminderTitle, setReminderTitle] = useState('');
  const [reminderDue, setReminderDue] = useState('Dec 24, 2026');

  if (!customer) {
    return (
      <View style={styles.screen}>
        <ScreenHeader title="Client Details" showBack />
        <View style={styles.missing}>
          <Text style={styles.missingText}>Customer record not found.</Text>
        </View>
      </View>
    );
  }

  const handleMessageClient = () => {
    const convId = ensureConversationWith({
      participantId: customer.id,
      participantName: customer.name,
      participantRoleLabel: `${customer.status} Client · ${customer.company}`,
      participantAvatarKey: customer.avatarKey,
      roleContext: 'provider',
    });
    router.push(`/chat/${convId}`);
  };

  const handleAddNote = () => {
    if (!noteInput.trim()) return;
    addCustomerNote(customer.id, noteInput);
    setNoteInput('');
  };

  const handleAddReminder = () => {
    if (!reminderTitle.trim()) return;
    addCustomerReminder(customer.id, reminderTitle, reminderDue);
    setReminderTitle('');
  };

  return (
    <View style={styles.screen}>
      <ScreenHeader
        title={customer.name}
        subtitle={customer.company}
        showBack
      />

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.content}>
        {/* Overview Card */}
        <Card style={styles.card}>
          <View style={styles.topRow}>
            <Image
              source={getImageSource(customer.avatarKey)}
              style={styles.avatar}
            />
            <View style={{ flex: 1, gap: 2 }}>
              <View style={styles.nameRow}>
                <Text style={styles.name}>{customer.name}</Text>
                <Badge
                  label={customer.status}
                  variant={
                    customer.status === 'VIP'
                      ? 'purple'
                      : customer.status === 'Active'
                        ? 'success'
                        : 'warning'
                  }
                />
              </View>
              <Text style={styles.company}>{customer.company}</Text>
              <View style={styles.locRow}>
                <MapPin size={13} color={Colors.textMuted} />
                <Text style={styles.locText}>{customer.location}</Text>
              </View>
            </View>
          </View>

          <View style={styles.statsRow}>
            <View style={styles.statBox}>
              <Text style={styles.statVal}>{customer.totalBookings}</Text>
              <Text style={styles.statLbl}>Bookings</Text>
            </View>
            <View style={styles.statDivider} />
            <View style={styles.statBox}>
              <Text style={styles.statVal}>
                {formatCurrency(customer.totalSpent)}
              </Text>
              <Text style={styles.statLbl}>Lifetime Spend</Text>
            </View>
            <View style={styles.statDivider} />
            <View style={styles.statBox}>
              <Text style={styles.statVal}>{customer.lastVisit}</Text>
              <Text style={styles.statLbl}>Last Visit</Text>
            </View>
          </View>

          <View style={styles.contactList}>
            <View style={styles.contactItem}>
              <Mail size={15} color={Colors.blue} />
              <Text style={styles.contactText}>{customer.email}</Text>
            </View>
            <View style={styles.contactItem}>
              <Phone size={15} color={Colors.blue} />
              <Text style={styles.contactText}>{customer.phone}</Text>
            </View>
          </View>

          <View style={styles.actionsRow}>
            <Button
              title="Message Client"
              variant="navy"
              size="sm"
              icon={<MessageSquare size={15} color={Colors.textOnDark} />}
              onPress={handleMessageClient}
              style={{ flex: 1 }}
            />
            <Button
              title="Call Client"
              variant="outline"
              size="sm"
              icon={<Phone size={15} color={Colors.navy} />}
              onPress={() =>
                Alert.alert(
                  'Client Contact',
                  `${customer.name}\nPhone: ${customer.phone}\nEmail: ${customer.email}`
                )
              }
              style={{ flex: 1 }}
            />
          </View>
        </Card>

        {/* Follow-Up Reminders */}
        <Card style={styles.card}>
          <View style={styles.sectionHeaderRow}>
            <Bell size={16} color={Colors.warning} />
            <Text style={styles.sectionTitle}>Follow-Up Reminders</Text>
          </View>

          <View style={styles.reminderForm}>
            <TextInput
              value={reminderTitle}
              onChangeText={setReminderTitle}
              placeholder="New follow-up task..."
              placeholderTextColor={Colors.textLight}
              style={styles.input}
            />
            <View style={styles.reminderSubRow}>
              <TextInput
                value={reminderDue}
                onChangeText={setReminderDue}
                placeholder="Due date"
                placeholderTextColor={Colors.textLight}
                style={[styles.input, { flex: 1 }]}
              />
              <Button
                title="Add"
                size="sm"
                variant="primary"
                icon={<Plus size={15} color={Colors.textOnDark} />}
                onPress={handleAddReminder}
              />
            </View>
          </View>

          {customer.reminders.length === 0 ? (
            <Text style={styles.emptySmall}>No reminders scheduled yet.</Text>
          ) : (
            customer.reminders.map((rem) => (
              <Pressable
                key={rem.id}
                onPress={() => toggleCustomerReminder(customer.id, rem.id)}
                style={styles.reminderRow}>
                {rem.completed ? (
                  <CheckCircle2 size={18} color={Colors.success} />
                ) : (
                  <Circle size={18} color={Colors.textMuted} />
                )}
                <View style={{ flex: 1 }}>
                  <Text
                    style={[
                      styles.remTitle,
                      rem.completed && styles.remCompleted,
                    ]}>
                    {rem.title}
                  </Text>
                  <Text style={styles.remDue}>Due {rem.dueDate}</Text>
                </View>
              </Pressable>
            ))
          )}
        </Card>

        {/* Client Notes */}
        <Card style={styles.card}>
          <Text style={styles.sectionTitle}>CRM Notes</Text>
          <View style={styles.noteInputRow}>
            <TextInput
              value={noteInput}
              onChangeText={setNoteInput}
              placeholder="Add an account note..."
              placeholderTextColor={Colors.textLight}
              style={[styles.input, { flex: 1 }]}
            />
            <Button
              title="Save"
              size="sm"
              variant="navy"
              onPress={handleAddNote}
            />
          </View>

          {customer.notes.length === 0 ? (
            <Text style={styles.emptySmall}>No account notes yet.</Text>
          ) : (
            customer.notes.map((n) => (
              <View key={n.id} style={styles.noteBox}>
                <Text style={styles.noteText}>{n.text}</Text>
                <Text style={styles.noteDate}>{n.createdAt}</Text>
              </View>
            ))
          )}
        </Card>

        {/* Appointment History */}
        <Card style={styles.card}>
          <Text style={styles.sectionTitle}>Appointment History</Text>
          {clientBookings.length === 0 ? (
            <Text style={styles.emptySmall}>
              {customer.totalBookings} completed sessions recorded prior to Dec 2026.
            </Text>
          ) : (
            clientBookings.map((b) => (
              <View key={b.id} style={styles.histRow}>
                <Calendar size={15} color={Colors.blue} />
                <View style={{ flex: 1 }}>
                  <Text style={styles.histTitle}>{b.serviceTitle}</Text>
                  <Text style={styles.histSub}>
                    {b.date} · {b.time} · {formatCurrency(b.price)}
                  </Text>
                </View>
                <Badge
                  label={b.status.toUpperCase()}
                  variant={
                    b.status === 'completed'
                      ? 'success'
                      : b.status === 'confirmed'
                        ? 'primary'
                        : b.status === 'pending'
                          ? 'warning'
                          : 'danger'
                  }
                />
              </View>
            ))
          )}
        </Card>
      </ScrollView>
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
    ...Typography.body,
  },
  content: {
    padding: Spacing.base,
    gap: Spacing.base,
    paddingBottom: Spacing.xxl,
  },
  card: {
    gap: Spacing.md,
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
  },
  avatar: {
    width: 60,
    height: 60,
    borderRadius: Radius.full,
  },
  nameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
  },
  name: {
    ...Typography.h2,
  },
  company: {
    fontSize: 13,
    fontWeight: '600',
    color: Colors.textSecondary,
  },
  locRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginTop: 2,
  },
  locText: {
    fontSize: 12,
    color: Colors.textMuted,
  },
  statsRow: {
    flexDirection: 'row',
    backgroundColor: Colors.surfaceSubtle,
    borderRadius: Radius.md,
    paddingVertical: Spacing.md,
  },
  statBox: {
    flex: 1,
    alignItems: 'center',
  },
  statVal: {
    fontSize: 14,
    fontWeight: '700',
    color: Colors.navy,
  },
  statLbl: {
    fontSize: 11,
    color: Colors.textMuted,
    marginTop: 2,
  },
  statDivider: {
    width: 1,
    backgroundColor: Colors.border,
  },
  contactList: {
    gap: 6,
  },
  contactItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  contactText: {
    fontSize: 13,
    color: Colors.text,
  },
  actionsRow: {
    flexDirection: 'row',
    gap: Spacing.sm,
  },
  sectionHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  sectionTitle: {
    ...Typography.h3,
  },
  reminderForm: {
    gap: Spacing.xs,
  },
  reminderSubRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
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
  reminderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    paddingVertical: 6,
    borderTopWidth: 1,
    borderTopColor: Colors.borderLight,
  },
  remTitle: {
    fontSize: 14,
    fontWeight: '500',
    color: Colors.text,
  },
  remCompleted: {
    textDecorationLine: 'line-through',
    color: Colors.textMuted,
  },
  remDue: {
    fontSize: 11,
    color: Colors.textMuted,
  },
  noteInputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
  },
  noteBox: {
    backgroundColor: Colors.surfaceSubtle,
    padding: Spacing.md,
    borderRadius: Radius.md,
    gap: 4,
  },
  noteText: {
    fontSize: 13,
    color: Colors.text,
    lineHeight: 19,
  },
  noteDate: {
    fontSize: 11,
    color: Colors.textMuted,
  },
  emptySmall: {
    fontSize: 13,
    color: Colors.textMuted,
  },
  histRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    paddingVertical: 6,
    borderTopWidth: 1,
    borderTopColor: Colors.borderLight,
  },
  histTitle: {
    fontSize: 13,
    fontWeight: '600',
    color: Colors.text,
  },
  histSub: {
    fontSize: 12,
    color: Colors.textMuted,
  },
});
