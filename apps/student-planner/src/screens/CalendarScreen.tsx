import { useNavigation } from '@react-navigation/native';
import { useEffect, useState } from 'react';
import { ScrollView, Text, View } from 'react-native';
import { MonthCalendar } from '../MonthCalendar';
import { holidayName, meetsOn, openingDate } from '../calendar';
import { useScoped, useStore } from '../store';
import { DAYS, dayKey, fmtDateTime, PRIORITIES } from '../utils';
import { Empty, ListRow, Section, useColors, useS } from '../ui';

export default function CalendarScreen() {
  const { classes, deadlines, subjects, semester, exams } = useScoped();
  const { semesters, settings } = useStore();
  const nav = useNavigation<any>();
  const s = useS();
  const c = useColors();
  const [selected, setSelected] = useState(() => openingDate(semester, classes, semesters, settings));
  useEffect(() => { setSelected(openingDate(semester, classes, semesters, settings)); }, [semester?.id]);

  const byDay: Record<string, typeof deadlines> = {};
  deadlines.forEach((d) => { (byDay[dayKey(new Date(d.due))] ??= []).push(d); });

  const selKey = dayKey(selected);
  const selDeadlines = (byDay[selKey] ?? []).sort((a, b) => a.due.localeCompare(b.due));
  const classesOn = (d: Date) => classes.filter((x) => meetsOn(x, d, semester, semesters, settings)).sort((a, b) => a.start.localeCompare(b.start));
  const selClasses = classesOn(selected);
  const markOf = (d: Date) => {
    const due = byDay[dayKey(d)] ?? [];
    const open = due.find((x) => !x.done);
    return {
      dots: classesOn(d).map((x) => subjects.find((q) => q.id === x.subjectId)?.color ?? c.muted),
      bar: due.length ? (open ? PRIORITIES[open.priority].color : c.muted) : undefined,
      holiday: !!holidayName(dayKey(d)),
      exam: exams.some((x) => dayKey(new Date(x.date)) === dayKey(d)),
    };
  };

  return (
    <ScrollView style={s.screen} contentContainerStyle={s.pad}>
      <MonthCalendar selected={selected} onSelect={setSelected} markOf={markOf} />
      <Text style={[s.sub, { marginTop: 0 }]}>Chấm tròn: môn học · Vạch ngang: bài tập đến hạn · Viền đỏ: có thi · Số đỏ: ngày lễ</Text>

      {!!holidayName(selKey) && <Text style={[s.title, { color: c.danger, marginTop: 8 }]}>{holidayName(selKey)}</Text>}
      <Section text={`Bài tập ngày ${selected.toLocaleDateString('vi-VN')}`} />
      {selDeadlines.length === 0 && <Empty text="Không có bài tập" />}
      {selDeadlines.map((d, i) => (
        <ListRow key={d.id} last={i === selDeadlines.length - 1} onPress={() => nav.navigate('DeadlineDetail', { id: d.id })}>
          <View style={{ width: 4, alignSelf: 'stretch', borderRadius: 2, marginRight: 12, backgroundColor: subjects.find((x) => x.id === d.subjectId)?.color ?? c.border }} />
          <View style={{ flex: 1 }}>
            <Text style={[s.title, d.done && { textDecorationLine: 'line-through', color: c.muted }]}>{d.title}</Text>
            <Text style={s.sub}>{subjects.find((x) => x.id === d.subjectId)?.name ?? 'Chưa gắn môn'} · {fmtDateTime(d.due)}</Text>
          </View>
        </ListRow>
      ))}

      <Section text={`Lịch học (${DAYS.find((d) => d.v === selected.getDay() + 1)?.full})`} />
      {selClasses.length === 0 && <Empty text="Không có tiết học" />}
      {selClasses.map((x, i) => {
        const sub = subjects.find((q) => q.id === x.subjectId);
        return (
          <ListRow key={x.id} last={i === selClasses.length - 1} onPress={() => nav.navigate('ClassDetail', { id: x.id })}>
            <View style={{ width: 4, alignSelf: 'stretch', borderRadius: 2, marginRight: 12, backgroundColor: sub?.color ?? c.border }} />
            <View style={{ flex: 1 }}>
              <Text style={s.title}>{sub?.name ?? 'Môn học'}</Text>
              <Text style={s.sub}>{x.start} – {x.end} · {x.room || 'Chưa có phòng'}</Text>
            </View>
          </ListRow>
        );
      })}
    </ScrollView>
  );
}
