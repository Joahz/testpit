import { createContext, useCallback, useContext, useMemo, useRef, useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { STATUSES, STATUS_LABEL, fromName, isStuff, matchPerson, occ, pp, stockOn, uid } from '../lib/core';
import { useStore } from '../lib/store';
import { Btn, Check, Field, Input, Mute, Segmented, Sheet, T, Toggle } from '../ui';
import DateField from './DateField';

const Ctx = createContext(null);
export const useDialogs = () => useContext(Ctx);

function Confirm({ req, done }) {
  return (
    <Sheet visible={!!req} onClose={() => done(false)} title={req?.title || ''}
      footer={<>
        <Btn kind="ghost" title="Cancel" style={{ flex: 1 }} onPress={() => done(false)} />
        <Btn title={req?.ok || 'OK'} style={{ flex: 1 }} onPress={() => done(true)} />
      </>}>
      {req?.message ? <Text style={{ fontSize: 16, color: T.ink }}>{req.message}</Text> : null}
    </Sheet>
  );
}

function OptionList({ options, value, onChange }) {
  return (
    <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
      {options.map(([v, l]) => (
        <Pressable key={v || 'none'} onPress={() => onChange(v)} accessibilityRole="button" accessibilityState={{ selected: v === value }}
          style={{ paddingHorizontal: 12, minHeight: 36, justifyContent: 'center', borderRadius: 18, borderWidth: 1.5,
            borderColor: v === value ? T.ink : T.line, backgroundColor: v === value ? T.ink : 'transparent' }}>
          <Text style={{ color: v === value ? T.bg : T.ink, fontSize: 14, fontWeight: '600' }}>{l}</Text>
        </Pressable>
      ))}
    </View>
  );
}

function GiftEditor({ gid, close }) {
  const { state, update } = useStore();
  const g = state.gifts.find((x) => x.id === gid);
  const [d, setD] = useState(() => (g ? { ...g, price: g.price ? String(g.price) : '', stuff: isStuff(g) } : null));
  if (!g || !d) return null;
  const p = pp(state, g.pid);
  const save = () => {
    update((s) => {
      const x = s.gifts.find((y) => y.id === gid); if (!x) return;
      x.name = d.name.trim() || x.name; x.price = +d.price || 0; x.where = (d.where || '').trim(); x.notes = (d.notes || '').trim();
      x.oid = d.oid || ''; x.status = x.oid ? d.status : 'idea';
      if (d.stuff) x.kind = 'stuffer'; else delete x.kind;
      const o = s.occasions.find((y) => y.id === x.oid); if (o && !o.pids.includes(x.pid)) o.pids.push(x.pid);
    });
    close();
  };
  const del = () => { update((s) => { s.gifts = s.gifts.filter((y) => y.id !== gid); }); close(); };
  return (
    <Sheet visible onClose={close} title={`Gift for ${p ? p.name : ''}`}
      footer={<>
        <Btn kind="ghost" icon="trash-outline" title="Delete" style={{ flex: 1 }} onPress={del} />
        <Btn title="Save" style={{ flex: 2 }} onPress={save} />
      </>}>
      <Field label="Gift"><Input value={d.name} onChangeText={(t) => setD({ ...d, name: t })} /></Field>
      <Field label="Price"><Input value={d.price} keyboardType="decimal-pad" placeholder="$" onChangeText={(t) => setD({ ...d, price: t })} /></Field>
      <Field label="Store or link"><Input value={d.where} autoCapitalize="none" placeholder="e.g. Target or https://…" onChangeText={(t) => setD({ ...d, where: t })} /></Field>
      {d.oid ? <Field label="Status"><Segmented options={STATUSES.map((x) => [x, STATUS_LABEL[x]])} value={d.status} onChange={(v) => setD({ ...d, status: v })} /></Field> : null}
      <Field label="Occasion">
        <OptionList options={[...state.occasions.map((o) => [o.id, o.name]), ['', 'Ideas for next year']]} value={d.oid || ''} onChange={(v) => setD({ ...d, oid: v })} />
      </Field>
      <Toggle label="Stocking stuffer" value={d.stuff} onValueChange={(v) => setD({ ...d, stuff: v })} />
      <Field label="Notes"><Input value={d.notes} multiline placeholder="Size, color…" onChangeText={(t) => setD({ ...d, notes: t })} /></Field>
    </Sheet>
  );
}

function OccasionEditor({ oid, close, confirm }) {
  const { state, update } = useStore();
  const o = oid ? state.occasions.find((x) => x.id === oid) : null;
  const [d, setD] = useState(() => (o ? { name: o.name, date: o.date || '', pids: [...o.pids], stk: stockOn(o) } : { name: '', date: '', pids: state.people.map((p) => p.id), stk: false }));
  const togglePid = (id) => setD({ ...d, pids: d.pids.includes(id) ? d.pids.filter((x) => x !== id) : [...d.pids, id] });
  const save = () => {
    const name = d.name.trim() || 'Untitled occasion';
    const stockings = d.stk || (!o && /christmas|xmas/i.test(name));
    update((s) => {
      if (o) { const x = s.occasions.find((y) => y.id === oid); Object.assign(x, { name, date: d.date, pids: d.pids, stockings }); }
      else { const n = { id: uid(), name, date: d.date, pids: d.pids, stockings }; s.occasions.push(n); s.cur = n.id; }
    });
    close();
  };
  const del = async () => {
    close();
    if (await confirm({ title: `Delete ${o.name}?`, message: 'This removes the occasion and every gift and received gift logged for it.', ok: 'Delete' })) {
      update((s) => {
        s.occasions = s.occasions.filter((y) => y.id !== oid); s.gifts = s.gifts.filter((g) => g.oid !== oid);
        s.received = s.received.filter((r) => r.oid !== oid); if (s.cur === oid) s.cur = s.occasions[0].id;
      });
    }
  };
  return (
    <Sheet visible onClose={close} title={o ? 'Edit occasion' : 'New occasion'}
      footer={<>
        {o && state.occasions.length > 1 ? <Btn kind="ghost" icon="trash-outline" title="Delete" style={{ flex: 1 }} onPress={del} /> : null}
        <Btn title="Save" style={{ flex: 2 }} onPress={save} />
      </>}>
      <Field label="Name"><Input value={d.name} placeholder="e.g. Mom's birthday 2027" onChangeText={(t) => setD({ ...d, name: t })} /></Field>
      <Field label="Date"><DateField value={d.date} onChange={(v) => setD({ ...d, date: v })} accessibilityLabel="Occasion date" /></Field>
      <Toggle label="Include stocking stuffers" value={d.stk} onValueChange={(v) => setD({ ...d, stk: v })} />
      <Field label="Who's on the list">
        <View style={{ gap: 2 }}>
          {state.people.map((p) => (
            <Pressable key={p.id} onPress={() => togglePid(p.id)} style={{ flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 42 }}>
              <Check checked={d.pids.includes(p.id)} onPress={() => togglePid(p.id)} label={p.name} />
              <Text style={{ fontSize: 16, color: T.ink }}>{p.name}</Text>
            </Pressable>
          ))}
        </View>
      </Field>
    </Sheet>
  );
}

function OccasionPicker({ close, editOccasion }) {
  const { state, update } = useStore();
  const cur = occ(state);
  return (
    <Sheet visible onClose={close} title="Occasions"
      footer={<>
        <Btn kind="ghost" icon="create-outline" title="Edit this one" style={{ flex: 1 }} onPress={() => { close(); editOccasion(cur.id); }} />
        <Btn icon="add" title="New occasion" style={{ flex: 1 }} onPress={() => { close(); editOccasion(null); }} />
      </>}>
      {state.occasions.map((o) => (
        <Pressable key={o.id} onPress={() => { update((s) => { s.cur = o.id; }); close(); }} accessibilityRole="button"
          style={{ flexDirection: 'row', alignItems: 'center', minHeight: 50, borderBottomWidth: 1, borderColor: T.line, gap: 10 }}>
          <Text style={{ flex: 1, fontSize: 17, color: T.ink, fontWeight: o.id === cur.id ? '700' : '400' }}>{o.name}</Text>
          {o.id === cur.id ? <Mute>Showing</Mute> : null}
        </Pressable>
      ))}
    </Sheet>
  );
}

function ReceivedEditor({ rid, close }) {
  const { state, update } = useStore();
  const r = state.received.find((x) => x.id === rid);
  const [d, setD] = useState(() => (r ? { from: fromName(state, r), name: r.name, notes: r.notes || '', oid: r.oid } : null));
  if (!r || !d) return null;
  const save = () => {
    update((s) => {
      const x = s.received.find((y) => y.id === rid); const m = matchPerson(s, d.from);
      x.pid = m ? m.id : ''; x.from = m ? '' : d.from.trim(); x.name = d.name.trim() || x.name; x.notes = d.notes.trim(); x.oid = d.oid;
    });
    close();
  };
  return (
    <Sheet visible onClose={close} title="Received gift"
      footer={<>
        <Btn kind="ghost" icon="trash-outline" title="Delete" style={{ flex: 1 }} onPress={() => { update((s) => { s.received = s.received.filter((y) => y.id !== rid); }); close(); }} />
        <Btn title="Save" style={{ flex: 2 }} onPress={save} />
      </>}>
      <Field label="From"><Input value={d.from} onChangeText={(t) => setD({ ...d, from: t })} /></Field>
      <Field label="Gift"><Input value={d.name} onChangeText={(t) => setD({ ...d, name: t })} /></Field>
      <Field label="Notes"><Input value={d.notes} onChangeText={(t) => setD({ ...d, notes: t })} /></Field>
      <Field label="Occasion"><OptionList options={state.occasions.map((o) => [o.id, o.name])} value={d.oid} onChange={(v) => setD({ ...d, oid: v })} /></Field>
    </Sheet>
  );
}

export function DialogProvider({ children }) {
  const [conf, setConf] = useState(null);
  const resolver = useRef(null);
  const [gift, setGift] = useState(null);
  const [occEdit, setOccEdit] = useState(undefined); // undefined = closed, null = new, id = edit
  const [picker, setPicker] = useState(false);
  const [rec, setRec] = useState(null);

  const confirm = useCallback((req) => new Promise((res) => { resolver.current = res; setConf(req); }), []);
  const done = (v) => { setConf(null); const r = resolver.current; resolver.current = null; if (r) r(v); };
  const api = useMemo(() => ({
    confirm, editGift: setGift, editOccasion: setOccEdit, pickOccasion: () => setPicker(true), editReceived: setRec,
  }), [confirm]);

  return (
    <Ctx.Provider value={api}>
      {children}
      <Confirm req={conf} done={done} />
      {gift ? <GiftEditor key={gift} gid={gift} close={() => setGift(null)} /> : null}
      {occEdit !== undefined ? <OccasionEditor key={occEdit || 'new'} oid={occEdit} close={() => setOccEdit(undefined)} confirm={confirm} /> : null}
      {picker ? <OccasionPicker close={() => setPicker(false)} editOccasion={setOccEdit} /> : null}
      {rec ? <ReceivedEditor key={rec} rid={rec} close={() => setRec(null)} /> : null}
    </Ctx.Provider>
  );
}
