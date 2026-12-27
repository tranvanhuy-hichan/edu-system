import { useNavigation } from '@react-navigation/native';
import { useState } from 'react';
import { ScrollView, Text } from 'react-native';
import { profileComplete, useStore } from '../../store';
import { ErrorText, Field, FormActions, Header, Input, useS } from '../../ui';

export default function ProfileForm() {
  const nav = useNavigation<any>();
  const { profile, saveProfile } = useStore();
  const s = useS();
  const firstTime = !profileComplete(profile);

  const [name, setName] = useState(profile.name);
  const [studentId, setStudentId] = useState(profile.studentId);
  const [school, setSchool] = useState(profile.school);
  const [className, setClassName] = useState(profile.className);
  const [error, setError] = useState('');

  const submit = () => {
    if (!school.trim()) return setError('Vui lòng nhập tên trường');
    if (!className.trim()) return setError('Vui lòng nhập lớp');
    saveProfile({ name, studentId, school, className });
    nav.goBack();
  };

  return (
    <ScrollView style={s.screen} contentContainerStyle={s.formPad} keyboardShouldPersistTaps="handled" automaticallyAdjustKeyboardInsets>
      <Header
        kicker={firstTime ? 'Chào mừng bạn' : 'Hồ sơ'}
        title={firstTime ? 'Hoàn tất hồ sơ sinh viên' : 'Hồ sơ sinh viên'}
        sub="Thông tin này chỉ lưu trên máy bạn, dùng để cá nhân hóa lời chào và thông báo."
      />
      <Field label="Họ và tên"><Input accessibilityLabel="Họ và tên" containerStyle={{ marginBottom: 0 }} icon="person-outline" placeholder="VD: Trần Văn Huy" value={name} onChangeText={setName} /></Field>
      <Field label="Mã sinh viên"><Input accessibilityLabel="Mã sinh viên" containerStyle={{ marginBottom: 0 }} icon="id-card-outline" placeholder="Không bắt buộc" value={studentId} onChangeText={setStudentId} autoCapitalize="characters" /></Field>
      <Field label="Trường *"><Input accessibilityLabel="Trường" containerStyle={{ marginBottom: 0 }} icon="school-outline" placeholder="VD: Đại học Bách khoa Đà Nẵng" value={school} onChangeText={setSchool} /></Field>
      <Field label="Lớp sinh hoạt *"><Input accessibilityLabel="Lớp" containerStyle={{ marginBottom: 0 }} icon="people-outline" placeholder="VD: 22T_DT1" value={className} onChangeText={setClassName} autoCapitalize="characters" /></Field>
      <ErrorText text={error} />
      <FormActions submitLabel="Lưu hồ sơ" cancelLabel={firstTime ? 'Để sau' : 'Hủy'} onSubmit={submit} onCancel={() => nav.goBack()} />
      {firstTime && <Text style={[s.sub, { textAlign: 'center' }]}>Bạn có thể cập nhật lại bất cứ lúc nào trong Cài đặt.</Text>}
    </ScrollView>
  );
}
