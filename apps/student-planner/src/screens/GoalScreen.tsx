import { useNavigation } from '@react-navigation/native';
import { useState } from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { useStore } from '../store';
import { letterOf, subjectResult } from '../utils';
import { Field, Header, Input, Section, StatRow, useColors, useS } from '../ui';

const TARGETS = [{ label: 'Xuất sắc', short: 'Xuất sắc', gpa: 3.6 }, { label: 'Giỏi', short: 'Giỏi', gpa: 3.2 }, { label: 'Khá', short: 'Khá', gpa: 2.5 }, { label: 'Trung bình', short: 'TB', gpa: 2 }];

/** Tiến độ tín chỉ so với chương trình đào tạo và GPA cần đạt ở phần còn lại để tốt nghiệp đúng loại mong muốn */
export default function GoalScreen() {
  const nav = useNavigation<any>();
  const { subjects, settings, setSettings } = useStore();
  const s = useS();
  const c = useColors();
  const [total, setTotal] = useState(settings.programCredits ? String(settings.programCredits) : '');
  const target = settings.targetGpa4 ?? 3.2;
  const prior = settings.prior;

  // Chỉ tín chỉ đã đạt (đủ cột điểm, khác F) mới được tích lũy
  const graded = subjects.filter((x) => x.credits > 0).map((x) => ({ credits: x.credits, ...subjectResult(x) }));
  const passed = graded.filter((x) => x.complete && letterOf(x.score!).point > 0);
  const studying = graded.filter((x) => !x.complete).reduce((a, x) => a + x.credits, 0);
  const appCredits = passed.reduce((a, x) => a + x.credits, 0);
  const earned = appCredits + (prior?.credits ?? 0);
  const points = passed.reduce((a, x) => a + letterOf(x.score!).point * x.credits, 0) + (prior ? prior.gpa4 * prior.credits : 0);
  const gpa = earned ? points / earned : 0;

  const program = Number(total) || 0;
  const left = Math.max(0, program - earned);
  const need = left ? (target * program - points) / left : 0;
  const pct = program ? Math.min(100, Math.round((earned / program) * 100)) : 0;

  const onTotal = (v: string) => {
    const clean = v.replace(/\D/g, '').slice(0, 3);
    setTotal(clean);
    setSettings({ programCredits: Number(clean) || undefined });
  };

  const verdict = !program ? ''
    : !left ? `Bạn đã đủ tín chỉ. GPA tích lũy ${gpa.toFixed(2)}.`
    : need > 4 ? `Không còn đạt được: kể cả toàn điểm A, GPA tối đa là ${((points + 4 * left) / program).toFixed(2)}.`
    : need <= 0 ? 'Bạn chắc chắn đạt mức này nếu qua hết các môn còn lại.'
    : `Cần GPA trung bình ${need.toFixed(2)} / 4 cho ${left} tín chỉ còn lại.`;

  return (
    <ScrollView style={s.screen} contentContainerStyle={s.formPad} keyboardShouldPersistTaps="handled" automaticallyAdjustKeyboardInsets>
      <Header kicker="Tiến độ" title="Mục tiêu tốt nghiệp" />
      <Field label="Tổng tín chỉ của chương trình đào tạo">
        <Input accessibilityLabel="Tổng tín chỉ chương trình" containerStyle={{ marginBottom: 0 }} icon="layers-outline" placeholder="VD: 150" keyboardType="number-pad" value={total} onChangeText={onTotal} />
      </Field>

      <Section text="Tiến độ tín chỉ" />
      <View style={{ height: 8, borderRadius: 4, backgroundColor: c.chip, marginBottom: 8 }}>
        <View style={{ width: `${pct}%`, height: 8, borderRadius: 4, backgroundColor: c.success }} />
      </View>
      <StatRow items={[
        { value: String(earned), label: 'Đã đạt' },
        { value: String(studying), label: 'Đang học' },
        { value: program ? String(left) : '–', label: 'Còn lại' },
      ]} />
      <Text style={[s.sub, { marginTop: 6 }]}>
        {program ? `Hoàn thành ${pct}%. ` : ''}GPA trên tín chỉ đã đạt: {earned ? gpa.toFixed(2) : '–'}.
      </Text>

      <Section text="Muốn tốt nghiệp loại" />
      <View style={{ flexDirection: 'row', gap: 6, marginBottom: 6 }}>
        {TARGETS.map((t) => {
          const on = target === t.gpa;
          return (
            <Pressable key={t.label} accessibilityRole="button" accessibilityState={{ selected: on }} onPress={() => setSettings({ targetGpa4: t.gpa })}
              style={{ flex: 1, paddingVertical: 8, alignItems: 'center', borderRadius: 10, borderWidth: 1, borderColor: on ? c.primary : c.border, backgroundColor: on ? c.primarySoft : c.card }}>
              <Text numberOfLines={1} adjustsFontSizeToFit style={{ color: on ? c.primary : c.text, fontWeight: '700', fontSize: 12 }}>{t.short}</Text>
              <Text style={{ color: on ? c.primary : c.muted, fontSize: 12, marginTop: 2 }}>{t.gpa.toFixed(1)}</Text>
            </Pressable>
          );
        })}
      </View>
      {program ? (
        <Text style={[s.title, { marginTop: 6, color: need > 4 && left ? c.danger : c.text }]}>{verdict}</Text>
      ) : (
        <Text style={s.sub}>Nhập tổng tín chỉ để biết GPA cần đạt.</Text>
      )}
      {!prior && (
        <Text style={[s.sub, { marginTop: 12, color: c.primary, fontWeight: '700' }]} onPress={() => nav.navigate('Prior')}>
          Đã học các kỳ trước? Nhập điểm tích lũy để tính đúng.
        </Text>
      )}
    </ScrollView>
  );
}
