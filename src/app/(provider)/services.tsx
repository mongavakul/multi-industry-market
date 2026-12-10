import React, { useMemo, useState } from 'react';
import {
  Alert,
  FlatList,
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  TextInput,
  View,
} from 'react-native';
import {
  Briefcase,
  Clock,
  Pencil,
  Plus,
  Trash2,
  X,
} from 'lucide-react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { EmptyState } from '@/components/ui/EmptyState';
import { ACTIVE_PROVIDER_ID_CONST, useAppStore } from '@/store/useAppStore';
import { Colors, Radius, Spacing, Typography } from '@/theme';
import { Service } from '@/types';
import { formatCurrency, formatDuration } from '@/utils/format';

export default function ProviderServicesScreen() {
  const insets = useSafeAreaInsets();
  const services = useAppStore((s) => s.services);
  const categories = useAppStore((s) => s.categories);
  const addService = useAppStore((s) => s.addService);
  const updateService = useAppStore((s) => s.updateService);
  const deleteService = useAppStore((s) => s.deleteService);
  const toggleServiceActive = useAppStore((s) => s.toggleServiceActive);

  const myServices = useMemo(
    () => services.filter((s) => s.providerId === ACTIVE_PROVIDER_ID_CONST),
    [services]
  );

  const [modalVisible, setModalVisible] = useState(false);
  const [editingService, setEditingService] = useState<Service | null>(null);
  const [title, setTitle] = useState('');
  const [categoryId, setCategoryId] = useState('cat-finance');
  const [description, setDescription] = useState('');
  const [priceText, setPriceText] = useState('350');
  const [durationText, setDurationText] = useState('60');
  const [active, setActive] = useState(true);
  const [formError, setFormError] = useState<string | null>(null);

  const openCreateModal = () => {
    setEditingService(null);
    setTitle('');
    setCategoryId('cat-finance');
    setDescription('');
    setPriceText('350');
    setDurationText('60');
    setActive(true);
    setFormError(null);
    setModalVisible(true);
  };

  const openEditModal = (srv: Service) => {
    setEditingService(srv);
    setTitle(srv.title);
    setCategoryId(srv.categoryId);
    setDescription(srv.description);
    setPriceText(String(srv.price));
    setDurationText(String(srv.durationMinutes));
    setActive(srv.active);
    setFormError(null);
    setModalVisible(true);
  };

  const handleSave = () => {
    const parsedPrice = Number(priceText);
    const parsedDuration = Number(durationText);

    if (!title.trim()) {
      setFormError('Please enter a service title.');
      return;
    }
    if (!description.trim()) {
      setFormError('Please enter a service description.');
      return;
    }
    if (!Number.isFinite(parsedPrice) || parsedPrice <= 0) {
      setFormError('Please enter a valid price in USD.');
      return;
    }
    if (!Number.isFinite(parsedDuration) || parsedDuration < 15) {
      setFormError('Duration must be at least 15 minutes.');
      return;
    }

    if (editingService) {
      updateService(editingService.id, {
        title: title.trim(),
        categoryId,
        description: description.trim(),
        price: parsedPrice,
        durationMinutes: parsedDuration,
        active,
      });
    } else {
      addService({
        title,
        categoryId,
        description,
        price: parsedPrice,
        durationMinutes: parsedDuration,
        active,
      });
    }

    setModalVisible(false);
  };

  const handleDelete = (srv: Service) => {
    Alert.alert(
      'Delete Service',
      `Remove "${srv.title}" from your marketplace catalog?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: () => deleteService(srv.id),
        },
      ]
    );
  };

  return (
    <View style={styles.screen}>
      <View
        style={[
          styles.header,
          { paddingTop: Math.max(insets.top + Spacing.sm, Spacing.base) },
        ]}>
        <View style={styles.headerRow}>
          <View style={{ flex: 1 }}>
            <Text style={styles.title}>Service Catalog</Text>
            <Text style={styles.subtitle}>
              Add, edit & toggle active consulting offerings
            </Text>
          </View>
          <Button
            title="Add Service"
            size="sm"
            variant="navy"
            icon={<Plus size={16} color={Colors.textOnDark} />}
            onPress={openCreateModal}
          />
        </View>
      </View>

      <FlatList
        data={myServices}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
        renderItem={({ item }) => (
          <Card style={styles.card}>
            <View style={styles.cardTop}>
              <Badge
                label={item.active ? 'Active' : 'Inactive'}
                variant={item.active ? 'success' : 'neutral'}
              />
              <Switch
                value={item.active}
                onValueChange={() => toggleServiceActive(item.id)}
                trackColor={{ false: Colors.surfaceMuted, true: Colors.blueBorder }}
                thumbColor={item.active ? Colors.blue : Colors.textMuted}
              />
            </View>

            <Text style={styles.srvTitle}>{item.title}</Text>
            <Text style={styles.srvCat}>{item.categoryName}</Text>
            <Text style={styles.srvDesc}>{item.description}</Text>

            <View style={styles.metaRow}>
              <Text style={styles.price}>{formatCurrency(item.price)}</Text>
              <View style={styles.durationWrap}>
                <Clock size={13} color={Colors.textMuted} />
                <Text style={styles.durationText}>
                  {formatDuration(item.durationMinutes)}
                </Text>
              </View>
            </View>

            <View style={styles.cardActions}>
              <Button
                title="Edit"
                size="sm"
                variant="outline"
                icon={<Pencil size={14} color={Colors.navy} />}
                onPress={() => openEditModal(item)}
                style={{ flex: 1 }}
              />
              <Button
                title="Delete"
                size="sm"
                variant="outline"
                icon={<Trash2 size={14} color={Colors.danger} />}
                textStyle={{ color: Colors.danger }}
                onPress={() => handleDelete(item)}
                style={{ flex: 1 }}
              />
            </View>
          </Card>
        )}
        ListEmptyComponent={
          <EmptyState
            icon={<Briefcase size={24} color={Colors.blue} />}
            title="No services listed"
            description="Create your first consultation or fixed-scope service package."
            actionLabel="Add First Service"
            onAction={openCreateModal}
          />
        }
      />

      {/* Add / Edit Modal */}
      <Modal
        visible={modalVisible}
        transparent
        animationType="slide"
        onRequestClose={() => setModalVisible(false)}>
        <View style={styles.modalBackdrop}>
          <View
            style={[
              styles.modalSheet,
              { paddingBottom: Math.max(insets.bottom + Spacing.base, Spacing.lg) },
            ]}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>
                {editingService ? 'Edit Service' : 'New Service Offering'}
              </Text>
              <Pressable onPress={() => setModalVisible(false)} hitSlop={8}>
                <X size={22} color={Colors.navy} />
              </Pressable>
            </View>

            <ScrollView showsVerticalScrollIndicator={false}>
              {formError ? (
                <View style={styles.errorBox}>
                  <Text style={styles.errorText}>{formError}</Text>
                </View>
              ) : null}

              <Text style={styles.label}>Service Title</Text>
              <TextInput
                value={title}
                onChangeText={setTitle}
                placeholder="e.g., Q1 Tax Planning & Entity Review"
                placeholderTextColor={Colors.textLight}
                style={styles.input}
              />

              <Text style={styles.label}>Category</Text>
              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={styles.catScroll}>
                {categories.slice(0, 6).map((cat) => {
                  const selected = categoryId === cat.id;
                  return (
                    <Pressable
                      key={cat.id}
                      onPress={() => setCategoryId(cat.id)}
                      style={[styles.catChip, selected && styles.catChipActive]}>
                      <Text
                        style={[
                          styles.catChipText,
                          selected && styles.catChipTextActive,
                        ]}>
                        {cat.shortName}
                      </Text>
                    </Pressable>
                  );
                })}
              </ScrollView>

              <View style={styles.twoCol}>
                <View style={{ flex: 1 }}>
                  <Text style={styles.label}>Price (USD)</Text>
                  <TextInput
                    value={priceText}
                    onChangeText={setPriceText}
                    keyboardType="numeric"
                    placeholder="350"
                    placeholderTextColor={Colors.textLight}
                    style={styles.input}
                  />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={styles.label}>Duration (min)</Text>
                  <TextInput
                    value={durationText}
                    onChangeText={setDurationText}
                    keyboardType="numeric"
                    placeholder="60"
                    placeholderTextColor={Colors.textLight}
                    style={styles.input}
                  />
                </View>
              </View>

              <Text style={styles.label}>Description</Text>
              <TextInput
                value={description}
                onChangeText={setDescription}
                placeholder="Describe scope, deliverables, and ideal client fit..."
                placeholderTextColor={Colors.textLight}
                multiline
                style={[styles.input, styles.textArea]}
              />

              <View style={styles.switchRow}>
                <View style={{ flex: 1 }}>
                  <Text style={styles.switchLabel}>Publish as Active</Text>
                  <Text style={styles.switchSub}>
                    Visible to customers on marketplace search
                  </Text>
                </View>
                <Switch
                  value={active}
                  onValueChange={setActive}
                  trackColor={{ false: Colors.surfaceMuted, true: Colors.blueBorder }}
                  thumbColor={active ? Colors.blue : Colors.textMuted}
                />
              </View>
            </ScrollView>

            <View style={styles.modalActions}>
              <Button
                title="Cancel"
                variant="outline"
                onPress={() => setModalVisible(false)}
                style={{ flex: 1 }}
              />
              <Button
                title={editingService ? 'Save Changes' : 'Create Service'}
                variant="navy"
                onPress={handleSave}
                style={{ flex: 2 }}
              />
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  header: {
    backgroundColor: Colors.surface,
    paddingHorizontal: Spacing.base,
    paddingBottom: Spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: Spacing.sm,
  },
  title: {
    ...Typography.h1,
  },
  subtitle: {
    ...Typography.caption,
    marginTop: 2,
  },
  listContent: {
    padding: Spacing.base,
    gap: Spacing.md,
    paddingBottom: Spacing.xxl,
  },
  card: {
    gap: Spacing.xs,
  },
  cardTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  srvTitle: {
    ...Typography.h3,
    marginTop: 2,
  },
  srvCat: {
    fontSize: 12,
    fontWeight: '600',
    color: Colors.blue,
  },
  srvDesc: {
    ...Typography.body,
    marginTop: 4,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: Spacing.sm,
    paddingTop: Spacing.sm,
    borderTopWidth: 1,
    borderTopColor: Colors.borderLight,
  },
  price: {
    fontSize: 18,
    fontWeight: '800',
    color: Colors.navy,
  },
  durationWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  durationText: {
    fontSize: 13,
    color: Colors.textMuted,
    fontWeight: '500',
  },
  cardActions: {
    flexDirection: 'row',
    gap: Spacing.sm,
    marginTop: Spacing.sm,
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
    maxHeight: '88%',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Spacing.sm,
  },
  modalTitle: {
    ...Typography.h2,
  },
  errorBox: {
    backgroundColor: Colors.dangerSoft,
    borderColor: Colors.dangerBorder,
    borderWidth: 1,
    padding: Spacing.sm,
    borderRadius: Radius.sm,
    marginBottom: Spacing.sm,
  },
  errorText: {
    fontSize: 12,
    color: Colors.danger,
    fontWeight: '600',
  },
  label: {
    fontSize: 13,
    fontWeight: '700',
    color: Colors.navy,
    marginTop: Spacing.md,
    marginBottom: 6,
  },
  input: {
    backgroundColor: Colors.surfaceSubtle,
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: Radius.md,
    paddingHorizontal: Spacing.md,
    paddingVertical: 11,
    fontSize: 14,
    color: Colors.text,
  },
  textArea: {
    minHeight: 88,
    textAlignVertical: 'top',
  },
  catScroll: {
    gap: Spacing.xs,
  },
  catChip: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: Radius.full,
    backgroundColor: Colors.surfaceSubtle,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  catChipActive: {
    backgroundColor: Colors.navy,
    borderColor: Colors.navy,
  },
  catChipText: {
    fontSize: 12,
    fontWeight: '600',
    color: Colors.textSecondary,
  },
  catChipTextActive: {
    color: Colors.textOnDark,
  },
  twoCol: {
    flexDirection: 'row',
    gap: Spacing.md,
  },
  switchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: Spacing.base,
    paddingVertical: Spacing.sm,
  },
  switchLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: Colors.text,
  },
  switchSub: {
    fontSize: 12,
    color: Colors.textMuted,
  },
  modalActions: {
    flexDirection: 'row',
    gap: Spacing.md,
    marginTop: Spacing.base,
    paddingTop: Spacing.md,
    borderTopWidth: 1,
    borderTopColor: Colors.borderLight,
  },
});
