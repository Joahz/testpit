import { useState } from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { Body, LaterRow, PersonLink, Screen } from '../../components/parts';
import { laterOf, occ, uid } from '../../lib/core';
import { useStore } from '../../lib/store';
import { Btn, Card, Empty, Field, H2, Input, Mute, T } from '../../ui';

export default function Ideas() {
  const { state, update } = useStore();
  const people = [...state.people].sort((a, b) => laterOf(state, b.id).length - laterOf(state, a.id).length || a.name.localeCompare(b.name));
  const [pid, setPid] = useState(people[0]?.id);
  const [name, setName] = useState('');
  const [price, setPrice] = useState('');
  const withIdeas = people.filter((p) => laterOf(state, p.id).length);
  const total = state.gifts.filter((g) => !g.oid).length;
  const save = () => {
    const n = name.trim(); if (!n || !pid) return;
    update((s) => { s.gifts.push({ id: uid(), pid, oid: '', name: n, price: +price || 0, where: '', status: 'idea', notes: '' }); });
    setName(''); setPrice('');
  };
  return (
    <Screen banner={false}>
      <Body>
        <Card>
          <H2>Ideas for next year</H2>
          <Mute style={{ fontSize: 15 }}>
            {total ? `${total} idea${total === 1 ? '' : 's'} saved for ${withIdeas.length} ${withIdeas.length === 1 ? 'person' : 'people'}. Tap “Use now” to move one onto ${occ(state).name}.`
              : "Spot something they'd love but it's too late, or too early? Save it here so you have a head start next time."}
          </Mute>
          <Field label="For">
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 6 }}>
              {people.map((p) => (
                <Pressable key={p.id} onPress={() => setPid(p.id)} accessibilityRole="button" accessibilityState={{ selected: p.id === pid }}
                  style={{ paddingHorizontal: 12, minHeight: 36, justifyContent: 'center', borderRadius: 18, borderWidth: 1.5, borderColor: p.id === pid ? T.ink : T.line, backgroundColor: p.id === pid ? T.ink : 'transparent' }}>
                  <Text style={{ color: p.id === pid ? T.bg : T.ink, fontWeight: '600', fontSize: 14 }}>{p.name}</Text>
                </Pressable>
              ))}
            </ScrollView>
          </Field>
          <View style={{ flexDirection: 'row', gap: 6 }}>
            <Input style={{ flex: 1 }} value={name} placeholder="What to get them" onChangeText={setName} onSubmitEditing={save} accessibilityLabel="Idea" />
            <Input style={{ width: 76 }} value={price} placeholder="$" keyboardType="decimal-pad" onChangeText={setPrice} accessibilityLabel="Price" />
          </View>
          <Btn title="Save idea" icon="bulb-outline" onPress={save} />
        </Card>
        {withIdeas.map((p) => (
          <Card key={p.id}>
            <PersonLink p={p} style={{ fontFamily: T.serif, fontWeight: '700', fontSize: 21, color: T.ink }} />
            <View>{laterOf(state, p.id).map((g) => <LaterRow key={g.id} g={g} />)}</View>
          </Card>
        ))}
        {!withIdeas.length ? <Empty>No ideas saved yet.</Empty> : null}
      </Body>
    </Screen>
  );
}
