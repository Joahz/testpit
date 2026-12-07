import { Link, router } from 'expo-router';
import { useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import DateField from '../../components/DateField';
import { Body, CheckBox, Screen, sizeChips } from '../../components/parts';
import { bdOcc, fmtDay, giftsOf, nextBday, occ, person, pp, uid, when } from '../../lib/core';
import { useStore } from '../../lib/store';
import { Btn, Card, Empty, H2, H3, Input, Mute, Segmented, T } from '../../ui';

function Everyone() {
  const { state, update } = useStore();
  const [q, setQ] = useState('');
  const [name, setName] = useState('');
  const o = occ(state);
  const t = q.trim().toLowerCase();
  const list = state.people
    .filter((p) => !t || [p.name, p.rel, p.likes, p.colors, p.brands, p.hints, p.notes, ...Object.values(p.sizes)].join(' ').toLowerCase().includes(t))
    .sort((a, b) => a.name.localeCompare(b.name));
  const add = () => { const n = name.trim(); if (!n) return; update((s) => { s.people.push(person(uid(), n)); }); setName(''); };
  return (
    <>
      <View style={{ flexDirection: 'row', gap: 8 }}>
        <Input style={{ flex: 1 }} value={name} placeholder="Add a person…" onChangeText={setName} onSubmitEditing={add} accessibilityLabel="New person's name" />
        <Btn title="Add" icon="person-add-outline" onPress={add} />
      </View>
      <Input value={q} placeholder="Search people, likes, sizes…" onChangeText={setQ} accessibilityLabel="Search people" />
      {list.map((p) => {
        const b = nextBday(p.birthday);
        const n = state.gifts.filter((g) => g.pid === p.id).length;
        const chips = sizeChips(p);
        const on = o.pids.includes(p.id);
        return (
          <Card key={p.id}>
            <Link href={`/person/${p.id}`} asChild>
              <Pressable accessibilityRole="link" style={{ gap: 6 }}>
                <Text style={{ fontFamily: T.serif, fontWeight: '700', fontSize: 22, color: T.ink }}>{p.name}</Text>
                <Mute>{[p.rel, b && `Birthday ${fmtDay(b.d)}`, `${n} gift${n === 1 ? '' : 's'} logged`].filter(Boolean).join(' · ')}</Mute>
                {chips.length ? <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 4 }}>{chips}</View> : null}
                {p.likes ? <Text style={{ fontSize: 14, color: T.mute }}><Text style={{ fontWeight: '600', color: T.ink }}>Likes: </Text>{p.likes}</Text> : null}
              </Pressable>
            </Link>
            <Pressable onPress={() => update((s) => { const x = occ(s); x.pids = on ? x.pids.filter((id) => id !== p.id) : [...x.pids, p.id]; })}
              style={{ flexDirection: 'row', alignItems: 'center', gap: 10, minHeight: 36 }}>
              <CheckBox checked={on} label={`On the ${o.name} list`} onPress={() => update((s) => { const x = occ(s); x.pids = on ? x.pids.filter((id) => id !== p.id) : [...x.pids, p.id]; })} />
              <Mute>On the {o.name} list</Mute>
            </Pressable>
          </Card>
        );
      })}
      {!list.length ? <Empty>No one matches “{q}”.</Empty> : null}
    </>
  );
}

function Birthdays() {
  const { state, update } = useStore();
  const rows = state.people.map((p) => ({ p, b: nextBday(p.birthday) })).filter((x) => x.b).sort((a, b) => a.b.days - b.b.days || a.p.name.localeCompare(b.p.name));
  const missing = state.people.filter((p) => !nextBday(p.birthday)).sort((a, b) => a.name.localeCompare(b.name));
  const months = [];
  for (const row of rows) {
    const k = row.b.d.toLocaleDateString(undefined, { month: 'long', year: 'numeric' });
    let m = months[months.length - 1];
    if (!m || m.k !== k) months.push((m = { k, rows: [] }));
    m.rows.push(row);
  }
  const nx = rows[0];
  const plan = (p, b) => {
    update((s) => {
      let o = bdOcc(s, p, b);
      if (!o) { o = { id: uid(), name: `${p.name}'s birthday ${b.d.getFullYear()}`, date: `${b.d.getFullYear()}-${String(b.d.getMonth() + 1).padStart(2, '0')}-${String(b.d.getDate()).padStart(2, '0')}`, pids: [p.id], bdFor: p.id, stockings: false }; s.occasions.push(o); }
      s.cur = o.id;
    });
    router.navigate('/');
  };
  return (
    <>
      <Mute style={{ fontSize: 15 }}>
        {nx ? `Next up: ${nx.p.name}, ${nx.b.days === 0 ? 'today' : nx.b.days === 1 ? 'tomorrow' : `in ${nx.b.days} days (${fmtDay(nx.b.d)})`}. ${rows.filter((x) => x.b.days <= 30).length} in the next 30 days. ` : 'No birthdays saved yet. Add them below. '}
        “Plan gifts” sets up a birthday occasion with that person on it.
      </Mute>
      {months.map((m) => (
        <Card key={m.k}>
          <H3>{m.k}</H3>
          {m.rows.map(({ p, b }) => {
            const oc = bdOcc(state, p, b);
            const planned = oc ? giftsOf(state, p.id, oc.id).length : 0;
            return (
              <View key={p.id} style={{ flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 8, borderTopWidth: 1, borderColor: T.line, borderStyle: 'dashed' }}>
                <View style={{ width: 52, borderRadius: 10, overflow: 'hidden', borderWidth: 1.5, borderColor: b.days === 0 ? T.gold : T.line, backgroundColor: T.bg }}>
                  <Text style={{ backgroundColor: T.red, color: '#fff', fontSize: 12, fontWeight: '600', textAlign: 'center', paddingVertical: 2 }}>{b.d.toLocaleDateString(undefined, { month: 'short' })}</Text>
                  <Text style={{ fontFamily: T.serif, fontWeight: '700', fontSize: 22, textAlign: 'center', paddingVertical: 3, color: T.ink }}>{b.d.getDate()}</Text>
                </View>
                <View style={{ flex: 1 }}>
                  <Link href={`/person/${p.id}`} style={{ fontSize: 17, fontWeight: '600', color: T.ink }}>{p.name}</Link>
                  <Text style={{ fontSize: 14, color: T.mute }}>
                    <Text style={b.days <= 14 ? { color: T.red, fontWeight: '600' } : null}>{when(b.days)}</Text>
                    {b.turns ? ` · turning ${b.turns}` : ''}{p.rel ? ` · ${p.rel}` : ''}{oc ? ` · ${planned} gift${planned === 1 ? '' : 's'} planned` : ''}
                  </Text>
                </View>
                <Btn small kind={oc ? 'ghost' : 'primary'} title={oc ? 'Open gifts' : 'Plan gifts'} onPress={() => plan(p, b)} />
              </View>
            );
          })}
        </Card>
      ))}
      {missing.length ? (
        <Card>
          <H3>No birthday saved</H3>
          {missing.map((p) => (
            <View key={p.id} style={{ gap: 4 }}>
              <Text style={{ fontWeight: '600', color: T.ink }}>{p.name}</Text>
              <DateField value="" placeholder="Add birthday" accessibilityLabel={`Birthday for ${p.name}`} onChange={(v) => update((s) => { pp(s, p.id).birthday = v; })} />
            </View>
          ))}
        </Card>
      ) : null}
    </>
  );
}

export default function People() {
  const [tab, setTab] = useState('all');
  return (
    <Screen banner={false}>
      <Body>
        <View style={{ flexDirection: 'row', alignItems: 'center' }}>
          <H2 style={{ flex: 1 }}>People</H2>
          <Link href="/data" style={{ color: T.mute, fontSize: 14, padding: 8 }}>Your data</Link>
        </View>
        <Segmented options={[['all', 'Everyone'], ['bday', 'Birthdays']]} value={tab} onChange={setTab} />
        {tab === 'all' ? <Everyone /> : <Birthdays />}
      </Body>
    </Screen>
  );
}
