import { useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { useDialogs } from '../../components/Dialogs';
import { Body, CheckBox, PersonLink, Screen, r } from '../../components/parts';
import { fromName, matchPerson, occ, pp, uid } from '../../lib/core';
import { useStore } from '../../lib/store';
import { Btn, Card, Empty, Field, H2, H3, IconBtn, Input, Mute, Segmented, T } from '../../ui';

export default function Received() {
  const { state, update } = useStore();
  const { editReceived } = useDialogs();
  const [from, setFrom] = useState('');
  const [name, setName] = useState('');
  const [notes, setNotes] = useState('');
  const [filter, setFilter] = useState('all');
  const o = occ(state);
  const all = state.received.filter((x) => x.oid === o.id);
  const done = all.filter((x) => x.thanked).length;
  const list = all.filter((x) => filter === 'all' || !x.thanked);
  const q = from.trim().toLowerCase();
  const suggestions = q ? state.people.filter((p) => p.name.toLowerCase().includes(q) && p.name.toLowerCase() !== q).slice(0, 5) : [];

  const add = () => {
    const f = from.trim(), n = name.trim(); if (!f || !n) return;
    update((s) => { const m = matchPerson(s, f); s.received.unshift({ id: uid(), oid: occ(s).id, pid: m ? m.id : '', from: m ? '' : f, name: n, notes: notes.trim(), thanked: false }); });
    setFrom(''); setName(''); setNotes('');
  };

  return (
    <Screen banner={false}>
      <Body>
        <Card>
          <H2>Gifts received</H2>
          <Mute style={{ fontSize: 15 }}>For {o.name}. Log each gift as you open it, then tick it off when the thank-you is sent.</Mute>
          <Field label="From">
            <Input value={from} placeholder="Who gave it" onChangeText={setFrom} accessibilityLabel="From" />
            {suggestions.length ? (
              <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6 }}>
                {suggestions.map((p) => (
                  <Pressable key={p.id} onPress={() => setFrom(p.name)} accessibilityRole="button" accessibilityLabel={`From ${p.name}`} style={{ backgroundColor: T.chip, borderRadius: 14, paddingHorizontal: 10, minHeight: 30, justifyContent: 'center' }}>
                    <Text style={{ fontSize: 14, color: T.ink }}>{p.name}</Text>
                  </Pressable>
                ))}
              </View>
            ) : null}
          </Field>
          <Field label="Gift"><Input value={name} placeholder="What they gave you" onChangeText={setName} onSubmitEditing={add} accessibilityLabel="Gift" /></Field>
          <Field label="Notes"><Input value={notes} placeholder="Optional" onChangeText={setNotes} accessibilityLabel="Notes" /></Field>
          <Btn title="Add" icon="add" onPress={add} />
        </Card>
        <Card>
          <H3>Received for {o.name}</H3>
          <Mute style={{ fontSize: 15 }}>
            {all.length ? (done === all.length ? `All ${all.length} thank-you${all.length === 1 ? '' : 's'} sent.` : `${all.length - done} thank-you${all.length - done === 1 ? '' : 's'} still to send, ${done} of ${all.length} done.`) : 'Nothing logged yet.'}
          </Mute>
          <Segmented options={[['all', 'All'], ['todo', 'Still to thank']]} value={filter} onChange={setFilter} />
          <View>
            {list.map((x) => {
              const p = x.pid && pp(state, x.pid);
              return (
                <View key={x.id} style={r.row}>
                  <CheckBox checked={!!x.thanked} label={`Thank-you sent for ${x.name}`} onPress={() => update((s) => { const y = s.received.find((z) => z.id === x.id); y.thanked = !y.thanked; })} />
                  <View style={{ flex: 1 }}>
                    <Text style={[r.name, x.thanked && { textDecorationLine: 'line-through', color: T.mute }]}>{x.name}</Text>
                    <Text style={r.sub}>From {p ? <PersonLink p={p} style={{ color: T.ink, textDecorationLine: 'underline' }} /> : fromName(state, x)}{x.notes ? ` · ${x.notes}` : ''}</Text>
                  </View>
                  <Mute style={{ fontSize: 13 }}>{x.thanked ? 'Thanked' : 'Thank-you'}</Mute>
                  <IconBtn icon="create-outline" size={18} label={`Edit ${x.name}`} onPress={() => editReceived(x.id)} />
                </View>
              );
            })}
            {!list.length ? <Empty>{all.length ? 'Every thank-you is sent. Nice work.' : 'Add gifts above as you open them.'}</Empty> : null}
          </View>
        </Card>
      </Body>
    </Screen>
  );
}
