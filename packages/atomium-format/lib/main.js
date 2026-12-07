const { CompositeDisposable } = require('atomium');
const { spawn } = require('child_process');
const path = require('path');

function run(command, args, cwd, input) {
  return new Promise((resolve, reject) => {
    const child = spawn(command, args, { cwd, env: process.env });
    let stdout = '';
    let stderr = '';
    child.stdout.setEncoding('utf8').on('data', data => { stdout += data; });
    child.stderr.setEncoding('utf8').on('data', data => { stderr += data; });
    child.on('error', reject);
    child.on('close', code => code === 0 ? resolve(stdout) : reject(new Error(stderr.trim() || `${command} exited with status ${code}`)));
    if (input == null) child.stdin.end();
    else child.stdin.end(input);
  });
}

module.exports = {
  activate() {
    this.subscriptions = new CompositeDisposable();
    this.subscriptions.add(atomium.commands.add('atomium-workspace', 'format:active-file', () => this.formatActiveFile()));
    this.subscriptions.add(atomium.keymaps.add('atomium-text-editor', { 'ctrl-alt-f': 'format:active-file' }));
  },

  deactivate() {
    this.subscriptions?.dispose();
    this.subscriptions = null;
  },

  async formatActiveFile() {
    const editor = atomium.workspace.getActiveTextEditor();
    const filePath = editor?.getPath();
    if (!editor || !filePath) {
      atomium.notifications.addInfo('Save the file before formatting it.');
      return;
    }
    const grammar = editor.getGrammar()?.scopeName;
    const formatter = atomium.config.get('atomium-format.formatters')?.[grammar];
    if (!formatter?.command) {
      atomium.notifications.addInfo(`No formatter is configured for ${grammar || 'this language'}.`, {
        detail: 'Configure atomium-format.formatters in Settings using the grammar scope as its key.'
      });
      return;
    }
    const args = (formatter.args || []).map(arg => arg.replaceAll('{file}', filePath));
    const cwd = atomium.project.getPaths().filter(root => filePath === root || filePath.startsWith(root + path.sep)).sort((a, b) => b.length - a.length)[0] || path.dirname(filePath);
    try {
      const input = formatter.stdin === false ? null : editor.getText();
      if (formatter.stdin === false) await editor.save();
      const output = await run(formatter.command, args, cwd, input);
      if (formatter.stdin === false) {
        await editor.getBuffer().reload();
      } else if (output.length > 0) {
        const cursor = editor.getCursorBufferPosition();
        editor.setText(output);
        editor.setCursorBufferPosition(cursor);
      }
    } catch (error) {
      atomium.notifications.addError('Formatting failed', { detail: error.message, dismissable: true });
    }
  }
};
