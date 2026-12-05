import * as path from 'path';

// Pure EditorConfig logic (https://spec.editorconfig.org): parsing, glob matching and resolving the properties of a
// file. It does not touch the editor, so it can be tested on its own.

export interface Section {
  glob: string;
  props: Record<string, string>;
}

export interface ParsedFile {
  root: boolean;
  sections: Section[];
}

/** What the package applies to an editor. A missing field means "leave the editor's own setting". */
export interface Settings {
  softTabs?: boolean;
  tabLength?: number;
  lineEnding?: '\n' | '\r\n' | '\r';
  trimTrailingWhitespace?: boolean;
  insertFinalNewline?: boolean;
}

export type ReadFile = (filePath: string) => string | null;

export function parse(text: string): ParsedFile {
  const result: ParsedFile = { root: false, sections: [] };
  let current: Section | null = null;

  for (const rawLine of text.replace(/^﻿/, '').split(/\r\n|\r|\n/)) {
    const line = rawLine.trim();
    if (line === '' || line[0] === '#' || line[0] === ';') continue;

    if (line[0] === '[' && line.lastIndexOf(']') > 0) {
      current = { glob: line.slice(1, line.lastIndexOf(']')), props: {} };
      result.sections.push(current);
      continue;
    }

    const match = /^([^=:]+?)\s*[=:]\s*(.*)$/.exec(line);
    if (!match) continue;
    const key = match[1].trim().toLowerCase();
    const value = match[2].trim().toLowerCase();
    if (current) current.props[key] = value;
    else if (key === 'root') result.root = value === 'true';
  }

  return result;
}

/** Translates an EditorConfig glob into the body of a regular expression (no anchors). */
function translate(glob: string): string {
  let out = '';
  let i = 0;

  while (i < glob.length) {
    const c = glob[i];

    if (c === '\\' && i + 1 < glob.length) {
      out += escapeRegExp(glob[i + 1]);
      i += 2;
    } else if (c === '*') {
      if (glob[i + 1] === '*') {
        // `**/` also matches nothing, so `**/foo` finds `foo` at the top level.
        if (glob[i + 2] === '/') {
          out += '(?:.*/)?';
          i += 3;
        } else {
          out += '.*';
          i += 2;
        }
      } else {
        out += '[^/]*';
        i += 1;
      }
    } else if (c === '?') {
      out += '[^/]';
      i += 1;
    } else if (c === '[') {
      const end = findClosingBracket(glob, i);
      if (end === -1) {
        out += '\\[';
        i += 1;
      } else {
        let body = glob.slice(i + 1, end);
        let negate = false;
        if (body[0] === '!') {
          negate = true;
          body = body.slice(1);
        }
        out += `[${negate ? '^' : ''}${body.replace(/[\\^\]]/g, '\\$&')}]`;
        i = end + 1;
      }
    } else if (c === '{') {
      const end = findClosingBrace(glob, i);
      if (end === -1) {
        out += '\\{';
        i += 1;
      } else {
        const inner = glob.slice(i + 1, end);
        const range = /^([+-]?\d+)\.\.([+-]?\d+)$/.exec(inner);
        if (range) {
          out += numericRange(Number(range[1]), Number(range[2]));
        } else {
          const parts = splitAlternatives(inner);
          out += parts.length === 1
            ? `\\{${translate(parts[0])}\\}` // `{single}` is literal
            : `(?:${parts.map(translate).join('|')})`;
        }
        i = end + 1;
      }
    } else {
      out += escapeRegExp(c);
      i += 1;
    }
  }

  return out;
}

function escapeRegExp(text: string): string {
  return text.replace(/[.*+?^${}()|[\]\\/-]/g, '\\$&');
}

function findClosingBracket(glob: string, start: number): number {
  for (let i = start + 1; i < glob.length; i++) {
    if (glob[i] === '\\') i++;
    else if (glob[i] === ']' && i > start + 1) return i;
  }
  return -1;
}

function findClosingBrace(glob: string, start: number): number {
  let depth = 0;
  for (let i = start; i < glob.length; i++) {
    if (glob[i] === '\\') i++;
    else if (glob[i] === '{') depth++;
    else if (glob[i] === '}' && --depth === 0) return i;
  }
  return -1;
}

function splitAlternatives(inner: string): string[] {
  const parts: string[] = [];
  let depth = 0;
  let start = 0;
  for (let i = 0; i < inner.length; i++) {
    if (inner[i] === '\\') i++;
    else if (inner[i] === '{') depth++;
    else if (inner[i] === '}') depth--;
    else if (inner[i] === ',' && depth === 0) {
      parts.push(inner.slice(start, i));
      start = i + 1;
    }
  }
  parts.push(inner.slice(start));
  return parts;
}

function numericRange(a: number, b: number): string {
  const [low, high] = a <= b ? [a, b] : [b, a];
  if (high - low > 1000) return '[+-]?\\d+';
  const numbers: string[] = [];
  for (let n = low; n <= high; n++) numbers.push(String(n).replace('-', '\\-'));
  return `(?:${numbers.join('|')})`;
}

/**
 * Does a section glob match `relativePath` (the file path relative to the directory of the .editorconfig, with `/`
 * separators)? A glob without a slash matches at any depth, one with a slash is relative to that directory.
 */
export function matches(glob: string, relativePath: string): boolean {
  const hasSlash = hasPathSeparator(glob);
  const body = translate(hasSlash && glob[0] === '/' ? glob.slice(1) : glob);
  const regExp = new RegExp(`^${hasSlash ? '' : '(?:.*/)?'}${body}$`);
  return regExp.test(relativePath);
}

function hasPathSeparator(glob: string): boolean {
  let inBrackets = false;
  for (let i = 0; i < glob.length; i++) {
    if (glob[i] === '\\') i++;
    else if (glob[i] === '[') inBrackets = true;
    else if (glob[i] === ']') inBrackets = false;
    else if (glob[i] === '/' && !inBrackets) return true;
  }
  return false;
}

/**
 * Collects the properties for `filePath`: every .editorconfig from the file's directory upwards (up to the first one
 * with `root = true`), the farthest applied first so nearer files and later sections win.
 */
export function resolve(filePath: string, readFile: ReadFile): Record<string, string> {
  const files: Array<{ dir: string; parsed: ParsedFile }> = [];
  let dir = path.dirname(filePath);

  for (;;) {
    const text = readFile(path.join(dir, '.editorconfig'));
    if (text !== null) {
      const parsed = parse(text);
      files.push({ dir, parsed });
      if (parsed.root) break;
    }
    const parent = path.dirname(dir);
    if (parent === dir) break;
    dir = parent;
  }

  const props: Record<string, string> = {};
  for (const { dir: fileDir, parsed } of files.reverse()) {
    const relative = path.relative(fileDir, filePath).split(path.sep).join('/');
    for (const section of parsed.sections) {
      if (matches(section.glob, relative)) Object.assign(props, section.props);
    }
  }

  for (const key of Object.keys(props)) {
    if (props[key] === 'unset') delete props[key];
  }

  return props;
}

function toNumber(value: string | undefined): number | undefined {
  return value !== undefined && /^\d+$/.test(value) && Number(value) > 0 ? Number(value) : undefined;
}

/** Turns resolved properties into editor settings, following the indent_size / tab_width rules of the spec. */
export function interpret(props: Record<string, string>): Settings {
  const settings: Settings = {};

  if (props.indent_style === 'tab') settings.softTabs = false;
  else if (props.indent_style === 'space') settings.softTabs = true;

  const tabWidth = toNumber(props.tab_width);
  const indentSize = props.indent_size === 'tab' ? tabWidth : toNumber(props.indent_size);
  // With indent_style = tab and no indent_size, the indent is one tab; otherwise tab_width defaults to indent_size.
  const tabLength = props.indent_size === 'tab' || (props.indent_style === 'tab' && props.indent_size === undefined)
    ? tabWidth
    : indentSize ?? tabWidth;
  if (tabLength !== undefined) settings.tabLength = tabLength;

  if (props.end_of_line === 'lf') settings.lineEnding = '\n';
  else if (props.end_of_line === 'crlf') settings.lineEnding = '\r\n';
  else if (props.end_of_line === 'cr') settings.lineEnding = '\r';

  if (props.trim_trailing_whitespace === 'true') settings.trimTrailingWhitespace = true;
  else if (props.trim_trailing_whitespace === 'false') settings.trimTrailingWhitespace = false;

  if (props.insert_final_newline === 'true') settings.insertFinalNewline = true;
  else if (props.insert_final_newline === 'false') settings.insertFinalNewline = false;

  return settings;
}

/**
 * Applies the save-time settings to `text`: trims trailing whitespace and appends a final newline. `insert_final_newline
 * = false` is deliberately not enforced (removing the last newline of a file is rarely wanted).
 */
export function transformText(text: string, settings: Settings): string {
  let result = text;
  if (settings.trimTrailingWhitespace) result = result.replace(/[ \t]+(?=\r\n|\r|\n|$)/g, '');
  if (settings.insertFinalNewline && result.length > 0 && !/[\r\n]$/.test(result)) {
    result += settings.lineEnding ?? (result.includes('\r\n') ? '\r\n' : '\n');
  }
  if (settings.lineEnding) result = result.replace(/\r\n|\r|\n/g, settings.lineEnding);
  return result;
}
