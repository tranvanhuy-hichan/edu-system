import { useNavigation } from '@react-navigation/native';
import { useState, type ReactNode } from 'react';
import { Modal, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { semesterAt, yearLabel } from './calendar';
import { useStore } from './store';
import { Icon, ListRow, useColors, useS } from './ui';
import { dayKey } from './utils';

/** Đổi học kỳ đang xem ngay tại màn hình; mọi màn hình cùng theo học kỳ này. `trigger` để tự vẽ nút mở. */
export function SemesterPicker({ trigger }: { trigger?: (open: () => void) => ReactNode }) {
  const { semesters, currentSemesterId, setCurrentSemester } = useStore();
  const [visible, setVisible] = useState(false);
  const nav = useNavigation<any>();
  const insets = useSafeAreaInsets();
  const s = useS();
  const c = useColors();
  const current = semesters.find((x) => x.id === currentSemesterId);
  const live = semesterAt(semesters, dayKey())?.id;
  const open = () => setVisible(true);
  // Mới nhất trước; học kỳ chưa xếp năm nằm cuối
  const sorted = [...semesters].sort((a, b) => (b.year ?? 0) - (a.year ?? 0) || (b.term ?? 0) - (a.term ?? 0));

  return (
    <>
      {trigger ? trigger(open) : (
        // Nằm trên tiêu đề màn hình nên để tên ngắn: "HK1 26-27"
        <Pressable accessibilityRole="button" accessibilityLabel="Chọn học kỳ" onPress={open} hitSlop={8}
          style={{ flexDirection: 'row', alignItems: 'center', gap: 4, marginRight: 16, paddingVertical: 6, paddingHorizontal: 10, borderRadius: 8, backgroundColor: c.primarySoft }}>
          <Text numberOfLines={1} style={{ color: c.primary, fontWeight: '700', fontSize: 13, maxWidth: 110 }}>{current?.name.replace(/20(\d\d)-20(\d\d)/, '$1-$2') ?? 'Học kỳ'}</Text>
          <Icon name="chevron-down" size={14} color={c.primary} />
        </Pressable>
      )}
      <Modal visible={visible} transparent animationType="slide" onRequestClose={() => setVisible(false)}>
        <View style={{ flex: 1, justifyContent: 'flex-end' }}>
          <Pressable accessibilityLabel="Đóng" onPress={() => setVisible(false)} style={[StyleSheet.absoluteFill, { backgroundColor: '#00000066' }]} />
          <View style={{ maxHeight: '70%', backgroundColor: c.bg, borderTopLeftRadius: 16, borderTopRightRadius: 16, paddingHorizontal: 20, paddingTop: 14, paddingBottom: insets.bottom + 12 }}>
            <Text style={[s.kicker, { marginBottom: 4 }]}>Xem học kỳ</Text>
            <ScrollView>
              {sorted.map((x) => {
                const on = x.id === currentSemesterId;
                const note = [x.year === undefined ? 'Chưa xếp năm học' : `Năm học ${yearLabel(x.year)}`, x.id === live && 'đang diễn ra', x.archived && 'đã lưu trữ'].filter(Boolean).join(' · ');
                return (
                  <ListRow key={x.id} onPress={() => { setVisible(false); setCurrentSemester(x.id); }}>
                    <View style={{ flex: 1 }}>
                      <Text style={[s.title, on && { color: c.primary }]}>{x.name}</Text>
                      <Text style={s.sub}>{note}</Text>
                    </View>
                    {on && <Icon name="checkmark" size={20} color={c.primary} />}
                  </ListRow>
                );
              })}
              <ListRow last onPress={() => { setVisible(false); nav.navigate('SemesterList'); }}>
                <Icon name="settings-outline" size={20} color={c.muted} />
                <Text style={[s.sub, { flex: 1, marginLeft: 12, marginTop: 0 }]}>Quản lý năm học</Text>
              </ListRow>
            </ScrollView>
          </View>
        </View>
      </Modal>
    </>
  );
}
