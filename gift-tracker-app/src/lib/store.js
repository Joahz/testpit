import AsyncStorage from '@react-native-async-storage/async-storage';
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { HIDE_KEY, STORAGE_KEY, fresh, migrate } from './core';

const StoreCtx = createContext(null);

export function StoreProvider({ children }) {
  const [state, setState] = useState(null);
  const [hide, setHideState] = useState(false);
  const saveT = useRef(null);

  useEffect(() => {
    (async () => {
      let s = null;
      try { s = migrate(JSON.parse(await AsyncStorage.getItem(STORAGE_KEY))); } catch (e) { s = null; }
      let h = false;
      try { h = (await AsyncStorage.getItem(HIDE_KEY)) === '1'; } catch (e) { h = false; }
      setState(s || fresh());
      setHideState(h);
    })();
  }, []);

  useEffect(() => {
    if (!state) return;
    clearTimeout(saveT.current);
    saveT.current = setTimeout(() => { AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(state)).catch(() => {}); }, 300);
  }, [state]);

  // update(draft => { ...mutate... }) on a copy, so React sees a new object.
  const update = useCallback((fn) => setState((prev) => { const next = JSON.parse(JSON.stringify(prev)); fn(next); return next; }), []);
  const replaceAll = useCallback((s) => setState(s), []);
  const setHide = useCallback((v) => { setHideState(v); AsyncStorage.setItem(HIDE_KEY, v ? '1' : '0').catch(() => {}); }, []);

  const value = useMemo(() => ({ state, update, replaceAll, hide, setHide }), [state, update, replaceAll, hide, setHide]);
  return <StoreCtx.Provider value={value}>{children}</StoreCtx.Provider>;
}

export const useStore = () => useContext(StoreCtx);
