// lib/config/hotkeys-config.ts

type HotkeyCallback = (callback?: () => void) => void;

interface HotkeysConfig {
    [key: string]: HotkeyCallback;
}

export enum Hotkeys {
    NEW_CHAT = 'ctrl+alt+n', //
    SELECT_MODEL = 'ctrl+m', //
    CODER_MODE = "ctrl+q", //   
    EDITOR_MODE = "ctrl+alt+shift+e", // 
    TOGGLE_SIDEBAR = 'ctrl+b', // Existing implementation from shadcn ui
    TOGGLE_USAGE = 'ctrl+alt+u', //
    TOGGLE_KNOWLEDGE_BASE = 'ctrl+k', //
    TOGGLE_SETTINGS = 'ctrl+alt+.', //
    SWITCH_THEME = 'ctrl+alt+t', //
    TOGGLE_SHARE = 'ctrl+alt+s',  //
    UPDATE_SHARED_CHAT = 'ctrl+alt+shift+s', //
    ATTACH_FILES = 'ctrl+alt+shift+a',  //
    RETRY_MESSAGE = 'ctrl+alt+r', //
    DESELECT_KNOWLEDGE_BASES = 'ctrl+alt+k' //
}

export const hotkeysConfig: HotkeysConfig = {
    [Hotkeys.NEW_CHAT]: (callback) => {
        console.log('New Chat hotkey activated');
        callback && callback();
    },
    [Hotkeys.SELECT_MODEL]: (callback) => {
        console.log('Select Model hotkey activated');
        callback && callback();
    },
    [Hotkeys.CODER_MODE]: (callback) => {
        console.log('Coder Mode hotkey activated');
        callback && callback();
    },
    [Hotkeys.EDITOR_MODE]: (callback) => {
        console.log('Editor Mode hotkey activated');
        callback && callback();
    },
    [Hotkeys.TOGGLE_SIDEBAR]: (callback) => {
        console.log('Toggle Sidebar hotkey activated');
        callback && callback();
    },
    [Hotkeys.TOGGLE_USAGE]: (callback) => {
        console.log('Toggle Usage hotkey activated');
        callback && callback();
    },
    [Hotkeys.TOGGLE_KNOWLEDGE_BASE]: (callback) => {
        console.log('Toggle Knowledge Base hotkey activated');
        callback && callback();
    },
    [Hotkeys.TOGGLE_SETTINGS]: (callback) => {
        console.log('Toggle Settings hotkey activated');
        callback && callback();
    },
    [Hotkeys.SWITCH_THEME]: (callback) => {
        console.log('Switch Theme hotkey activated');
        callback && callback();
    },
    [Hotkeys.TOGGLE_SHARE]: (callback) => {
        console.log('Share Chat hotkey activated');
        callback && callback();
    },
    [Hotkeys.UPDATE_SHARED_CHAT]: (callback) => {
        console.log('Update Shared Chat hotkey activated');
        callback && callback();
    },
    [Hotkeys.ATTACH_FILES]: (callback) => {
        console.log('Attach Files hotkey activated');
        callback && callback();
    },
    [Hotkeys.RETRY_MESSAGE]: (callback) => {
        console.log('Retry Message hotkey activated');
        callback && callback();
    },
    [Hotkeys.DESELECT_KNOWLEDGE_BASES]: (callback) => {
        console.log('Deselect Knowledge Bases hotkey activated');
        callback && callback();
    },
};