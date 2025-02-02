// hooks/use-hotkeys.ts
import { useHotkeys as useHotkeysOriginal } from 'react-hotkeys-hook';
import { useCallback } from 'react';
import { OSes, useOs } from './use-os';

type HotkeyCallback = () => void;

const useHotkeys = (componentHotkeys: { [key: string]: HotkeyCallback }) => {

  const hotkeyActions = Object.keys(componentHotkeys).reduce((acc: { [key: string]: () => void }, hotkey) => {
    acc[hotkey] = useCallback(() => componentHotkeys[hotkey](), [componentHotkeys[hotkey]]);
    return acc;
  }, {});

  Object.keys(hotkeyActions).forEach(hotkey => {
    useHotkeysOriginal(hotkey, hotkeyActions[hotkey]);
  });
};

export default useHotkeys;