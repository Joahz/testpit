import Ionicons from '@expo/vector-icons/Ionicons';
import { useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { useDialogs } from '../../components/Dialogs';
import { AddGift, Banner, Body, GiftRow, LaterRow, PersonLink, Screen, sizeChips } from '../../components/parts';
import { laterOf, money, occ, person, pp, pStat, stockOn, uid } from '../../lib/core';
import { useStore } from '../../lib/store';
import { Btn, Card, Empty, IconBtn, Input, Mute, Segmented, T } from '../../ui';

function PersonTag({ p }) {
  const { state, update, hide } = useStore();
  const { confirm } = useDialogs();
  const [laterOpen, setLaterOpen] = useState(false);
  const o = occ(state);
  const st = pStat(state, p, o.id);
  const budget = +(p.budgets[o.id] || 0);
  const over = budget > 0 && st.planned > budget;
  const later = laterOf(state, p.id);
  const chips = sizeChips(p);
  const [bDraft, setBDraft] = useState(budget ? String(budget) : '');

  const drop = async () => {
    if (await confirm({ title: `Take ${p.name} off ${o.name}?`, message: 'Their profile and gift ideas stay saved. You can add them back from the People tab.', ok: 'Take off' })) {
      update((s) => { const x = s.occasions.find((y) => y.id === o.id); x.pids = x.pids.filter((id) => id !== p.id); });
    }
  };
  const stuffBought = st.stuff.filter((g) => g.status !== 'idea').length;
  const stuffCost = st.stuff.reduce((a, g) => a + (+g.price || 0), 0);

  return (
    <Card style={[{ borderTopLeftRadius: 6, borderBottomLeftRadius: 6, borderTopRightRadius: 22, borderBottomRightRadius: 22 }, st.done && { borderColor: '#9db8a8' }]}>
      <View style={{ flexDirection: 'row', alignItems: 'center' }}>
        <View style={{ width: 10, height: 10, borderRadius: 5, borderWidth: 1.5, borderColor: T.line, marginRight: 10 }} />
        <PersonLink p={p} style={{ flex: 1, fontFamily: T.serif, fontWeight: '700', fontSize: 23, color: T.ink }} />
        {st.done ? <Ionicons name="checkmark-circle" size={20} color={T.pine} style={{ marginRight: 4 }} /> : null}
        <IconBtn icon="close" label={`Take ${p.name} off this occasion`} onPress={drop} />
      </View>
      {chips.length ? <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 4 }}>{chips}</View> : null}
      {p.likes || p.hints ? (
        <Text style={{ fontSize: 14, color: T.mute }}>
          {p.likes ? <Text><Text style={{ fontWeight: '600', color: T.ink }}>Likes: </Text>{p.likes}</Text> : null}
          {p.likes && p.hints ? ' · ' : ''}
          {p.hints ? <Text><Text style={{ fontWeight: '600', color: T.ink }}>Hints: </Text>{p.hints}</Text> : null}
        </Text>
      ) : null}
      <View style={{ flexDirection: 'row', alignItems: 'center', flexWrap: 'wrap', gap: 10 }}>
        <Mute>Budget</Mute>
        <Input style={{ width: 84, minHeight: 34, fontSize: 15, color: hide ? 'transparent' : T.ink }} value={bDraft} placeholder="—" keyboardType="decimal-pad"
          accessibilityLabel={`Budget for ${p.name}`} onChangeText={setBDraft}
          onEndEditing={() => update((s) => { pp(s, p.id).budgets[o.id] = +bDraft || 0; })}
          onBlur={() => update((s) => { pp(s, p.id).budgets[o.id] = +bDraft || 0; })} />
        <Mute style={over && { color: T.red, fontWeight: '600' }}>{money(st.planned, hide)} planned{over ? ' · over budget' : ''}</Mute>
        <Mute>{money(st.sp, hide)} spent</Mute>
      </View>
      <View>
        {st.main.length ? st.main.map((g) => <GiftRow key={g.id} g={g} />) : <Empty>No gifts yet. Add an idea below.</Empty>}
        <AddGift pid={p.id} details />
      </View>

      {stockOn(o) ? (
        <View style={{ borderTopWidth: 1.5, borderColor: T.line, paddingTop: 10, gap: 2 }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
            <Ionicons name="snow-outline" size={18} color={T.red} />
            <Text style={{ fontWeight: '700', fontSize: 16, color: T.ink, flex: 1 }}>Stocking stuffers</Text>
            {st.stuff.length ? <Mute>{stuffBought} of {st.stuff.length} bought{stuffCost ? ` · ${money(stuffCost, hide)}` : ''}</Mute> : null}
          </View>
          {st.stuff.map((g) => <GiftRow key={g.id} g={g} />)}
          <AddGift pid={p.id} kind="stuffer" placeholder="Stocking stuffer" />
        </View>
      ) : null}

      <View style={{ borderTopWidth: 1.5, borderColor: T.line, paddingTop: 4 }}>
        <Pressable onPress={() => setLaterOpen(!laterOpen)} accessibilityRole="button" accessibilityState={{ expanded: laterOpen }}
          style={{ flexDirection: 'row', alignItems: 'center', gap: 8, minHeight: 42 }}>
          <Ionicons name="bulb-outline" size={18} color={T.gold} />
          <Text style={{ fontWeight: '700', fontSize: 16, color: T.ink }}>Ideas for next year</Text>
          {later.length ? <Mute>({later.length})</Mute> : null}
          <View style={{ flex: 1 }} />
          <Ionicons name={laterOpen ? 'chevron-up' : 'chevron-down'} size={18} color={T.mute} />
        </Pressable>
        {laterOpen ? <View>{later.map((g) => <LaterRow key={g.id} g={g} />)}<AddGift pid={p.id} kind="later" placeholder="Gift idea" button="Save" /></View> : null}
      </View>
    </Card>
  );
}

export default function Gifts() {
  const { state, update } = useStore();
  const [filter, setFilter] = useState('all');
  const [name, setName] = useState('');
  const o = occ(state);
  const list = o.pids.map((id) => pp(state, id)).filter(Boolean).filter((p) => {
    const st = pStat(state, p, o.id);
    return filter === 'all' || (filter === 'done' ? st.done : !st.done);
  });
  const addPerson = () => {
    const n = name.trim(); if (!n) return;
    update((s) => { const p = person(uid(), n); s.people.push(p); occ(s).pids.push(p.id); });
    setName(''); setFilter('all');
  };
  return (
    <Screen>
      <Banner />
      <Body>
        <View style={{ flexDirection: 'row', gap: 8 }}>
          <Input style={{ flex: 1 }} value={name} placeholder="Add a person…" onChangeText={setName} onSubmitEditing={addPerson} returnKeyType="done" accessibilityLabel="New person's name" />
          <Btn title="Add" icon="person-add-outline" onPress={addPerson} />
        </View>
        <Segmented options={[['all', 'Everyone'], ['todo', 'Still to buy'], ['done', 'All set']]} value={filter} onChange={setFilter} />
        {list.length ? list.map((p) => <PersonTag key={p.id + o.id} p={p} />)
          : <Empty>{o.pids.length ? 'Nobody here for this filter.' : 'Nobody on this occasion yet. Add someone above, or switch them on in the People tab.'}</Empty>}
      </Body>
    </Screen>
  );
}
