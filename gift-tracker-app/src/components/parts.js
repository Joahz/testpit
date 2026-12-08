import Ionicons from '@expo/vector-icons/Ionicons';
import { Link } from 'expo-router';
import { useState } from 'react';
import { Linking, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { STATUSES, STATUS_LABEL, SIZES, countdown, isLink, isStuff, money, occ, totals, uid } from '../lib/core';
import { useStore } from '../lib/store';
import { Btn, Chip, IconBtn, Input, T } from '../ui';
import { useDialogs } from './Dialogs';

export function Screen({ children, banner = true }) {
  return (
    <SafeAreaView edges={['top']} style={{ flex: 1, backgroundColor: banner ? T.pine : T.bg }}>
      <ScrollView style={{ backgroundColor: T.bg }} contentContainerStyle={{ paddingBottom: 40 }} keyboardShouldPersistTaps="handled">
        {children}
      </ScrollView>
    </SafeAreaView>
  );
}

export const Body = ({ children }) => <View style={{ padding: 16, gap: 16, width: '100%', maxWidth: 900, alignSelf: 'center' }}>{children}</View>;

export function Banner() {
  const { state, hide, setHide } = useStore();
  const { pickOccasion } = useDialogs();
  const o = occ(state);
  const t = totals(state);
  const cd = countdown(state);
  const stats = [
    [money(t.spent, hide), t.budget ? `spent of ${money(t.budget, hide)}` : 'spent'],
    [`${t.ready} / ${t.people}`, 'people covered'],
    [`${t.wr} / ${t.n}`, 'gifts wrapped'],
  ];
  if (t.rec) stats.push([`${t.thanked} / ${t.rec}`, 'thank-yous sent']);
  return (
    <View style={b.wrap}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, marginBottom: 4 }}>
        <Ionicons name="radio-outline" size={20} color={T.gold} />
        <Text style={b.brand}>Giftdar</Text>
      </View>
      <View style={b.row}>
        <Pressable onPress={pickOccasion} accessibilityRole="button" accessibilityLabel="Change occasion" style={b.occBtn}>
          <Text style={b.occText} numberOfLines={1}>Occasions</Text>
          <Ionicons name="chevron-down" size={16} color={T.pineInk} />
        </Pressable>
        <View style={{ flex: 1 }} />
        <Btn small kind={hide ? 'gold' : 'light'} icon={hide ? 'eye-outline' : 'eye-off-outline'} title={hide ? 'Show prices' : 'Hide prices'} onPress={() => setHide(!hide)} />
      </View>
      <Pressable onPress={pickOccasion} accessibilityRole="button" accessibilityLabel={`${o.name}, change occasion`}>
        <Text style={b.title}>{o.name}</Text>
      </Pressable>
      {cd ? <Text style={b.sub}>{cd}</Text> : null}
      <View style={b.stats}>
        {stats.map(([v, l]) => (
          <View key={l}><Text style={b.statV}>{v}</Text><Text style={b.statL}>{l}</Text></View>
        ))}
      </View>
      <View style={b.bar}><View style={[b.fill, { width: `${t.n ? (t.wr / t.n) * 100 : 0}%` }]} /></View>
    </View>
  );
}

export function GiftRow({ g, compact }) {
  const { update, hide } = useStore();
  const { editGift } = useDialogs();
  const sub = [g.where && !isLink(g.where) ? g.where : '', g.notes].filter(Boolean).join(' · ');
  const tone = { idea: [T.chip, T.mute], bought: [T.goldBg, T.goldInk], wrapped: [T.pine, T.pineInk] }[g.status] || [T.chip, T.mute];
  return (
    <View style={r.row}>
      <CheckBox checked={g.status !== 'idea'} label={`Bought ${g.name}`}
        onPress={() => update((s) => { const x = s.gifts.find((y) => y.id === g.id); x.status = x.status === 'idea' ? 'bought' : 'idea'; })} />
      <View style={{ flex: 1 }}>
        <Text style={[r.name, g.status === 'wrapped' && { color: T.mute }]}>{g.name}</Text>
        {sub || isLink(g.where) ? (
          <Text style={r.sub} numberOfLines={2}>
            {isLink(g.where) ? <Text style={{ color: T.red }} onPress={() => Linking.openURL(g.where)}>link</Text> : null}
            {isLink(g.where) && sub ? ' · ' : ''}{sub}
          </Text>
        ) : null}
      </View>
      {g.price ? <Text style={r.price}>{money(g.price, hide)}</Text> : null}
      {!compact ? (
        <Pressable accessibilityRole="button" accessibilityLabel={`Status ${STATUS_LABEL[g.status]}, change`}
          onPress={() => update((s) => { const x = s.gifts.find((y) => y.id === g.id); x.status = STATUSES[(STATUSES.indexOf(x.status) + 1) % 3]; })}
          style={[r.pill, { backgroundColor: tone[0] }]}>
          <Text style={[r.pillText, { color: tone[1] }]}>{STATUS_LABEL[g.status]}</Text>
        </Pressable>
      ) : null}
      <IconBtn icon="create-outline" size={18} label={`Edit ${g.name}`} onPress={() => editGift(g.id)} />
    </View>
  );
}

export function CheckBox(props) {
  const { checked, onPress, label } = props;
  return (
    <Pressable accessibilityRole="checkbox" accessibilityState={{ checked }} accessibilityLabel={label} onPress={onPress} hitSlop={8}
      style={[r.check, checked && { backgroundColor: T.pine, borderColor: T.pine }]}>
      {checked ? <Ionicons name="checkmark" size={17} color="#fff" /> : null}
    </Pressable>
  );
}

// Quick add form. kind: undefined (main gift), "stuffer", or "later" (ideas for next year).
export function AddGift({ pid, kind, placeholder = 'Gift idea', button = 'Add', details }) {
  const { state, update } = useStore();
  const [n, setN] = useState('');
  const [pr, setPr] = useState('');
  const [w, setW] = useState('');
  const [no, setNo] = useState('');
  const [more, setMore] = useState(false);
  const add = () => {
    const name = n.trim(); if (!name) return;
    const o = occ(state);
    update((s) => {
      const g = { id: uid(), pid, oid: kind === 'later' ? '' : o.id, name, price: +pr || 0, where: w.trim(), status: 'idea', notes: no.trim() };
      if (kind === 'stuffer') g.kind = 'stuffer';
      s.gifts.push(g);
      const so = s.occasions.find((x) => x.id === o.id);
      if (kind !== 'later' && so && !so.pids.includes(pid)) so.pids.push(pid);
    });
    setN(''); setPr(''); setW(''); setNo('');
  };
  return (
    <View style={{ gap: 6, marginTop: 4 }}>
      <View style={{ flexDirection: 'row', gap: 6 }}>
        <Input style={{ flex: 1 }} value={n} placeholder={placeholder} onChangeText={setN} onSubmitEditing={add} returnKeyType="done" accessibilityLabel={placeholder} />
        <Input style={{ width: 76 }} value={pr} placeholder="$" keyboardType="decimal-pad" onChangeText={setPr} accessibilityLabel="Price" />
        <Btn title={button} onPress={add} />
      </View>
      {details ? (more ? (
        <View style={{ gap: 6 }}>
          <Input value={w} placeholder="Store or https:// link" autoCapitalize="none" onChangeText={setW} />
          <Input value={no} placeholder="Notes (size, color…)" onChangeText={setNo} />
          <Pressable onPress={() => setMore(false)}><Text style={r.more}>Fewer details</Text></Pressable>
        </View>
      ) : <Pressable onPress={() => setMore(true)}><Text style={r.more}>+ Store, link and notes</Text></Pressable>) : null}
    </View>
  );
}

export const sizeChips = (p) => SIZES.filter(([k]) => p.sizes[k]).map(([k, l]) => <Chip key={k}>{`${l.split(' /')[0]} ${p.sizes[k]}`}</Chip>);

export function PersonLink({ p, style }) {
  return <Link href={`/person/${p.id}`} style={style}>{p.name}</Link>;
}

export function LaterRow({ g }) {
  const { update, state, hide } = useStore();
  const { editGift } = useDialogs();
  const o = occ(state);
  return (
    <View style={r.row}>
      <View style={{ flex: 1 }}>
        <Text style={r.name}>{g.name}</Text>
        {g.notes ? <Text style={r.sub}>{g.notes}</Text> : null}
      </View>
      {g.price ? <Text style={r.price}>{money(g.price, hide)}</Text> : null}
      <Btn small kind="ghost" title="Use now" accessibilityLabel={`Move ${g.name} to ${o.name}`}
        onPress={() => update((s) => { const x = s.gifts.find((y) => y.id === g.id); const so = s.occasions.find((y) => y.id === o.id); x.oid = o.id; x.status = 'idea'; if (!so.pids.includes(x.pid)) so.pids.push(x.pid); })} />
      <IconBtn icon="create-outline" size={18} label={`Edit ${g.name}`} onPress={() => editGift(g.id)} />
    </View>
  );
}

export { isStuff };

const b = StyleSheet.create({
  wrap: { backgroundColor: T.pine, paddingHorizontal: 18, paddingTop: 10, paddingBottom: 20, gap: 6 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 6 },
  brand: { fontFamily: T.serif, fontWeight: '700', fontSize: 19, color: T.pineInk },
  occBtn: { flexDirection: 'row', alignItems: 'center', gap: 4, minHeight: 34, paddingHorizontal: 12, borderRadius: 17, borderWidth: 1.5, borderColor: 'rgba(255,255,255,.35)' },
  occText: { color: T.pineInk, fontSize: 14, fontWeight: '600' },
  title: { fontFamily: T.serif, fontWeight: '700', fontSize: 32, lineHeight: 36, color: T.pineInk },
  sub: { color: T.pineInk, opacity: 0.88, fontSize: 15 },
  stats: { flexDirection: 'row', flexWrap: 'wrap', columnGap: 22, rowGap: 8, marginTop: 10 },
  statV: { fontFamily: T.serif, fontWeight: '700', fontSize: 24, color: T.pineInk },
  statL: { color: T.pineInk, opacity: 0.8, fontSize: 13 },
  bar: { height: 8, borderRadius: 5, backgroundColor: 'rgba(255,255,255,.18)', overflow: 'hidden', marginTop: 12 },
  fill: { height: '100%', backgroundColor: T.gold },
});
export const r = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: 8, paddingVertical: 8, borderTopWidth: 1, borderColor: T.line, borderStyle: 'dashed' },
  name: { fontSize: 16, color: T.ink },
  sub: { fontSize: 13, color: T.mute },
  price: { fontSize: 15, color: T.ink, fontVariant: ['tabular-nums'] },
  pill: { borderRadius: 14, minHeight: 30, paddingHorizontal: 10, justifyContent: 'center' },
  pillText: { fontSize: 13, fontWeight: '600' },
  check: { width: 26, height: 26, borderRadius: 6, borderWidth: 2, borderColor: '#9aa59d', alignItems: 'center', justifyContent: 'center', backgroundColor: '#fff' },
  more: { color: T.mute, fontSize: 14, paddingVertical: 6 },
});
