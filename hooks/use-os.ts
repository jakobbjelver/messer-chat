import { useState } from 'react';
import { useIsomorphicLayoutEffect } from 'usehooks-ts';

export type OS = 'undetermined' | 'macos' | 'ios' | 'windows' | 'android' | 'linux';

export enum OSes {
    UNDETERMINED = 'undetermined',
    MACOS = 'macos',
    IOS = 'ios',
    WINDOWS = 'windows',
    ANDROID = 'android',
    LINUX = 'linux',
}

function isMacOS(userAgent: string): boolean {
    const macosPattern = /(Macintosh)|(MacIntel)|(MacPPC)|(Mac68K)/i;

    return macosPattern.test(userAgent);
}

function isIOS(userAgent: string): boolean {
    const iosPattern = /(iPhone)|(iPad)|(iPod)/i;

    return iosPattern.test(userAgent);
}

function isWindows(userAgent: string): boolean {
    const windowsPattern = /(Win32)|(Win64)|(Windows)|(WinCE)/i;

    return windowsPattern.test(userAgent);
}

function isAndroid(userAgent: string): boolean {
    const androidPattern = /Android/i;

    return androidPattern.test(userAgent);
}

function isLinux(userAgent: string): boolean {
    const linuxPattern = /Linux/i;

    return linuxPattern.test(userAgent);
}

function getOS(): OS {
    if (typeof window === 'undefined') {
        return OSes.UNDETERMINED;
    }

    const { userAgent } = window.navigator;

    if (isIOS(userAgent) || (isMacOS(userAgent) && 'ontouchend' in document)) {
        return OSes.IOS;
    }
    if (isMacOS(userAgent)) {
        return OSes.MACOS;
    }
    if (isWindows(userAgent)) {
        return OSes.WINDOWS;
    }
    if (isAndroid(userAgent)) {
        return OSes.ANDROID;
    }
    if (isLinux(userAgent)) {
        return OSes.LINUX;
    }

    return OSes.UNDETERMINED;
}

interface UseOsOptions {
    getValueInEffect: boolean;
}

export function useOs(options: UseOsOptions = { getValueInEffect: true }): OS {
    const [value, setValue] = useState<OS>(options.getValueInEffect ? 'undetermined' : getOS());

    useIsomorphicLayoutEffect(() => {
        if (options.getValueInEffect) {
            setValue(getOS);
        }
    }, []);

    return value;
}