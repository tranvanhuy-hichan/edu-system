import { useNavigation, useRoute } from '@react-navigation/native';
import { useState } from 'react';
import { ScrollView, Text, View } from 'react-native';
import { DateTimeField } from '../../DateTimeField';
import { academicYear, semesterName, weekOne, yearLabel } from '../../calendar';
import { useStore } from '../../store';
import type { Semester } from '../../types';
import { Button, Chip, Chips, confirm, ErrorText, FormActions, FormCard, FormLabel, IconButton, useColors, useS } from '../../ui';

/** Đoán năm học và kỳ của dữ liệu cũ từ tên hoặc ngày bắt đầu, chỉ để điền sẵn */
function guess(old?: Semester): { year: number; term?: 1 | 2 } {
  const year = old?.name.match(/(20\d\d)\s*-/)?.[1];
  const term = old?.name.match(/HK\s*([12])\b/i)?.[1];
  const date = old?.start ? new Date(old.start) : new Date();
  return { year: year ? Number(year) : academicYear(date), term: term ? (Number(term) as 1 | 2) : undefined };
}

function OptionalDate({ label, value, onChange }: { label: string; value?: Date; onChange: (d?: Date) => void }) {
  const c = useColors();
  return (
    <View style={{ flex: 1, minWidth: 170, gap: 6 }}>
      <FormLabel>{label}</FormLabel>
      {value ? (
        <View style={{ flexDirection: 'row', alignItems: 'center' }}>
          <View style={{ flex: 1, minWidth: 0 }}><DateTimeField mode="date" accessibilityLabel={label} value={value} onChange={onChange} style={{ marginBottom: 0 }} /></View>
          <IconButton name="close" color={c.muted} onPress={() => onChange(undefined)} />
        </View>
      ) : (
        <Button icon="add" title="Chọn ngày" color={c.muted} onPress={() => onChange(new Date())} />
      )}
    </View>
  );
}

export default function SemesterForm() {
  const params = (useRoute().params ?? {}) as { id?: string; year?: number; term?: 1 | 2 };
  const { id } = params;
  const nav = useNavigation<any>();
  const { semesters, currentSemesterId, subjects, settings, setSettings, addSemester, updateSemester, setCurrentSemester, archiveSemester, removeSemester } = useStore();
  const s = useS();
  const c = useColors();
  const old = semesters.find((x) => x.id === id);
  const init = old?.year !== undefined ? { year: old.year, term: old.term } : old ? guess(old) : { year: params.year ?? academicYear(new Date()), term: params.term };

  const [year, setYear] = useState(init.year);
  const [term, setTerm] = useState(init.term);
  const [start, setStart] = useState<Date | undefined>(old?.start ? new Date(old.start) : undefined);
  const [end, setEnd] = useState<Date | undefined>(old?.end ? new Date(old.end) : undefined);
  const [week1, setWeek1] = useState<Date | undefined>(settings.yearStarts?.[init.year] ? new Date(settings.yearStarts[init.year]) : undefined);
  const [error, setError] = useState('');

  const others = semesters.filter((x) => x.id !== id);
  const taken = (t: 1 | 2) => others.some((x) => x.year === year && x.term === t);
  // Tên riêng do người dùng đặt trước đây (kể cả "HK hè") được giữ lại
  const keepName = old && !/^(HK\s*[12]\b|Học kỳ hiện tại$)/i.test(old.name);
  const draft: Semester = { id: id ?? '', name: '', archived: false, year, start: start?.toISOString() };
  const auto = weekOne(draft, [...others, draft]);

  const pickYear = (y: number) => {
    setYear(y);
    setWeek1(settings.yearStarts?.[y] ? new Date(settings.yearStarts[y]) : undefined);
  };

  const submit = async () => {
    if (!term) return setError('Vui lòng chọn học kỳ 1 hoặc 2');
    if (taken(term)) return setError(`Năm học ${yearLabel(year)} đã có HK${term}`);
    if (start && end && end < start) return setError('Ngày kết thúc phải sau ngày bắt đầu');
    const data = { name: keepName ? old.name : semesterName(year, term), year, term, start: start?.toISOString(), end: end?.toISOString() };
    const yearStarts = { ...settings.yearStarts };
    if (week1) yearStarts[year] = week1.toISOString();
    else delete yearStarts[year];
    setSettings({ yearStarts });
    if (id) updateSemester(id, data);
    else await addSemester(data);
    nav.goBack();
  };

  const isCurrent = id === currentSemesterId;
  const count = id ? subjects.filter((x) => x.semesterId === id).length : 0;

  return (
    <ScrollView style={s.screen} contentContainerStyle={s.formPad} keyboardShouldPersistTaps="handled" automaticallyAdjustKeyboardInsets>
      <View style={{ marginBottom: 14 }}>
        <View style={{ width: 32, height: 4, borderRadius: 2, backgroundColor: c.primary, marginBottom: 10 }} />
        <Text style={{ color: c.text, fontSize: 26, fontWeight: '800' }}>{keepName ? old.name : term ? semesterName(year, term) : `Năm học ${yearLabel(year)}`}</Text>
        {!id && <Text style={s.sub}>Học kỳ mới sẽ được chọn làm học kỳ đang dùng.</Text>}
        {!!old && old.year === undefined && <Text style={s.sub}>“{old.name}” chưa thuộc năm học nào. Chọn năm và kỳ; môn học, điểm và lịch giữ nguyên.</Text>}
      </View>

      <FormCard icon="school" title="Năm học">
        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
          <IconButton name="chevron-back" color={c.text} onPress={() => pickYear(year - 1)} />
          <Text style={{ color: c.text, fontSize: 19, fontWeight: '800' }}>{yearLabel(year)}</Text>
          <IconButton name="chevron-forward" color={c.text} onPress={() => pickYear(year + 1)} />
        </View>
        <Chips>
          {([1, 2] as const).map((t) => <Chip key={t} label={taken(t) ? `Học kỳ ${t} (đã có)` : `Học kỳ ${t}`} active={term === t} onPress={() => setTerm(t)} />)}
        </Chips>
      </FormCard>

      <FormCard icon="calendar" title="Thời gian (không bắt buộc)">
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10 }}>
          <OptionalDate label="Bắt đầu" value={start} onChange={setStart} />
          <OptionalDate label="Kết thúc" value={end} onChange={setEnd} />
        </View>
      </FormCard>

      <FormCard icon="calendar-number" title={`Tuần học năm ${yearLabel(year)}`}>
        <View style={{ flexDirection: 'row' }}>
          <OptionalDate label="Ngày bắt đầu tuần 1" value={week1} onChange={setWeek1} />
        </View>
        <Text style={[s.sub, { marginBottom: 12 }]}>
          {week1 ? 'Cả hai học kỳ của năm học đếm tuần từ ngày này.' : auto ? `Đang tự tính tuần 1 từ ${auto.toLocaleDateString('vi-VN')}.` : 'Để trống thì lấy ngày bắt đầu học kỳ 1.'}
        </Text>
        <FormLabel>Số tuần của năm học</FormLabel>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 14 }}>
          <IconButton name="remove-circle-outline" size={30} color={c.text} onPress={() => setSettings({ yearWeeks: Math.max(20, settings.yearWeeks - 1) })} />
          <Text style={{ color: c.text, fontSize: 17, fontWeight: '800' }}>{settings.yearWeeks} tuần</Text>
          <IconButton name="add-circle-outline" size={30} color={c.text} onPress={() => setSettings({ yearWeeks: Math.min(53, settings.yearWeeks + 1) })} />
        </View>
      </FormCard>

      <ErrorText text={error} />
      <FormActions submitLabel={id ? 'Lưu thay đổi' : 'Tạo học kỳ'} onSubmit={submit} onCancel={() => nav.goBack()} />

      {old && (
        <View style={{ marginTop: 18 }}>
          <Text style={[s.kicker, { marginBottom: 10 }]}>Quản lý học kỳ</Text>
          {!isCurrent && !old.archived && <Button icon="swap-horizontal" title="Dùng học kỳ này" onPress={async () => { await setCurrentSemester(old.id); nav.goBack(); }} />}
          <Button
            icon={old.archived ? 'arrow-undo-outline' : 'archive-outline'}
            title={old.archived ? 'Bỏ lưu trữ' : 'Lưu trữ học kỳ'}
            color={c.muted}
            onPress={async () => { await archiveSemester(old.id, !old.archived); nav.goBack(); }}
          />
          {!old.archived && <Text style={[s.sub, { marginBottom: 12 }]}>Học kỳ lưu trữ vẫn giữ nguyên điểm để tính điểm trung bình các học kỳ, nhưng không còn nhắc lịch học hay bài tập.</Text>}
          {semesters.length > 1 && (
            <Button icon="trash-outline" title="Xóa học kỳ" color={c.danger}
              onPress={() => confirm(`Xóa “${old.name}”? ${count ? `${count} môn học cùng lịch, bài tập và ghi chú của kỳ này sẽ bị xóa.` : ''}`, async () => { nav.goBack(); await removeSemester(old.id); })} />
          )}
        </View>
      )}
    </ScrollView>
  );
}
