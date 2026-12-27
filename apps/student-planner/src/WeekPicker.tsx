import { useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { fmtWeeks } from './calendar';
import { useColors, useS } from './ui';

/**
 * Chọn tuần học, có thể ngắt quãng. Chạm tuần đầu rồi giữ tuần cuối để chọn cả đoạn,
 * chạm từng tuần để bật / tắt. Không chọn gì nghĩa là học tất cả các tuần.
 */
export function WeekPicker({ value, total, onChange }: { value: number[]; total: number; onChange: (weeks: number[]) => void }) {
  const s = useS();
  const c = useColors();
  const [anchor, setAnchor] = useState<number>();
  const all = Array.from({ length: Math.max(total, ...value) }, (_, i) => i + 1);
  const range = (a: number, b: number) => all.filter((n) => n >= Math.min(a, b) && n <= Math.max(a, b));

  const tap = (n: number) => {
    setAnchor(n);
    onChange(value.includes(n) ? value.filter((x) => x !== n) : [...value, n].sort((a, b) => a - b));
  };
  const hold = (n: number) => {
    if (anchor === undefined) return tap(n);
    onChange([...new Set([...value, ...range(anchor, n)])].sort((a, b) => a - b));
  };

  return (
    <View>
      <View style={{ flexDirection: 'row', gap: 6, marginBottom: 8 }}>
        {[
          { label: 'Tất cả', active: !value.length, pick: () => { setAnchor(undefined); onChange([]); } },
          { label: 'Tuần lẻ', active: false, pick: () => onChange(all.filter((n) => n % 2)) },
          { label: 'Tuần chẵn', active: false, pick: () => onChange(all.filter((n) => !(n % 2))) },
        ].map((x) => (
          <Pressable key={x.label} accessibilityRole="button" accessibilityState={{ selected: x.active }} onPress={x.pick}
            style={{ flex: 1, paddingVertical: 10, alignItems: 'center', borderRadius: 10, borderWidth: 1, borderColor: x.active ? c.primary : c.border, backgroundColor: x.active ? c.primarySoft : c.card }}>
            <Text numberOfLines={1} style={{ color: x.active ? c.primary : c.text, fontWeight: '700', fontSize: 13 }}>{x.label}</Text>
          </Pressable>
        ))}
      </View>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap' }}>
        {all.map((n) => {
          const on = value.includes(n);
          return (
            <View key={n} style={{ width: '14.285%', padding: 2 }}>
              <Pressable accessibilityRole="button" accessibilityLabel={`Tuần ${n}`} accessibilityState={{ selected: on }}
                onPress={() => tap(n)} onLongPress={() => hold(n)}
                style={{ paddingVertical: 9, alignItems: 'center', borderRadius: 8, backgroundColor: on ? c.primary : c.chip }}>
                <Text style={{ color: on ? c.onPrimary : c.text, fontWeight: '700', fontSize: 13 }}>{n}</Text>
              </Pressable>
            </View>
          );
        })}
      </View>
      <Text style={[s.sub, { marginTop: 6 }]}>
        {value.length ? `Đã chọn tuần ${fmtWeeks(value)}. ` : 'Đang học tất cả các tuần trong học kỳ. '}Chạm một tuần rồi nhấn giữ tuần khác để chọn cả đoạn.
      </Text>
    </View>
  );
}
