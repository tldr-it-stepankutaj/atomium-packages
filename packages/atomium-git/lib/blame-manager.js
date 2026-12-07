const { CompositeDisposable } = require('atomium');
const { execFile } = require('child_process');
const { promisify } = require('util');
const path = require('path');
const run = promisify(execFile);

function parseBlame(output) {
  const rows = new Map();
  let current = null;
  for (const line of output.split('\n')) {
    if (/^[0-9a-f]{40,64} \d+ \d+/.test(line)) {
      const parts = line.split(' ');
      current = { line: Number(parts[2]), author: '', authorTime: 0 };
    } else if (current && line.startsWith('author ')) {
      current.author = line.slice(7);
    } else if (current && line.startsWith('author-time ')) {
      current.authorTime = Number(line.slice(12));
    } else if (current && line.startsWith('\t')) {
      rows.set(current.line - 1, current);
      current = null;
    }
  }
  return rows;
}

function shortDate(authorTime) {
  const days = Math.max(0, Math.floor((Date.now() / 1000 - authorTime) / 86400));
  if (days < 1) return 'today';
  if (days < 30) return `${days}d`;
  if (days < 365) return `${Math.floor(days / 30)}mo`;
  return `${Math.floor(days / 365)}y`;
}

function shortAuthor(author) {
  const parts = author.trim().split(/\s+/);
  return parts.length > 1 ? `${parts[0]} ${parts[parts.length - 1][0]}.` : parts[0].slice(0, 14);
}

module.exports = class BlameManager {
  constructor() {
    this.enabled = false;
    this.editors = new Map();
    this.subscriptions = new CompositeDisposable();
    this.subscriptions.add(atomium.workspace.observeTextEditors(editor => this.observeEditor(editor)));
  }

  observeEditor(editor) {
    if (this.editors.has(editor) || editor.isMini()) return;
    const state = { editor, gutter: null, lines: new Map(), subscriptions: new CompositeDisposable(), request: 0 };
    this.editors.set(editor, state);
    state.subscriptions.add(editor.onDidChangePath(() => {
      if (this.enabled && !state.gutter) this.enable(state);
      else this.update(state);
    }));
    state.subscriptions.add(editor.onDidSave(() => this.update(state)));
    state.subscriptions.add(editor.onDidDestroy(() => {
      state.subscriptions.dispose();
      state.gutter?.destroy();
      this.editors.delete(editor);
    }));
    if (this.enabled) this.enable(state);
  }

  toggle() {
    this.enabled = !this.enabled;
    for (const state of this.editors.values()) {
      if (this.enabled) this.enable(state);
      else this.disable(state);
    }
  }

  enable(state) {
    if (state.gutter || !state.editor.getPath()) return;
    state.gutter = state.editor.addGutter({
      name: 'git-blame',
      type: 'line-number',
      class: 'git-blame-gutter',
      priority: -110,
      visible: true,
      labelFn: ({ bufferRow }) => {
        const row = state.lines.get(bufferRow);
        return row ? `${shortAuthor(row.author)} · ${shortDate(row.authorTime)}` : '';
      }
    });
    this.update(state);
  }

  disable(state) {
    state.gutter?.destroy();
    state.gutter = null;
    state.lines.clear();
  }

  async update(state) {
    const filePath = state.editor.getPath();
    if (!this.enabled || !state.gutter || !filePath) return;
    const request = ++state.request;
    try {
      const root = atomium.project.getPaths().filter(candidate => filePath === candidate || filePath.startsWith(candidate + path.sep)).sort((a, b) => b.length - a.length)[0];
      if (!root || !(filePath === root || filePath.startsWith(root + path.sep))) return;
      const repoPath = (await run('git', ['rev-parse', '--show-toplevel'], { cwd: root })).stdout.trim();
      const relativePath = path.relative(repoPath, filePath);
      const { stdout } = await run('git', ['blame', '--line-porcelain', '--', relativePath], {
        cwd: repoPath,
        encoding: 'utf8',
        maxBuffer: 8 * 1024 * 1024
      });
      if (request !== state.request || !this.enabled) return;
      state.lines = parseBlame(stdout);
      state.editor.scheduleComponentUpdate();
    } catch (error) {
      state.lines.clear();
    }
  }

  dispose() {
    this.subscriptions.dispose();
    for (const state of this.editors.values()) {
      state.subscriptions.dispose();
      state.gutter?.destroy();
    }
    this.editors.clear();
  }
};
