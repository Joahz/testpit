import * as Clipboard from 'expo-clipboard';
import { useState } from 'react';
import { Linking, Text, View } from 'react-native';
import { useDialogs } from '../../components/Dialogs';
import { Body, CheckBox, PersonLink, Screen, r } from '../../components/parts';
import { isLink, isStuff, money, occ, pp, shopGroups, shopText } from '../../lib/core';
import { useStore } from '../../lib/store';
import { Btn, Card, Empty, H2, H3, IconBtn, Mute, T } from '../../ui';

export default function Shopping() {
  const { state, update, hide } = useStore();
  const { editGift } = useDialogs();
  const [copied, setCopied] = useState('');
  const o = occ(state);
  const groups = shopGroups(state);
  const todo = groups.flatMap((x) => x.items).filter((g) => g.status === 'idea');
  const cost = todo.reduce((a, g) => a + (+g.price || 0), 0);
  const places = groups.filter((x) => x.items.some((g) => g.status === 'idea')).length;
  const copy = async () => {
    try { await Clipboard.setStringAsync(shopText(state, hide)); setCopied('Copied!'); } catch (e) { setCopied("Couldn't copy"); }
    setTimeout(() => setCopied(''), 1800);
  };
  return (
    <Screen banner={false}>
      <Body>
        <Card>
          <H2>Shopping list</H2>
          <Mute style={{ fontSize: 15 }}>
            {todo.length
              ? `${o.name}: ${todo.length} gift${todo.length === 1 ? '' : 's'} to buy at ${places} place${places === 1 ? '' : 's'}${cost ? `, about ${money(cost, hide)}` : ''}. Tick each one as you buy it.`
              : `Nothing left to buy for ${o.name}. Gift ideas you add will show up here, grouped by store.`}
          </Mute>
          {todo.length ? <Btn kind="ghost" icon="copy-outline" title={copied || 'Copy list'} onPress={copy} style={{ alignSelf: 'flex-start' }} /> : null}
        </Card>
        {groups.map((x) => {
          const left = x.items.filter((g) => g.status === 'idea');
          const sub = left.reduce((a, g) => a + (+g.price || 0), 0);
          const items = [...x.items].sort((a, b) => (a.status !== 'idea') - (b.status !== 'idea'));
          return (
            <Card key={x.name || '-'}>
              <View style={{ flexDirection: 'row', alignItems: 'baseline', gap: 8 }}>
                <H3 style={[{ flex: 1 }, !x.name && { color: T.mute }]}>{x.name || 'No store picked yet'}</H3>
                <Mute>{left.length} left{sub ? ` · ${money(sub, hide)}` : ''}</Mute>
              </View>
              <View>
                {items.map((g) => {
                  const p = pp(state, g.pid);
                  const got = g.status !== 'idea';
                  return (
                    <View key={g.id} style={r.row}>
                      <CheckBox checked={got} label={`Bought ${g.name}`} onPress={() => update((s) => { const y = s.gifts.find((z) => z.id === g.id); y.status = y.status === 'idea' ? 'bought' : 'idea'; })} />
                      <View style={{ flex: 1 }}>
                        <Text style={[r.name, got && { textDecorationLine: 'line-through', color: T.mute }]}>{g.name}</Text>
                        <Text style={r.sub}>
                          {isStuff(g) ? 'stocking stuffer ' : ''}for <PersonLink p={p} style={{ color: T.ink, textDecorationLine: 'underline' }} />
                          {isLink(g.where) ? <Text> · <Text style={{ color: T.red }} onPress={() => Linking.openURL(g.where)}>open link</Text></Text> : null}
                          {g.notes ? ` · ${g.notes}` : ''}
                        </Text>
                      </View>
                      {g.price ? <Text style={r.price}>{money(g.price, hide)}</Text> : null}
                      <IconBtn icon="create-outline" size={18} label={`Edit ${g.name} (set the store here)`} onPress={() => editGift(g.id)} />
                    </View>
                  );
                })}
              </View>
            </Card>
          );
        })}
        {!groups.length ? <Empty>Add gift ideas on the Gifts tab and they'll appear here.</Empty> : null}
      </Body>
    </Screen>
  );
}
