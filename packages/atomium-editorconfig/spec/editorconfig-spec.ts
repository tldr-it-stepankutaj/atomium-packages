// @ts-nocheck
/* eslint-env jasmine */

import { parse, matches, resolve, interpret, transformText } from '../lib/editorconfig';

describe('editorconfig', () => {
  describe('parse', () => {
    it('reads root, sections, comments and key normalisation', () => {
      const parsed = parse('# c\nroot = true\n\n[*.js]\nIndent_Style = Space\nindent_size=2\n\n[Makefile]\nindent_style = tab\n');
      expect(parsed.root).toBe(true);
      expect(parsed.sections.length).toBe(2);
      expect(parsed.sections[0].glob).toBe('*.js');
      expect(parsed.sections[0].props.indent_style).toBe('space');
      expect(parsed.sections[0].props.indent_size).toBe('2');
    });
  });

  describe('matches', () => {
    it('matches globs at any depth when they contain no slash', () => {
      expect(matches('*.js', 'a/b/c.js')).toBe(true);
      expect(matches('*.js', 'c.ts')).toBe(false);
    });
    it('supports braces, ranges, ? and character classes', () => {
      expect(matches('*.{js,ts}', 'x.ts')).toBe(true);
      expect(matches('file{1..3}.txt', 'file2.txt')).toBe(true);
      expect(matches('file{1..3}.txt', 'file4.txt')).toBe(false);
      expect(matches('?.md', 'a.md')).toBe(true);
      expect(matches('[ab].md', 'c.md')).toBe(false);
    });
    it('anchors globs with a slash to the .editorconfig directory', () => {
      expect(matches('src/**.js', 'src/a/b.js')).toBe(true);
      expect(matches('src/*.js', 'src/a/b.js')).toBe(false);
    });
  });

  describe('resolve', () => {
    const files = {
      '/p/.editorconfig': 'root = true\n[*]\nindent_style = space\nindent_size = 2\n',
      '/p/sub/.editorconfig': '[*.py]\nindent_size = 4\n',
    };
    const read = (f) => (f in files ? files[f] : null);

    it('lets nearer files win and stops at root = true', () => {
      expect(resolve('/p/sub/a.py', read)).toEqual({ indent_style: 'space', indent_size: '4' });
      expect(resolve('/p/sub/a.js', read)).toEqual({ indent_style: 'space', indent_size: '2' });
    });
    it('drops values set to unset', () => {
      const r = (f) => (f === '/p/.editorconfig' ? '[*]\nindent_size = 2\n[*.md]\nindent_size = unset\n' : null);
      expect(resolve('/p/a.md', r).indent_size).toBeUndefined();
    });
  });

  describe('interpret', () => {
    it('maps indent properties', () => {
      expect(interpret({ indent_style: 'space', indent_size: '4' })).toEqual({ softTabs: true, tabLength: 4 });
      expect(interpret({ indent_style: 'tab', tab_width: '8' })).toEqual({ softTabs: false, tabLength: 8 });
      expect(interpret({ indent_size: 'tab', tab_width: '3' }).tabLength).toBe(3);
    });
    it('maps line endings and booleans', () => {
      const s = interpret({ end_of_line: 'crlf', trim_trailing_whitespace: 'true', insert_final_newline: 'false' });
      expect(s).toEqual({ lineEnding: '\r\n', trimTrailingWhitespace: true, insertFinalNewline: false });
    });
  });

  describe('transformText', () => {
    it('trims trailing whitespace and adds a final newline', () => {
      expect(transformText('a  \nb\t', { trimTrailingWhitespace: true, insertFinalNewline: true })).toBe('a\nb\n');
    });
    it('normalises line endings', () => {
      expect(transformText('a\r\nb\n', { lineEnding: '\n' })).toBe('a\nb\n');
    });
    it('leaves text alone without settings', () => {
      expect(transformText('a  \n', {})).toBe('a  \n');
    });
  });
});
