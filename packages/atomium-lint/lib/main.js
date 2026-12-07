const { CompositeDisposable } = require('atomium');
const { spawn } = require('child_process');
const path = require('path');

function execute(command, args, cwd) {
  return new Promise((resolve, reject) => {
    const child = spawn(command, args, { cwd, env: process.env });
    let stdout = '';
    let stderr = '';
    child.stdout.setEncoding('utf8').on('data', data => { stdout += data; });
    child.stderr.setEncoding('utf8').on('data', data => { stderr += data; });
    child.on('error', reject);
    child.on('close', code => resolve({ stdout, stderr, code }));
  });
}

function parseOutput(output, parser) {
  if (parser === 'eslint-json' || parser === 'ruff-json') {
    const data = JSON.parse(output || '[]');
    const entries = parser === 'eslint-json' ? (Array.isArray(data) ? data.flatMap(file => file.messages || []) : []) : data;
    return entries.map(item => ({
      row: parser === 'eslint-json' ? item.line : item.location?.row,
      column: parser === 'eslint-json' ? item.column : item.location?.column,
      severity: parser === 'eslint-json' ? (item.severity === 2 ? 'error' : 'warning') : 'error',
      message: item.message,
      rule: parser === 'eslint-json' ? item.ruleId : item.code
    })).filter(item => Number.isInteger(item.row));
  }

  const diagnostics = [];
  for (const line of output.split('\n')) {
    const match = /^(?:.*?:)?(\d+):(\d+):\s*(?:(error|warning):\s*)?(.*)$/.exec(line);
    if (match) diagnostics.push({ row: Number(match[1]), column: Number(match[2]), severity: match[3] || 'error', message: match[4], rule: '' });
  }
  return diagnostics;
}

module.exports = {
  activate() {
    this.subscriptions = new CompositeDisposable();
    this.editors = new Map();
    this.subscriptions.add(atomium.workspace.observeTextEditors(editor => this.observeEditor(editor)));
    this.subscriptions.add(atomium.commands.add('atomium-workspace', 'lint:active-file', () => this.lintActiveFile()));
    this.subscriptions.add(atomium.commands.add('atomium-workspace', 'lint:toggle-panel', () => this.togglePanel()));
    this.subscriptions.add(atomium.keymaps.add('atomium-text-editor', { 'ctrl-alt-l': 'lint:active-file' }));
    this.createPanel();
  },

  deactivate() {
    this.clearDiagnostics();
    this.subscriptions?.dispose();
    this.subscriptions = null;
    this.panel?.destroy();
  },

  observeEditor(editor) {
    const subscription = new CompositeDisposable();
    const onSave = () => {
      if (atomium.config.get('atomium-lint.lintOnSave')) this.lint(editor);
    };
    subscription.add(editor.onDidSave(onSave));
    subscription.add(editor.onDidDestroy(() => {
      this.clearEditorDiagnostics(editor);
      subscription.dispose();
      this.editors.delete(editor);
    }));
    this.editors.set(editor, { subscription, diagnostics: [], markers: [] });
    this.subscriptions.add(subscription);
  },

  createPanel() {
    this.element = document.createElement('div');
    this.element.className = 'atomium-lint-panel';
    this.heading = document.createElement('div');
    this.heading.className = 'atomium-lint-heading';
    this.heading.textContent = 'Diagnostics';
    this.list = document.createElement('div');
    this.list.className = 'atomium-lint-list';
    this.element.append(this.heading, this.list);
    this.panel = atomium.workspace.addBottomPanel({ item: this.element, visible: false, className: 'tool-panel panel-bottom atomium-lint-tool-panel' });
  },

  togglePanel() {
    this.panel.isVisible() ? this.panel.hide() : this.panel.show();
  },

  async lintActiveFile() {
    const editor = atomium.workspace.getActiveTextEditor();
    if (editor) await this.lint(editor);
  },

  async lint(editor) {
    const filePath = editor.getPath();
    if (!filePath) return;
    const grammar = editor.getGrammar()?.scopeName;
    const config = atomium.config.get('atomium-lint.linters')?.[grammar];
    if (!config?.command) {
      atomium.notifications.addInfo(`No linter is configured for ${grammar || 'this language'}.`);
      return;
    }
    const args = (config.args || []).map(arg => arg.replaceAll('{file}', filePath));
    const cwd = atomium.project.getPaths().filter(root => filePath === root || filePath.startsWith(root + path.sep)).sort((a, b) => b.length - a.length)[0] || path.dirname(filePath);
    const state = this.editors.get(editor);
    if (!state) return;
    const runId = (state.runId || 0) + 1;
    state.runId = runId;
    this.heading.textContent = `Linting ${path.basename(filePath)}…`;
    try {
      const result = await execute(config.command, args, cwd);
      const output = config.parser === 'eslint-json' || config.parser === 'ruff-json' ? result.stdout : `${result.stdout}\n${result.stderr}`;
      const diagnostics = parseOutput(output, config.parser);
      if (state.runId !== runId) return;
      this.setDiagnostics(editor, diagnostics);
    } catch (error) {
      if (state.runId !== runId) return;
      this.setDiagnostics(editor, [{ row: 1, column: 1, severity: 'error', message: error.message, rule: config.command }]);
    }
  },

  setDiagnostics(editor, diagnostics) {
    this.clearEditorDiagnostics(editor);
    const state = this.editors.get(editor);
    if (!state) return;
    state.diagnostics = diagnostics;
    state.markers = [];
    for (const diagnostic of diagnostics) {
      const row = Math.max(0, diagnostic.row - 1);
      if (row >= editor.getLineCount()) continue;
      const end = Math.max(1, editor.lineTextForBufferRow(row).length);
      const marker = editor.markBufferRange([[row, 0], [row, end]], { invalidate: 'touch' });
      state.markers.push(marker, editor.decorateMarker(marker, { type: 'line', class: `atomium-lint-${diagnostic.severity}` }), editor.decorateMarker(marker, { type: 'line-number', class: `atomium-lint-${diagnostic.severity}` }));
    }
    this.renderDiagnostics(editor, diagnostics);
  },

  renderDiagnostics(editor, diagnostics) {
    this.list.replaceChildren();
    this.heading.textContent = `${diagnostics.length} diagnostic${diagnostics.length === 1 ? '' : 's'} · ${path.basename(editor.getPath() || 'untitled')}`;
    for (const diagnostic of diagnostics) {
      const button = document.createElement('button');
      button.className = `atomium-lint-diagnostic is-${diagnostic.severity}`;
      button.textContent = `${diagnostic.row}:${diagnostic.column || 1}  ${diagnostic.message}${diagnostic.rule ? ` (${diagnostic.rule})` : ''}`;
      button.addEventListener('click', () => {
        atomium.workspace.paneForItem(editor)?.activateItem(editor);
        editor.setCursorBufferPosition([diagnostic.row - 1, Math.max(0, (diagnostic.column || 1) - 1)]);
        editor.scrollToBufferPosition([diagnostic.row - 1, 0], { center: true });
      });
      this.list.append(button);
    }
    if (diagnostics.length) this.panel.show();
  },

  clearEditorDiagnostics(editor) {
    const state = this.editors.get(editor);
    if (!state) return;
    state.markers.forEach(item => item.destroy());
    state.markers = [];
    state.diagnostics = [];
  },

  clearDiagnostics() {
    if (!this.editors) return;
    for (const editor of this.editors.keys()) this.clearEditorDiagnostics(editor);
  }
};
