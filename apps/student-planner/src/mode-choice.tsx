import { useState } from 'react';
import { Image, Pressable, ScrollView, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useMode, type PlannerMode } from './mode';
import { Button, Icon, useColors, useS } from './ui';

const options = [
  { mode: 'student' as const, title: 'Sinh viên', icon: 'school-outline' as const, points: ['Thời khóa biểu, bài tập, lịch thi', 'Ghi chú, ôn tập, Pomodoro'] },
  { mode: 'teacher' as const, title: 'Giảng viên', icon: 'clipboard-outline' as const, points: ['Lịch dạy, điểm danh, sổ dạy học', 'Theo dõi và chấm bài nộp'] },
];

/** Chọn chế độ; chạm là chọn (chưa áp dụng cho tới khi onChange xử lý). `compact`: hai ô nằm ngang, không mô tả */
export function ModeOptions({ value, onChange, compact }: { value: PlannerMode | null; onChange: (mode: PlannerMode) => void; compact?: boolean }) {
  const c = useColors();
  const s = useS();
  if (compact)
    return (
      <View style={{ flexDirection: 'row', gap: 8 }}>
        {options.map((option) => {
          const on = value === option.mode;
          return (
            <Pressable key={option.mode} accessibilityRole="button" accessibilityLabel={option.title}
              accessibilityState={{ selected: on }} onPress={() => onChange(option.mode)}
              style={({ pressed }) => ({
                flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6, paddingVertical: 11,
                borderRadius: 10, borderWidth: 1, borderColor: on ? c.primary : c.border,
                backgroundColor: on ? c.primarySoft : c.card, opacity: pressed ? 0.8 : 1,
              })}>
              <Icon name={option.icon} size={18} color={on ? c.primary : c.muted} />
              <Text numberOfLines={1} style={{ color: on ? c.primary : c.text, fontWeight: '700', fontSize: 14 }}>{option.title}</Text>
            </Pressable>
          );
        })}
      </View>
    );
  return (
    <View style={{ gap: 10 }}>
      {options.map((option) => {
        const on = value === option.mode;
        return (
          <Pressable key={option.mode} accessibilityRole="button" accessibilityLabel={option.title}
            accessibilityState={{ selected: on }} onPress={() => onChange(option.mode)}
            style={({ pressed }) => ({
              padding: 16, borderRadius: 14, borderWidth: 2, borderColor: on ? c.primary : c.border,
              backgroundColor: on ? c.primarySoft : c.card, opacity: pressed ? 0.8 : 1, gap: 10,
            })}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
              <View style={{ width: 44, height: 44, borderRadius: 12, backgroundColor: on ? c.primary : c.chip, alignItems: 'center', justifyContent: 'center' }}>
                <Icon name={option.icon} size={24} color={on ? c.onPrimary : c.muted} />
              </View>
              <Text style={[s.title, { flex: 1, fontSize: 18 }]}>{option.title}</Text>
              <Icon name={on ? 'checkmark-circle' : 'ellipse-outline'} size={24} color={on ? c.primary : c.border} />
            </View>
            <View style={{ gap: 4, paddingLeft: 56 }}>
              {option.points.map((p) => <Text key={p} style={s.sub}>• {p}</Text>)}
            </View>
          </Pressable>
        );
      })}
    </View>
  );
}

export function ModeSetup() {
  const insets = useSafeAreaInsets();
  const s = useS();
  const setMode = useMode((state) => state.setMode);
  const [picked, setPicked] = useState<PlannerMode | null>(null);
  return (
    <ScrollView style={s.screen} contentContainerStyle={{ flexGrow: 1, justifyContent: 'center', paddingTop: insets.top + 24, paddingBottom: insets.bottom + 24 }}>
      <View style={{ width: '100%', maxWidth: 480, alignSelf: 'center', paddingHorizontal: 20, gap: 24 }}>
        <View style={{ alignItems: 'center', gap: 10 }}>
          <Image source={require('../assets/logo.png')} style={{ width: 72, height: 72 }} resizeMode="contain" />
          <Text style={[s.h1, { textAlign: 'center' }]}>Chào mừng đến Planner</Text>
          <Text style={[s.sub, { textAlign: 'center' }]}>Bạn dùng ứng dụng với vai trò nào? Có thể đổi lại bất cứ lúc nào trong Cài đặt.</Text>
        </View>
        <ModeOptions value={picked} onChange={setPicked} />
        <View style={{ opacity: picked ? 1 : 0.4 }} pointerEvents={picked ? 'auto' : 'none'}>
          <Button title="Tiếp tục" icon="arrow-forward" onPress={() => picked && setMode(picked)} />
        </View>
      </View>
    </ScrollView>
  );
}
