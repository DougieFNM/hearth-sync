/**
 * HearthSync Scraper Helpers
 * Ported from OldWebScraperProject/helper.mjs → TypeScript
 *
 * Preserves the original PUPGMO, SAN, and Gmg_Async utility patterns
 * used by the config-driven CSS selector scraping system.
 */

import type { Page, ElementHandle } from 'puppeteer';
import type { SanitizationType, PropertySrcType } from './types';
import * as fs from 'fs/promises';
import { createWriteStream } from 'fs';
import axios from 'axios';

// ---- Sanitization Functions ----

export const SAN: Record<string, (value: string) => string> = {
    trim: (value) => value.trim(),
    commas: (value) => `"${value}"`,
    leadingSlashes: (value) => value.replace(/^\/+/, ''),
    trailingSlashes: (value) => value.endsWith('/') ? value.replace(/\/+$/, '') : value,
    addLeadingSlash: (value) => '/' + value,
    addTrailingSlash: (value) => value + '/',
};

export function sanitize(value: string | null | undefined, sanitizations: string[] = ['trim']): string {
    if (value === null || value === undefined || typeof value !== 'string') {
        return '';
    }

    let result = value;
    for (const s of sanitizations) {
        if (s.startsWith('remove::')) {
            const removeStr = s.split('::')[1];
            result = result.replace(removeStr, '');
        } else if (s.startsWith('prepend::')) {
            const prependStr = s.split('::')[1];
            result = prependStr + result;
        } else if (SAN[s]) {
            result = SAN[s](result);
        }
    }

    return result;
}

// ---- Puppeteer Get Methods Object (PUPGMO) ----

export const PUPGMO = {
    innerText: async (el: ElementHandle, sel: string, sanitizations: string[] = ['trim']): Promise<string> => {
        return getProps(el, sel, 'innerText', sanitizations);
    },
    innerHtml: async (el: ElementHandle, sel: string, sanitizations: string[] = ['trim']): Promise<string> => {
        return getProps(el, sel, 'innerHtml', sanitizations);
    },
    href: async (el: ElementHandle, sel: string, sanitizations: string[] = ['leadingSlashes']): Promise<string> => {
        return getProps(el, sel, 'href', sanitizations);
    },
    src: async (el: ElementHandle, sel: string, sanitizations: string[] = ['trim']): Promise<string> => {
        return getProps(el, sel, 'src', sanitizations);
    },
    currentSrc: async (el: ElementHandle, sel: string, sanitizations: string[] = ['trim']): Promise<string> => {
        return getProps(el, sel, 'currentSrc', sanitizations);
    },
};

// ---- Core Element Extraction Functions ----

export async function getProps(
    el: ElementHandle,
    sel: string,
    type: string,
    sanitizations: string[] = ['trim']
): Promise<string> {
    const tempEl = sel === 'self' ? el : await el.$(sel);
    if (!tempEl) {
        console.log(`NOT FOUND: ${type} | Selector: ${sel}`);
        return '';
    }

    let value: string;
    if (type === 'innerHtml') {
        value = await tempEl.evaluate((element) => element.innerHTML);
    } else if (type === 'innerText') {
        value = await tempEl.evaluate((element) =>
            (element as HTMLElement).innerText
        );
    } else {
        const jsonValue = await (await tempEl.getProperty(type)).jsonValue();
        value = typeof jsonValue === 'string' ? jsonValue : String(jsonValue ?? '');
    }

    if (type === 'price') {
        sanitizations.push('remove::$');
    }

    return sanitize(value, sanitizations);
}

export async function getAttr(
    el: ElementHandle,
    sel: string,
    attrName: string,
    sanitizations: string[] = ['trim']
): Promise<string> {
    const tempEl = sel === 'self' ? el : await el.$(sel);
    if (!tempEl) return '';
    const value = await tempEl.evaluate(
        (element, attr) => element.getAttribute(attr),
        attrName
    );
    return sanitize(value, sanitizations);
}

export async function getAttrSimple(
    el: ElementHandle,
    sel: string,
    attrName: string
): Promise<string> {
    const tempEl = sel === 'self' ? el : await el.$(sel);
    if (!tempEl) return '';
    const value = await tempEl.evaluate(
        (element, attr) => element.getAttribute(attr),
        attrName
    );
    return value ?? '';
}

export async function getInner(
    el: ElementHandle,
    sel: string,
    isHtml = false
): Promise<string> {
    const tempEl = sel === 'self' ? el : await el.$(sel);
    if (!tempEl) return '';
    const propertyType = isHtml ? 'innerHTML' : 'innerText';
    const value = await tempEl.evaluate(
        (element, prop) => (element as any)[prop],
        propertyType
    );
    return value ?? '';
}

// ---- Property Callback (config-driven element extraction) ----

export async function propertyCallback(
    $el: ElementHandle | ElementHandle[],
    arr: unknown[],
    findAll = false
): Promise<string | string[] | false> {
    const values: string[] = [];

    if (!Array.isArray(arr) || arr.length < 2) {
        console.error('propertyCallback requires at least 2 values in the array');
        return false;
    }

    const srcType = arr[0] as string;
    const selector = arr[1] as string;
    const sanitizations = ['trim'];
    let searchItem = srcType;
    let callback: ((tempEl: ElementHandle, search: string) => Promise<string>) | undefined;

    const basicCallbacks = ['href', 'src', 'currentSrc', 'innerText', 'innerHtml'];

    if (srcType === 'attr' && arr.length >= 3) {
        searchItem = arr[2] as string;
        callback = async (tempEl, search) => {
            const val = await tempEl.evaluate(
                (element, s) => element.getAttribute(s),
                search
            );
            return val ?? '';
        };
    } else if (basicCallbacks.includes(srcType)) {
        callback = async (tempEl, search) => {
            const jsonVal = await (await tempEl.getProperty(search)).jsonValue();
            return typeof jsonVal === 'string' ? jsonVal : String(jsonVal ?? '');
        };
    } else {
        console.error(`Invalid src type: ${srcType}`);
        return false;
    }

    if (!callback) return false;

    if (Array.isArray($el)) {
        for (const element of $el) {
            const tempEl = selector === 'self' ? element : await element.$(selector);
            if (tempEl) {
                const v = sanitize(await callback(tempEl, searchItem), sanitizations);
                values.push(v);
            }
        }
    } else if (findAll) {
        const temporaryElements = await $el.$$(selector);
        for (const element of temporaryElements) {
            const v = sanitize(await callback(element, searchItem), sanitizations);
            values.push(v);
        }
    } else {
        const tempEl = selector === 'self' ? $el : await $el.$(selector);
        if (tempEl) {
            const v = sanitize(await callback(tempEl, searchItem), sanitizations);
            values.push(v);
        }
    }

    if (values.length === 0) return false;
    return values.length === 1 ? values[0] : values;
}

// ---- Boolean Callback (config-driven boolean extraction) ----

export async function booleanCallback(
    $el: ElementHandle,
    arr: unknown[]
): Promise<boolean> {
    if (!Array.isArray(arr) || arr.length !== 2) {
        console.error('booleanCallback needs exactly 2 values');
        return false;
    }

    const boolNegation = arr[0] as string;
    const selector = arr[1] as string;
    const element = await $el.$(selector);
    const elementFound = !!element;

    return boolNegation === 'sold-out' || boolNegation === 'so'
        ? !elementFound
        : elementFound;
}

// ---- File System Utilities ----

export async function fileExists(path: string): Promise<boolean> {
    try {
        await fs.access(path);
        return true;
    } catch {
        return false;
    }
}

export async function createDir(d: string): Promise<void> {
    try {
        await fs.mkdir(d, { recursive: true });
    } catch {
        // Directory likely exists
    }
}

export async function writeJsonFile(data: unknown, filePath: string): Promise<void> {
    const content = typeof data === 'object' ? JSON.stringify(data, null, 2) : String(data);
    await fs.writeFile(filePath, content, 'utf-8');
}

export async function readJsonFile<T = unknown>(filePath: string): Promise<T> {
    const content = await fs.readFile(filePath, 'utf-8');
    return JSON.parse(content) as T;
}

export async function streamImageToDisk(
    url: string,
    filePath: string
): Promise<void> {
    const writer = createWriteStream(filePath);

    const response = await axios({
        url,
        method: 'GET',
        responseType: 'stream',
        headers: {
            'User-Agent':
                'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
        },
        timeout: 30000,
    });

    if (response.status !== 404) {
        response.data.pipe(writer);
    }

    return new Promise((resolve, reject) => {
        writer.on('finish', resolve);
        writer.on('error', reject);
    });
}

// ---- Utility ----

export const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));
export const sleepSeconds = (s: number) => sleep(s * 1000);

export function slugify(text: string): string {
    return text
        .toLowerCase()
        .replace(/[™®]/g, '')
        .replace(/\//g, '-')
        .replace(/,/g, '_')
        .replace(/"/g, '')
        .replace(/'/g, ' ft')
        .replace(/\s+/g, '-')
        .replace(/[^a-z0-9_-]/g, '')
        .replace(/-+/g, '-')
        .replace(/^-|-$/g, '');
}

export function capitalize(v: string): string {
    return v.charAt(0).toUpperCase() + v.slice(1);
}
