import Ionicons from '@expo/vector-icons/Ionicons';
import {
  KeyboardAvoidingView, Modal, Platform, Pressable, ScrollView, StyleSheet, Switch, Text, TextInput, View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

export const T = {
  bg: '#f6f1e7', ink: '#1d2a22', mute: '#5d6b61', pine: '#1f4d36', pineInk: '#f4efe2', red: '#b3202f',
  tag: '#fffdf7', line: '#e2d9c6', gold: '#d9a441', chip: '#efe8d8', goldInk: '#7a5510', goldBg: '#f3e3c2',
  serif: Platform.select({ ios: 'Georgia', android: 'serif', default: 'Georgia, serif' }),
};

export function H1({ children, style, light }) {
  return <Text style={[s.h1, light && { color: T.pineInk }, style]}>{children}</Text>;
}
export function H2({ children, style }) { return <Text style={[s.h2, style]}>{children}</Text>; }
export function H3({ children, style }) { return <Text style={[s.h3, style]}>{children}</Text>; }
export function Mute({ children, style, numberOfLines }) { return <Text numberOfLines={numberOfLines} style={[s.mute, style]}>{children}</Text>; }
export function Empty({ children }) { return <Text style={s.empty}>{children}</Text>; }

export function Btn({ title, onPress, kind = 'primary', small, icon, style, disabled, accessibilityLabel }) {
  const k = { primary: [s.bPrimary, s.tPrimary], ghost: [s.bGhost, s.tGhost], light: [s.bLight, s.tLight], gold: [s.bGold, s.tGold] }[kind];
  return (
    <Pressable
      accessibilityRole="button" accessibilityLabel={accessibilityLabel || title} disabled={disabled} onPress={onPress}
      style={({ pressed }) => [s.btn, small && s.btnSmall, k[0], pressed && { opacity: 0.75 }, disabled && { opacity: 0.4 }, style]}
    >
      {icon ? <Ionicons name={icon} size={small ? 15 : 18} color={k[1].color} /> : null}
      {title ? <Text style={[s.btnText, small && { fontSize: 14 }, k[1]]}>{title}</Text> : null}
    </Pressable>
  );
}

export function IconBtn({ icon, onPress, label, color = T.mute, size = 20 }) {
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={label} onPress={onPress} hitSlop={6}
      style={({ pressed }) => [s.iconBtn, pressed && { backgroundColor: T.chip }]}>
      <Ionicons name={icon} size={size} color={color} />
    </Pressable>
  );
}

export function Card({ children, style }) { return <View style={[s.card, style]}>{children}</View>; }

export function Check({ checked, onPress, label }) {
  return (
    <Pressable accessibilityRole="checkbox" accessibilityState={{ checked }} accessibilityLabel={label} onPress={onPress} hitSlop={8}
      style={[s.check, checked && s.checkOn]}>
      {checked ? <Ionicons name="checkmark" size={17} color="#fff" /> : null}
    </Pressable>
  );
}

export function Input({ style, multiline, ...props }) {
  return (
    <TextInput placeholderTextColor="#9aa59d" multiline={multiline}
      style={[s.input, multiline && { minHeight: 76, textAlignVertical: 'top', paddingTop: 10 }, style]} {...props} />
  );
}

export function Field({ label, hint, children, style }) {
  return (
    <View style={[{ gap: 5 }, style]}>
      <Text style={s.label}>{label}{hint ? <Text style={s.hint}>  {hint}</Text> : null}</Text>
      {children}
    </View>
  );
}

export function Toggle({ label, value, onValueChange }) {
  return (
    <Pressable onPress={() => onValueChange(!value)} style={s.toggle} accessibilityRole="switch" accessibilityState={{ checked: value }}>
      <Text style={{ flex: 1, fontSize: 16, color: T.ink }}>{label}</Text>
      <Switch value={value} onValueChange={onValueChange} trackColor={{ true: T.pine, false: T.line }} thumbColor="#fff" />
    </Pressable>
  );
}

export function Segmented({ options, value, onChange }) {
  return (
    <View style={s.seg}>
      {options.map(([v, l]) => (
        <Pressable key={v} onPress={() => onChange(v)} accessibilityRole="button" accessibilityState={{ selected: v === value }}
          style={[s.segItem, v === value && s.segOn]}>
          <Text style={[s.segText, v === value && { color: T.bg }]} numberOfLines={1}>{l}</Text>
        </Pressable>
      ))}
    </View>
  );
}

export function Chip({ children, tone }) {
  return <View style={[s.chip, tone === 'red' && { backgroundColor: '#f6dcdf' }]}><Text style={[s.chipText, tone === 'red' && { color: T.red }]}>{children}</Text></View>;
}

export function Sheet({ visible, onClose, title, children, footer }) {
  const ins = useSafeAreaInsets();
  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={{ flex: 1 }}>
        <Pressable style={s.backdrop} onPress={onClose} accessibilityLabel="Close" />
        <View style={[s.sheet, { paddingBottom: Math.max(ins.bottom, 16) }]}>
          <View style={s.sheetHead}>
            <H3 style={{ flex: 1 }}>{title}</H3>
            <IconBtn icon="close" label="Close" onPress={onClose} />
          </View>
          <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={{ gap: 14, paddingBottom: 8 }}>{children}</ScrollView>
          {footer ? <View style={s.sheetFoot}>{footer}</View> : null}
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

export const s = StyleSheet.create({
  h1: { fontFamily: T.serif, fontWeight: '700', fontSize: 32, lineHeight: 36, color: T.ink },
  h2: { fontFamily: T.serif, fontWeight: '700', fontSize: 23, lineHeight: 27, color: T.ink },
  h3: { fontFamily: T.serif, fontWeight: '700', fontSize: 19, lineHeight: 23, color: T.ink },
  mute: { color: T.mute, fontSize: 14 },
  empty: { color: T.mute, fontSize: 14, paddingVertical: 8 },
  btn: { minHeight: 44, paddingHorizontal: 16, borderRadius: 10, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6 },
  btnSmall: { minHeight: 34, paddingHorizontal: 12, borderRadius: 17 },
  btnText: { fontSize: 16, fontWeight: '600' },
  bPrimary: { backgroundColor: T.red }, tPrimary: { color: '#fff' },
  bGhost: { borderWidth: 1.5, borderColor: T.line, backgroundColor: 'transparent' }, tGhost: { color: T.ink },
  bLight: { borderWidth: 1.5, borderColor: 'rgba(255,255,255,.35)' }, tLight: { color: T.pineInk },
  bGold: { backgroundColor: T.gold }, tGold: { color: '#1d2a22' },
  iconBtn: { width: 40, height: 40, borderRadius: 10, alignItems: 'center', justifyContent: 'center' },
  card: { backgroundColor: T.tag, borderWidth: 1.5, borderColor: T.line, borderRadius: 16, padding: 16, gap: 10 },
  check: { width: 26, height: 26, borderRadius: 6, borderWidth: 2, borderColor: '#9aa59d', alignItems: 'center', justifyContent: 'center', backgroundColor: '#fff' },
  checkOn: { backgroundColor: T.pine, borderColor: T.pine },
  input: { minWidth: 0, backgroundColor: '#fff', borderWidth: 1.5, borderColor: T.line, borderRadius: 10, paddingHorizontal: 12, minHeight: 44, fontSize: 16, color: T.ink },
  label: { fontSize: 14, fontWeight: '600', color: T.ink },
  hint: { fontWeight: '400', color: T.mute, fontSize: 13 },
  toggle: { flexDirection: 'row', alignItems: 'center', minHeight: 44, gap: 10 },
  seg: { flexDirection: 'row', backgroundColor: T.chip, borderRadius: 12, padding: 3, gap: 3 },
  segItem: { flex: 1, minHeight: 38, borderRadius: 9, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 8 },
  segOn: { backgroundColor: T.ink },
  segText: { fontSize: 14, fontWeight: '600', color: T.ink },
  chip: { backgroundColor: T.chip, borderRadius: 8, paddingHorizontal: 8, paddingVertical: 2, alignSelf: 'flex-start' },
  chipText: { fontSize: 13, color: T.ink },
  backdrop: { flex: 1, backgroundColor: 'rgba(0,0,0,.45)' },
  sheet: { backgroundColor: T.bg, borderTopLeftRadius: 20, borderTopRightRadius: 20, paddingHorizontal: 18, paddingTop: 10, maxHeight: '88%' },
  sheetHead: { flexDirection: 'row', alignItems: 'center', paddingVertical: 6 },
  sheetFoot: { flexDirection: 'row', gap: 10, paddingTop: 12 },
});
