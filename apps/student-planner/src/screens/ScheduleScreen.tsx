import { useNavigation } from '@react-navigation/native';
import { useEffect, useLayoutEffect, useState } from 'react';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { FlatList, Modal, Pressable, StyleSheet, Text, View } from 'react-native';
import { MonthCalendar } from '../MonthCalendar';
import { SemesterPicker } from '../SemesterPicker';
import { holidayName, meetsOn, openingDate, weekNo, weekOne } from '../calendar';
import { useScoped, useStore } from '../store';
import type { IconName } from '../types';
import { DAYS, dayKey, examName, inSemester, toHHMM, weekStart } from '../utils';
import { Empty, FAB, Icon, ListRow, useColors, useS } from '../ui';

export default function ScheduleScreen() {
  const { classes, subjects, semester, exams } = useScoped();
  const { semesters, settings } = useStore();
  const insets = useSafeAreaInsets();
  const [adding, setAdding] = useState(false);
  const nav = useNavigation<any>();
  const s = useS();
  const c = useColors();
  const [date, setDate] = useState(() => openingDate(semester, classes, semesters, settings));
  // Đổi học kỳ thì nhảy tới ngày thuộc kỳ đó
  useEffect(() => { setDate(openingDate(semester, classes, semesters, settings)); }, [semester?.id]);

  // Nút về hôm nay nằm trên tiêu đề nên cuộn đi đâu cũng bấm được
  useLayoutEffect(() => {
    nav.setOptions({
      headerRight: () => (
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
          <Pressable accessibilityRole="button" accessibilityLabel="Về hôm nay" onPress={() => setDate(new Date())} hitSlop={8}
            style={({ pressed }) => ({ padding: 6, borderRadius: 8, backgroundColor: c.primarySoft, opacity: pressed ? 0.7 : 1 })}>
            <Icon name="today-outline" size={18} color={c.primary} />
          </Pressable>
          <SemesterPicker />
        </View>
      ),
    });
  }, [nav, c]);

  const classesOn = (d: Date) => classes.filter((x) => meetsOn(x, d, semester, semesters, settings)).sort((a, b) => a.start.localeCompare(b.start));
  const examsOn = (d: Date) => exams.filter((x) => dayKey(new Date(x.date)) === dayKey(d)).sort((a, b) => a.date.localeCompare(b.date));
  const items = classesOn(date);
  const dayExams = examsOn(date);
  const weekday = date.getDay() + 1;
  const info = DAYS.find((d) => d.v === weekday)!;
  const monday = weekStart(date);
  const todayKey = dayKey();
  const first = weekOne(semester, semesters, settings.yearStarts);
  const week = first ? weekNo(date, first) : 0;
  const holiday = holidayName(dayKey(date));
  const add = (screen: string, params: object) => { setAdding(false); nav.navigate(screen, params); };
  const choices: { icon: IconName; label: string; screen: string; params: object }[] = [
    { icon: 'book-outline', label: 'Thêm tiết học', screen: 'ClassForm', params: { weekday } },
    { icon: 'school-outline', label: 'Thêm lịch thi', screen: 'ExamForm', params: { date: dayKey(date) } },
  ];

  return (
    <View style={s.screen}>
      <FlatList
        contentContainerStyle={s.pad}
        data={items}
        keyExtractor={(x) => x.id}
        ListHeaderComponent={
          <>
            <View style={{ flexDirection: 'row', marginBottom: 10 }}>
              {DAYS.map((d, i) => {
                const day = new Date(monday.getFullYear(), monday.getMonth(), monday.getDate() + i);
                const active = d.v === weekday;
                const fg = active ? c.onPrimary : dayKey(day) === todayKey ? c.primary : c.muted;
                return (
                  <Pressable key={d.v} onPress={() => setDate(day)} style={{ flex: 1, alignItems: 'center', paddingVertical: 6, borderRadius: 8, backgroundColor: active ? c.primary : 'transparent' }}>
                    <Text style={{ color: fg, fontWeight: '700', fontSize: 12 }}>{d.label}</Text>
                    <Text style={{ color: active ? c.onPrimary : c.text, fontWeight: '800', fontSize: 15 }}>{day.getDate()}</Text>
                    <View style={{ width: 4, height: 4, borderRadius: 2, marginTop: 3, backgroundColor: classesOn(day).length ? (active ? c.onPrimary : c.text) : 'transparent' }} />
                  </Pressable>
                );
              })}
            </View>
            <MonthCalendar selected={date} onSelect={setDate}
              markOf={(d) => ({ dots: classesOn(d).map((x) => subjects.find((q) => q.id === x.subjectId)?.color ?? c.muted), exam: examsOn(d).length > 0, holiday: !!holidayName(dayKey(d)) })} />
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', alignItems: 'baseline', columnGap: 8, marginTop: 6, marginBottom: 2 }}>
              <Text style={{ fontSize: 20, fontWeight: '800', letterSpacing: -0.5, color: c.text }}>{info.full}, {date.getDate()}/{date.getMonth() + 1}</Text>
              <Text style={[s.sub, { marginTop: 0 }]}>{items.length ? `${items.length} tiết học` : 'Không có tiết học'}{dayExams.length ? ` · ${dayExams.length} lịch thi` : ''}{dayKey(date) === todayKey ? ' · Hôm nay' : ''}{week > 0 ? ` · Tuần ${week}` : ''}</Text>
            </View>
            {!!holiday && <Text style={[s.title, { color: c.danger, marginBottom: 6 }]}>{holiday}{settings.skipHolidays ? ' · nghỉ học' : ''}</Text>}
          </>
        }
        ListEmptyComponent={dayExams.length ? undefined : <Empty icon="cafe-outline" text={holiday && settings.skipHolidays ? 'Ngày nghỉ lễ' : inSemester(dayKey(date), semester) ? 'Bấm + để thêm tiết học hoặc lịch thi' : 'Ngày này nằm ngoài thời gian học kỳ'} />}
        ListFooterComponent={
          <>
            {dayExams.map((x) => (
              <ListRow key={x.id} last onPress={() => nav.navigate('ExamDetail', { id: x.id })}>
                <View style={{ width: 58 }}>
                  <Text style={{ color: c.danger, fontWeight: '800', fontSize: 15, fontVariant: ['tabular-nums'] }}>{toHHMM(new Date(x.date))}</Text>
                  <Text style={{ color: c.muted, fontSize: 12 }}>Thi</Text>
                </View>
                <View style={{ width: 3, alignSelf: 'stretch', borderRadius: 2, marginRight: 12, backgroundColor: c.danger }} />
                <View style={{ flex: 1 }}>
                  <Text style={s.title}>{examName(x, subjects)}</Text>
                  <Text style={s.sub}>{x.room ? `Phòng ${x.room}` : 'Chưa có phòng'} · {x.durationMin} phút</Text>
                </View>
                <Icon name="chevron-forward" size={18} color={c.muted} />
              </ListRow>
            ))}
          </>
        }
        renderItem={({ item: x, index }) => {
          const sub = subjects.find((q) => q.id === x.subjectId);
          return (
            <ListRow last={index === items.length - 1} onPress={() => nav.navigate('ClassDetail', { id: x.id })}>
              <View style={{ width: 58 }}>
                <Text style={{ color: c.text, fontWeight: '800', fontSize: 15, fontVariant: ['tabular-nums'] }}>{x.start}</Text>
                <Text style={{ color: c.muted, fontSize: 12, fontVariant: ['tabular-nums'] }}>{x.end}</Text>
              </View>
              <View style={{ width: 3, alignSelf: 'stretch', borderRadius: 2, marginRight: 12, backgroundColor: sub?.color ?? c.border }} />
              <View style={{ flex: 1 }}>
                <Text style={s.title}>{sub?.name ?? 'Môn học'}</Text>
                <Text style={s.sub}>{x.room || 'Chưa có phòng'}{sub?.teacher ? ` · ${sub.teacher}` : ''}</Text>
              </View>
              <Icon name="chevron-forward" size={18} color={c.muted} />
            </ListRow>
          );
        }}
      />
      <FAB onPress={() => setAdding(true)} />

      <Modal visible={adding} transparent animationType="slide" onRequestClose={() => setAdding(false)}>
        <View style={{ flex: 1, justifyContent: 'flex-end' }}>
          <Pressable accessibilityLabel="Đóng" onPress={() => setAdding(false)} style={[StyleSheet.absoluteFill, { backgroundColor: '#00000066' }]} />
          <View style={{ backgroundColor: c.bg, borderTopLeftRadius: 16, borderTopRightRadius: 16, paddingHorizontal: 20, paddingTop: 12, paddingBottom: insets.bottom + 12 }}>
            <Text style={[s.kicker, { marginBottom: 4 }]}>{info.full}, {date.getDate()}/{date.getMonth() + 1}</Text>
            {choices.map((x, i) => (
              <ListRow key={x.screen} last={i === choices.length - 1} onPress={() => add(x.screen, x.params)}>
                <Icon name={x.icon} size={22} color={c.primary} />
                <Text style={[s.title, { flex: 1, marginLeft: 14 }]}>{x.label}</Text>
                <Icon name="chevron-forward" size={18} color={c.muted} />
              </ListRow>
            ))}
          </View>
        </View>
      </Modal>
    </View>
  );
}
