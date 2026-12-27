import { useNavigation } from '@react-navigation/native';
import { Pressable, SectionList, Text, View } from 'react-native';
import { academicYear, yearLabel } from '../calendar';
import { useStore } from '../store';
import type { Semester } from '../types';
import { computeAvg, cumulative, rank } from '../utils';
import { Empty, FAB, Icon, ListRow, Pill, useColors, useS } from '../ui';

const fmt = (iso?: string) => (iso ? new Date(iso).toLocaleDateString('vi-VN', { day: 'numeric', month: 'numeric', year: 'numeric' }) : undefined);

export default function SemesterListScreen() {
  const { semesters, currentSemesterId, subjects, setCurrentSemester } = useStore();
  const prior = useStore((st) => st.settings.prior);
  const nav = useNavigation<any>();
  const s = useS();
  const c = useColors();

  const cum = cumulative(subjects, prior);
  // Dữ liệu cũ chưa có năm học đứng đầu để người dùng xếp; còn lại gom theo năm, mới nhất trước
  const unplaced = semesters.filter((x) => x.year === undefined);
  const years = [...new Set(semesters.flatMap((x) => (x.year === undefined ? [] : [x.year])))].sort((a, b) => b - a);
  const sections: { key: string; year?: number; data: Semester[] }[] = [
    ...(unplaced.length ? [{ key: 'none', data: unplaced }] : []),
    ...years.map((year) => ({ key: String(year), year, data: semesters.filter((x) => x.year === year).sort((a, b) => a.term! - b.term!) })),
  ];

  /** Kỳ trống kế tiếp sau học kỳ mới nhất */
  const nextSlot = () => {
    if (!years.length) return { year: academicYear(new Date()), term: 1 };
    const terms = semesters.filter((x) => x.year === years[0]).map((x) => x.term);
    return terms.includes(2) ? { year: years[0] + 1, term: 1 } : { year: years[0], term: 2 };
  };

  return (
    <View style={s.screen}>
      <SectionList
        contentContainerStyle={s.pad}
        sections={sections}
        stickySectionHeadersEnabled={false}
        renderSectionHeader={({ section }) => {
          if (section.year === undefined)
            return (
              <View style={{ marginTop: 14 }}>
                <Text style={[s.title, { color: c.danger }]}>Chưa xếp năm học</Text>
                <Text style={s.sub}>Bấm vào học kỳ để chọn năm học. Dữ liệu được giữ nguyên.</Text>
              </View>
            );
          const g = computeAvg(subjects.filter((q) => section.data.some((x) => x.id === q.semesterId)));
          const gpa = g.final.credits ? g.final : g.provisional;
          return (
            <View style={{ flexDirection: 'row', alignItems: 'baseline', justifyContent: 'space-between', marginTop: 14 }}>
              <Text style={s.title}>Năm học {yearLabel(section.year)}</Text>
              {gpa.credits > 0 && <Text style={s.sub}>GPA năm {gpa.avg4.toFixed(2)}</Text>}
            </View>
          );
        }}
        renderSectionFooter={({ section }) => {
          const year = section.year;
          if (year === undefined) return null;
          const missing = ([1, 2] as const).filter((t) => !section.data.some((x) => x.term === t));
          return (
            <>
              {missing.map((term) => (
                <Pressable key={term} accessibilityRole="button" onPress={() => nav.navigate('SemesterForm', { year, term })} style={{ flexDirection: 'row', alignItems: 'center', gap: 8, paddingVertical: 12 }}>
                  <Icon name="add-circle-outline" size={20} color={c.primary} />
                  <Text style={{ color: c.primary, fontWeight: '700' }}>Thêm học kỳ {term}</Text>
                </Pressable>
              ))}
            </>
          );
        }}
        keyExtractor={(x) => x.id}
        ListHeaderComponent={
          <View style={{ marginBottom: 8, paddingBottom: 12, borderBottomWidth: 1, borderBottomColor: c.border }}>
            <Text style={s.kicker}>Điểm trung bình tích lũy</Text>
            <View style={{ flexDirection: 'row', alignItems: 'baseline', marginTop: 2 }}>
              {cum.credits ? (
                <>
                  <Text style={{ fontSize: 40, fontWeight: '800', letterSpacing: -1.5, color: c.primary, fontVariant: ['tabular-nums'] }}>{cum.avg4.toFixed(2)}</Text>
                  <Text style={{ fontSize: 16, color: c.muted, fontWeight: '600' }}> / 4 · {rank(cum.avg4)}</Text>
                </>
              ) : (
                <Text style={[s.sub, { marginTop: 6 }]}>Nhập điểm cho các môn học để tính điểm trung bình.</Text>
              )}
            </View>
            <Text style={[s.sub, { marginTop: 2 }]}>{years.length ? `${years.length} năm học · ` : ''}{semesters.length} học kỳ · {subjects.length} môn học{cum.credits ? ` · ${cum.credits} tín chỉ` : ''}{cum.app.credits ? ` · Hệ 10${prior ? ' (kỳ trong app)' : ''}: ${cum.app.avg10.toFixed(2)}` : ''}</Text>
            <Pressable accessibilityRole="button" onPress={() => nav.navigate('Prior')} hitSlop={8} style={{ flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 10 }}>
              <Icon name={prior ? 'create-outline' : 'add-circle-outline'} size={18} color={c.primary} />
              <Text style={{ flex: 1, color: c.primary, fontWeight: '700', fontSize: 13 }}>
                {prior ? `Các kỳ trước: ${prior.gpa4.toFixed(2)} · ${prior.credits} tín chỉ` : 'Nhập điểm tích lũy các kỳ đã học trước'}
              </Text>
            </Pressable>
            <Pressable accessibilityRole="button" onPress={() => nav.navigate('Goal')} hitSlop={8} style={{ flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 12 }}>
              <Icon name="trophy-outline" size={18} color={c.primary} />
              <Text style={{ flex: 1, color: c.primary, fontWeight: '700', fontSize: 13 }}>Mục tiêu tốt nghiệp và tiến độ tín chỉ</Text>
            </Pressable>
          </View>
        }
        ListEmptyComponent={<Empty icon="school-outline" text="Chưa có học kỳ nào" />}
        renderItem={({ item: x, index, section }) => {
          const subs = subjects.filter((q) => q.semesterId === x.id);
          const g = computeAvg(subs);
          const gpa = g.final.credits ? g.final : g.provisional;
          const isCur = x.id === currentSemesterId;
          const range = [fmt(x.start), fmt(x.end)].filter(Boolean).join(' – ');
          return (
            <ListRow last={index === section.data.length - 1} onPress={() => nav.navigate('SemesterForm', { id: x.id })}>
              <Pressable
                hitSlop={10}
                disabled={x.archived}
                onPress={() => !isCur && setCurrentSemester(x.id)}
                style={{ marginRight: 14 }}>
                <View style={{ width: 24, height: 24, borderRadius: 12, borderWidth: 2, borderColor: isCur ? c.primary : c.border, alignItems: 'center', justifyContent: 'center', opacity: x.archived ? 0.4 : 1 }}>
                  {isCur && <View style={{ width: 12, height: 12, borderRadius: 6, backgroundColor: c.primary }} />}
                </View>
              </Pressable>
              <View style={{ flex: 1, opacity: x.archived ? 0.6 : 1 }}>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                  <Text style={s.title}>{x.name}</Text>
                  {isCur && <Pill text="Đang dùng" color={c.primary} />}
                  {x.archived && <Pill text="Đã lưu trữ" color={c.muted} icon="archive-outline" />}
                </View>
                <Text style={s.sub}>{range || 'Chưa đặt thời gian'}</Text>
                <Text style={[s.sub, { fontSize: 12 }]}>{subs.length} môn học</Text>
              </View>
              {gpa.credits > 0 && <Text style={{ fontSize: 20, fontWeight: '800', color: c.text, marginRight: 8, fontVariant: ['tabular-nums'] }}>{gpa.avg4.toFixed(2)}</Text>}
              <Icon name="chevron-forward" size={18} color={c.muted} />
            </ListRow>
          );
        }}
      />
      <FAB bottom={28} onPress={() => nav.navigate('SemesterForm', nextSlot())} />
    </View>
  );
}
