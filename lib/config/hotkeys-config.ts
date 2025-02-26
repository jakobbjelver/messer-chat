// lib/config/hotkeys-config.ts

export enum Hotkeys {
    NEW_CHAT = 'mod+alt+n', //
    SELECT_MODEL = 'mod+m', //
    CODER_MODE = "mod+q", //   
    EDITOR_MODE = "mod+alt+shift+e", // 
    TOGGLE_SIDEBAR = 'mod+b', // Existing implementation from shadcn ui
    TOGGLE_USAGE = 'mod+alt+u', //
    TOGGLE_KNOWLEDGE_BASE = 'mod+alt+k', //
    TOGGLE_SETTINGS = 'mod+alt+.', //
    SWITCH_THEME = 'mod+alt+t', //
    TOGGLE_SHARE = 'mod+alt+s',  //
    UPDATE_SHARED_CHAT = 'mod+alt+shift+s', //
    ATTACH_FILES = 'mod+alt+shift+a',  //
    RETRY_MESSAGE = 'mod+alt+r', //
    EDIT_MESSAGE = 'mod+alt+e', //
    DESELECT_KNOWLEDGE_BASES = 'mod+alt+shift+k' //
}

export const HotkeyCategories = {
    chat: {
        NEW_CHAT: Hotkeys.NEW_CHAT,
        SELECT_MODEL: Hotkeys.SELECT_MODEL,
        ATTACH_FILES: Hotkeys.ATTACH_FILES,
        RETRY_MESSAGE: Hotkeys.RETRY_MESSAGE,
        EDIT_MESSAGE: Hotkeys.EDIT_MESSAGE,
    },
    interface: {
        TOGGLE_SETTINGS: Hotkeys.TOGGLE_SETTINGS,
        TOGGLE_SIDEBAR: Hotkeys.TOGGLE_SIDEBAR,
        TOGGLE_USAGE: Hotkeys.TOGGLE_USAGE,
        SWITCH_THEME: Hotkeys.SWITCH_THEME,
    },
    share: {
        TOGGLE_SHARE: Hotkeys.TOGGLE_SHARE,
        UPDATE_SHARED_CHAT: Hotkeys.UPDATE_SHARED_CHAT,
    },
    modes: {
        CODER_MODE: Hotkeys.CODER_MODE,
        EDITOR_MODE: Hotkeys.EDITOR_MODE,
    },
    knowledge_base: {
        TOGGLE_KNOWLEDGE_BASE: Hotkeys.TOGGLE_KNOWLEDGE_BASE,
        DESELECT_KNOWLEDGE_BASES: Hotkeys.DESELECT_KNOWLEDGE_BASES,
    },
};