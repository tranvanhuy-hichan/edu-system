import { useEffect, useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { Card, Icon, IconButton, useColors, useS } from './ui';
import { DAYS, dayKey } from './utils';

/** Đánh dấu một ngày: chấm tròn (mỗi môn học một màu), vạch ngang (bài tập đến hạn), viền đỏ (có thi), số đỏ (ngày lễ) */
export type DayMark = { dots: string[]; bar?: string; exam?: boolean; holiday?: boolean };

const CELL = '14.285%';

export function MonthCalendar({ selected, onSelect, markOf }: { selected: Date; onSelect: (d: Date) => void; markOf: (d: Date) => DayMark }) {
  const s = useS();
  const c = useColors();
  const [month, setMonth] = useState(() => new Date(selected.getFullYear(), selected.getMonth(), 1));
  // Chọn ngày ở nơi khác (dải tuần) thì lịch lật theo tháng của ngày đó
  useEffect(() => { setMonth(new Date(selected.getFullYear(), selected.getMonth(), 1)); }, [selected]);

  const y = month.getFullYear(), m = month.getMonth();
  const offset = (new Date(y, m, 1).getDay() + 6) % 7; // tuần bắt đầu từ thứ hai
  const total = new Date(y, m + 1, 0).getDate();
  const cells: (number | null)[] = [...Array(offset).fill(null), ...Array.from({ length: total }, (_, i) => i + 1)];
  while (cells.length % 7) cells.push(null);
  const todayKey = dayKey();
  const selKey = dayKey(selected);

  const goToday = () => { const d = new Date(); setMonth(new Date(d.getFullYear(), d.getMonth(), 1)); onSelect(d); };

  return (
    <>
      <View style={[s.row, { marginBottom: 6 }]}>
        <IconButton name="chevron-back" accessibilityLabel="Tháng trước" color={c.text} size={22} onPress={() => setMonth(new Date(y, m - 1, 1))} />
        <Pressable onPress={goToday} hitSlop={8} style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
          <Text style={[s.h1, { fontSize: 18 }]}>Tháng {m + 1}/{y}</Text>
          <Icon name="today-outline" size={17} color={c.primary} />
        </Pressable>
        <IconButton name="chevron-forward" accessibilityLabel="Tháng sau" color={c.text} size={22} onPress={() => setMonth(new Date(y, m + 1, 1))} />
      </View>

      <Card style={{ paddingHorizontal: 6 }}>
        <View style={{ flexDirection: 'row' }}>
          {DAYS.map((d) => <Text key={d.v} style={{ width: CELL, textAlign: 'center', color: c.muted, fontWeight: '600', fontSize: 12 }}>{d.label}</Text>)}
        </View>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', marginTop: 4 }}>
          {cells.map((day, i) => {
            if (!day) return <View key={i} style={{ width: CELL, height: 44 }} />;
            const date = new Date(y, m, day);
            const k = dayKey(date);
            const { dots, bar, exam, holiday } = markOf(date);
            const isSel = k === selKey;
            return (
              <Pressable key={i} accessibilityRole="button" accessibilityLabel={`Ngày ${day}/${m + 1}`} onPress={() => onSelect(date)} style={{ width: CELL, height: 44, alignItems: 'center', justifyContent: 'center' }}>
                <View style={{ width: 32, height: 30, borderRadius: 8, alignItems: 'center', justifyContent: 'center', backgroundColor: isSel ? c.primary : dots.length ? c.chip : 'transparent', borderWidth: exam ? 2 : k === todayKey && !isSel ? 1 : 0, borderColor: exam ? c.danger : c.primary }}>
                  <Text style={{ color: isSel ? c.onPrimary : holiday ? c.danger : c.text, fontWeight: dots.length || holiday ? '800' : '400' }}>{day}</Text>
                </View>
                <View style={{ flexDirection: 'row', height: 6, gap: 2, marginTop: 2 }}>
                  {dots.slice(0, 4).map((color, j) => <View key={j} style={{ width: 5, height: 5, borderRadius: 3, backgroundColor: color }} />)}
                  {!!bar && <View style={{ width: 10, height: 5, borderRadius: 2, backgroundColor: bar }} />}
                </View>
              </Pressable>
            );
          })}
        </View>
      </Card>
    </>
  );
}
