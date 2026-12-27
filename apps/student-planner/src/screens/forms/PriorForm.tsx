import { useNavigation } from '@react-navigation/native';
import { useState } from 'react';
import { ScrollView, Text } from 'react-native';
import { useStore } from '../../store';
import { Button, ErrorText, Field, FormActions, Header, Input, useColors, useS } from '../../ui';

const num = (v: string) => Number(v.trim().replace(',', '.'));

/** Điểm tích lũy của các kỳ học trước khi dùng app, để GPA của sinh viên năm 2 trở đi không bị tính thiếu */
export default function PriorForm() {
  const nav = useNavigation<any>();
  const { settings, setSettings } = useStore();
  const s = useS();
  const c = useColors();
  const old = settings.prior;

  const [gpa, setGpa] = useState(old ? String(old.gpa4) : '');
  const [credits, setCredits] = useState(old ? String(old.credits) : '');
  const [error, setError] = useState('');

  const save = async (prior?: { gpa4: number; credits: number }) => {
    await setSettings({ prior });
    nav.goBack();
  };

  const submit = () => {
    const g = num(gpa), n = num(credits);
    if (!gpa.trim() || !(g >= 0 && g <= 4)) return setError('GPA tích lũy phải từ 0 đến 4 (thang 4)');
    if (!(Number.isInteger(n) && n > 0 && n <= 300)) return setError('Số tín chỉ phải là số nguyên từ 1 đến 300');
    save({ gpa4: g, credits: n });
  };

  return (
    <ScrollView style={s.screen} contentContainerStyle={s.formPad} keyboardShouldPersistTaps="handled" automaticallyAdjustKeyboardInsets>
      <Header
        kicker="Điểm tích lũy"
        title="Các kỳ đã học trước"
        sub="Xem số liệu trên bảng điểm hoặc cổng thông tin của trường. Chỉ tính những kỳ bạn không nhập môn học vào app, nếu không sẽ bị cộng hai lần."
      />
      <Field label="GPA tích lũy (thang 4)">
        <Input accessibilityLabel="GPA tích lũy" containerStyle={{ marginBottom: 0 }} icon="ribbon-outline" placeholder="VD: 3.12" keyboardType="decimal-pad" value={gpa} onChangeText={setGpa} />
      </Field>
      <Field label="Số tín chỉ đã học">
        <Input accessibilityLabel="Số tín chỉ đã học" containerStyle={{ marginBottom: 0 }} icon="layers-outline" placeholder="VD: 45" keyboardType="number-pad" value={credits} onChangeText={setCredits} />
      </Field>
      <ErrorText text={error} />
      <FormActions submitLabel="Lưu" onSubmit={submit} onCancel={() => nav.goBack()} />
      {old && <Button icon="trash-outline" title="Bỏ điểm các kỳ trước" color={c.danger} onPress={() => save(undefined)} />}
      <Text style={[s.sub, { textAlign: 'center' }]}>Môn học lại hoặc cải thiện điểm của kỳ trước thì bạn cần tự điều chỉnh hai số này.</Text>
    </ScrollView>
  );
}
