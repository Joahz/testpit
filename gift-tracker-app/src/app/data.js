import * as Clipboard from 'expo-clipboard';
import { useState } from 'react';
import { ScrollView, Text } from 'react-native';
import { useDialogs } from '../components/Dialogs';
import { migrate } from '../lib/core';
import { useStore } from '../lib/store';
import { Btn, Card, H3, Input, Mute, T } from '../ui';

// Move data between this app and the web tracker by copying and pasting it.
export default function Data() {
  const { state, replaceAll } = useStore();
  const { confirm } = useDialogs();
  const [msg, setMsg] = useState('');
  const [paste, setPaste] = useState('');
  const counts = `${state.people.length} people, ${state.occasions.length} occasion${state.occasions.length === 1 ? '' : 's'}, ${state.gifts.length} gift${state.gifts.length === 1 ? '' : 's'}, ${state.received.length} received`;

  const copy = async () => {
    try { await Clipboard.setStringAsync(JSON.stringify(state)); setMsg('Copied. Paste it into the web tracker or another phone.'); } catch (e) { setMsg("Couldn't copy."); }
  };
  const load = async () => {
    let s = null;
    try { s = migrate(JSON.parse(paste.trim())); } catch (e) { s = null; }
    if (!s) { setMsg("That doesn't look like gift tracker data. Copy it again and paste the whole thing."); return; }
    if (await confirm({ title: 'Replace your data?', message: `This replaces everything in the app with the pasted data (${s.people.length} people, ${s.gifts.length} gifts).`, ok: 'Replace' })) {
      replaceAll(s); setPaste(''); setMsg('Imported.');
    }
  };

  return (
    <ScrollView style={{ backgroundColor: T.bg }} contentContainerStyle={{ padding: 16, gap: 16, width: '100%', maxWidth: 700, alignSelf: 'center' }} keyboardShouldPersistTaps="handled">
      <Card>
        <H3>Saved on this phone</H3>
        <Mute style={{ fontSize: 15 }}>{counts}. Everything saves automatically.</Mute>
        <Btn icon="copy-outline" title="Copy all my data" onPress={copy} />
      </Card>
      <Card>
        <H3>Bring data in</H3>
        <Mute style={{ fontSize: 15 }}>In the web tracker, tap “Copy data for the app” at the bottom of the page, then paste it here.</Mute>
        <Input multiline value={paste} onChangeText={setPaste} placeholder="Paste here" autoCorrect={false} autoCapitalize="none" style={{ minHeight: 120 }} accessibilityLabel="Paste data" />
        <Btn kind="ghost" icon="download-outline" title="Import" onPress={load} disabled={!paste.trim()} />
      </Card>
      {msg ? <Text style={{ color: T.ink, fontSize: 15 }}>{msg}</Text> : null}
    </ScrollView>
  );
}
