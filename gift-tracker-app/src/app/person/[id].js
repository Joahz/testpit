import { Stack, router, useLocalSearchParams } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import { ScrollView, Text, View } from 'react-native';
import DateField from '../../components/DateField';
import { useDialogs } from '../../components/Dialogs';
import { AddGift, GiftRow, LaterRow, r } from '../../components/parts';
import { FIELDS, SIZES, fromName, giftsOf, isStuff, laterOf, nextBday, fmtDay, occ, pp } from '../../lib/core';
import { useStore } from '../../lib/store';
import { Btn, Card, Chip, Empty, Field, H3, Input, Mute, T } from '../../ui';

export default function PersonScreen() {
  const { id } = useLocalSearchParams();
  const { state, update } = useStore();
  const { confirm } = useDialogs();
  const p = pp(state, id);
  const [d, setD] = useState(() => (p ? JSON.parse(JSON.stringify(p)) : null));
  const t = useRef(null);
  // Save typed changes shortly after typing stops.
  useEffect(() => {
    if (!d) return;
    clearTimeout(t.current);
    t.current = setTimeout(() => update((s) => {
      const x = pp(s, id); if (!x) return;
      for (const [k] of FIELDS) x[k] = d[k];
      x.name = d.name.trim() || x.name; x.birthday = d.birthday; x.sizes = d.sizes;
    }), 400);
    return () => clearTimeout(t.current);
  }, [d, id, update]);

  if (!p || !d) return <View style={{ padding: 20 }}><Stack.Screen options={{ title: 'Not found' }} /><Empty>This person was deleted.</Empty></View>;
  const o = occ(state);
  const b = nextBday(d.birthday);
  const byOcc = state.occasions.map((x) => ({ x, gs: giftsOf(state, p.id, x.id) })).filter((row) => row.gs.length);
  const later = laterOf(state, p.id);
  const rec = state.received.filter((x) => x.pid === p.id);
  const del = async () => {
    if (await confirm({ title: `Delete ${p.name}?`, message: 'This removes their profile, sizes and every gift logged for them.', ok: 'Delete' })) {
      router.back();
      update((s) => {
        s.people = s.people.filter((x) => x.id !== p.id); s.gifts = s.gifts.filter((g) => g.pid !== p.id);
        s.received.forEach((x) => { if (x.pid === p.id) { x.from = p.name; x.pid = ''; } });
        s.occasions.forEach((x) => { x.pids = x.pids.filter((y) => y !== p.id); });
      });
    }
  };

  return (
    <ScrollView style={{ backgroundColor: T.bg }} contentContainerStyle={{ padding: 16, gap: 16, paddingBottom: 48, width: '100%', maxWidth: 900, alignSelf: 'center' }} keyboardShouldPersistTaps="handled">
      <Stack.Screen options={{ title: d.name || p.name }} />
      <Input value={d.name} onChangeText={(v) => setD({ ...d, name: v })} accessibilityLabel="Name"
        style={{ fontFamily: T.serif, fontWeight: '700', fontSize: 28, minHeight: 54, backgroundColor: 'transparent', borderColor: 'transparent', paddingHorizontal: 4 }} />
      <Card>
        <H3>About</H3>
        <Field label="Birthday" hint={b ? `next one ${fmtDay(b.d)}${b.turns ? `, turning ${b.turns}` : ''}` : ''}>
          <DateField value={d.birthday} onChange={(v) => setD({ ...d, birthday: v })} accessibilityLabel="Birthday" />
        </Field>
        {FIELDS.map(([k, label, ph, wide]) => (
          <Field key={k} label={label}><Input value={d[k]} placeholder={ph} multiline={!!wide} onChangeText={(v) => setD({ ...d, [k]: v })} accessibilityLabel={label} /></Field>
        ))}
      </Card>
      <Card>
        <H3>Sizes</H3>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10 }}>
          {SIZES.map(([k, label]) => (
            <Field key={k} label={label} style={{ width: '30%', minWidth: 96, flexGrow: 1 }}>
              <Input value={d.sizes[k] || ''} onChangeText={(v) => setD({ ...d, sizes: { ...d.sizes, [k]: v } })} accessibilityLabel={label} autoCorrect={false} />
            </Field>
          ))}
        </View>
      </Card>
      <Card>
        <H3>Gifts</H3>
        {byOcc.length ? byOcc.map((row) => (
          <View key={row.x.id}>
            <Mute style={{ fontWeight: '600', marginTop: 6 }}>{row.x.name}</Mute>
            {row.gs.map((g) => <View key={g.id}>{isStuff(g) ? <View style={{ marginTop: 4 }}><Chip tone="red">Stocking</Chip></View> : null}<GiftRow g={g} compact /></View>)}
          </View>
        )) : <Empty>No gifts logged yet.</Empty>}
        <Mute style={{ fontWeight: '600', marginTop: 8 }}>Add an idea for {o.name}</Mute>
        <AddGift pid={p.id} details />
      </Card>
      <Card>
        <H3>Ideas for next year</H3>
        {later.length ? <View>{later.map((g) => <LaterRow key={g.id} g={g} />)}</View> : <Empty>Nothing saved yet.</Empty>}
        <AddGift pid={p.id} kind="later" placeholder="Gift idea" button="Save" />
      </Card>
      <Card>
        <H3>Gifts from {p.name}</H3>
        {rec.length ? rec.map((x) => (
          <View key={x.id} style={r.row}>
            <View style={{ flex: 1 }}><Text style={r.name}>{x.name}</Text><Text style={r.sub}>{state.occasions.find((y) => y.id === x.oid)?.name || fromName(state, x)}{x.thanked ? ' · thanked' : ''}</Text></View>
          </View>
        )) : <Empty>Nothing logged yet. Use the Received tab when you open their gift.</Empty>}
      </Card>
      <Btn kind="ghost" icon="trash-outline" title={`Delete ${p.name}`} onPress={del} />
    </ScrollView>
  );
}
