import DateTimePicker from '@react-native-community/datetimepicker';
import { useEffect, useState } from 'react';
import { Platform, Pressable, Text, View } from 'react-native';
import { iso, ymd } from '../lib/core';
import { Btn, Input, Sheet, T, s } from '../ui';

const label = (v) => {
  const p = ymd(v);
  return p ? new Date(p[0], p[1], p[2]).toLocaleDateString(undefined, { month: 'long', day: 'numeric', year: 'numeric' }) : '';
};

// A date stored as "YYYY-MM-DD". Native pickers on phones, a typed field on the web.
export default function DateField({ value, onChange, placeholder = 'Pick a date', accessibilityLabel }) {
  const [open, setOpen] = useState(false);
  const [draft, setDraft] = useState(value || '');
  useEffect(() => setDraft(value || ''), [value]);
  const p = ymd(value);
  const date = p ? new Date(p[0], p[1], p[2]) : new Date(2000, 0, 1);

  if (Platform.OS === 'web') {
    return (
      <Input value={draft} placeholder="YYYY-MM-DD" accessibilityLabel={accessibilityLabel} autoCorrect={false}
        onChangeText={(t) => { setDraft(t); if (ymd(t) || t === '') onChange(t); }} />
    );
  }

  return (
    <View>
      <Pressable accessibilityRole="button" accessibilityLabel={accessibilityLabel} onPress={() => setOpen(true)}
        style={[s.input, { justifyContent: 'center' }]}>
        <Text style={{ fontSize: 16, color: value ? T.ink : '#9aa59d' }}>{value ? label(value) : placeholder}</Text>
      </Pressable>
      {open && Platform.OS === 'android' ? (
        <DateTimePicker value={date} mode="date" onChange={(e, d) => { setOpen(false); if (e.type === 'set' && d) onChange(iso(d)); }} />
      ) : null}
      {Platform.OS === 'ios' ? (
        <Sheet visible={open} onClose={() => setOpen(false)} title="Pick a date"
          footer={<>
            {value ? <Btn kind="ghost" title="Clear" style={{ flex: 1 }} onPress={() => { onChange(''); setOpen(false); }} /> : null}
            <Btn title="Done" style={{ flex: 1 }} onPress={() => { if (!value) onChange(iso(date)); setOpen(false); }} />
          </>}>
          <DateTimePicker value={date} mode="date" display="spinner" onChange={(e, d) => d && onChange(iso(d))} />
        </Sheet>
      ) : null}
    </View>
  );
}
