// hooks/useCentralizedHotkeys.ts
import { useHotkeys as useHotkeysOriginal } from 'react-hotkeys-hook';
import { useCallback } from 'react';
import { hotkeysConfig } from '@/lib/config/hotkeys-config';

type HotkeyCallback = () => void;

const useHotkeys = (componentHotkeys: { [key: string]: HotkeyCallback }) => {

  const componentHotkeysConfig: { [key: string]: (callback?: () => void) => void } = {};

  for (const hotkey in componentHotkeys) {
    if (hotkeysConfig[hotkey]) {
      componentHotkeysConfig[hotkey] = hotkeysConfig[hotkey];
    }
  }


  const hotkeyActions = Object.keys(componentHotkeysConfig).reduce((acc: { [key: string]: () => void }, hotkey) => {
    const hotkeyCallback = componentHotkeysConfig[hotkey];
    acc[hotkey] = useCallback(() => hotkeyCallback(componentHotkeys[hotkey]), [hotkeyCallback, componentHotkeys[hotkey]]);

    return acc;
  }, {});


  for (const hotkey in hotkeyActions) {
    useHotkeysOriginal(hotkey, hotkeyActions[hotkey]);

  }

};


export default useHotkeys;