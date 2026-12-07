const os = require('os');
const path = require('path');

module.exports = class TerminalPanel {
  constructor() {
    this.pty = require('node-pty');
    const { Terminal } = require('@xterm/xterm');
    const { FitAddon } = require('@xterm/addon-fit');
    this.element = document.createElement('div');
    this.element.className = 'atomium-terminal-panel';
    this.terminalElement = document.createElement('div');
    this.terminalElement.className = 'atomium-terminal-screen';
    this.toolbar = document.createElement('div');
    this.toolbar.className = 'atomium-terminal-toolbar';
    this.runButton = document.createElement('button');
    this.runButton.className = 'btn';
    this.runButton.textContent = 'New terminal';
    this.runButton.addEventListener('click', () => this.start());
    this.status = document.createElement('span');
    this.status.textContent = 'Terminal stopped';
    this.toolbar.append(this.status, this.runButton);
    this.element.append(this.toolbar, this.terminalElement);
    this.panel = atomium.workspace.addBottomPanel({ item: this.element, visible: false, className: 'tool-panel panel-bottom atomium-terminal-tool-panel' });

    this.terminal = new Terminal({ convertEol: true, cursorBlink: true, scrollback: 5000 });
    this.fitAddon = new FitAddon();
    this.terminal.loadAddon(this.fitAddon);
    this.terminal.open(this.terminalElement);
    this.updateTheme();
    this.installStyles();
    this.input = this.terminal.onData(data => this.process?.write(data));
    this.resize = this.terminal.onResize(({ cols, rows }) => this.process?.resize(cols, rows));
    this.resizeObserver = new ResizeObserver(() => this.fit());
    this.resizeObserver.observe(this.terminalElement);
    this.pathSubscription = atomium.project.onDidChangePaths(() => this.writeProjectHint());
    this.themeSubscription = atomium.themes.onDidChangeActiveThemes(() => setTimeout(() => this.updateTheme(), 0));
    this.writeProjectHint();
  }

  installStyles() {
    if (document.querySelector('#atomium-xterm-styles')) return;
    try {
      const css = require('fs').readFileSync(require.resolve('@xterm/xterm/css/xterm.css'), 'utf8');
      const style = document.createElement('style');
      style.id = 'atomium-xterm-styles';
      style.textContent = css;
      document.head.append(style);
      this.ownsStyle = true;
    } catch (error) {
      this.terminal.writeln(`Could not load terminal styles: ${error.message}`);
    }
  }

  updateTheme() {
    const styles = getComputedStyle(this.element);
    this.terminal.options.theme = {
      background: styles.backgroundColor,
      foreground: styles.color,
      cursor: styles.color,
      selectionBackground: 'rgba(80, 140, 220, 0.35)'
    };
  }

  writeProjectHint() {
    const root = atomium.project.getPaths()[0];
    this.cwd = root || os.homedir();
    if (!this.process) this.status.textContent = `Ready · ${this.cwd}`;
  }

  toggle() {
    this.panel.isVisible() ? this.panel.hide() : this.panel.show();
    if (this.panel.isVisible()) {
      this.fit();
      if (!this.process) this.start();
      this.terminal.focus();
    }
  }

  fit() {
    if (!this.panel?.isVisible() || !this.terminalElement.clientWidth) return;
    try { this.fitAddon.fit(); } catch (_) {}
  }

  start() {
    if (this.process) {
      this.process.kill();
      this.process = null;
    }
    const shell = process.platform === 'win32' ? (process.env.COMSPEC || 'cmd.exe') : (process.env.SHELL || '/bin/sh');
    const args = process.platform === 'win32' ? [] : ['-l'];
    const cwd = this.cwd || atomium.project.getPaths()[0] || os.homedir();
    this.terminal.clear();
    this.terminal.writeln(`Atomium terminal · ${cwd}`);
    try {
      const child = this.pty.spawn(shell, args, {
        name: 'xterm-256color',
        cols: this.terminal.cols || 80,
        rows: this.terminal.rows || 24,
        cwd: path.resolve(cwd),
        env: { ...process.env, TERM: 'xterm-256color' }
      });
      this.process = child;
      this.status.textContent = `Running · ${shell}`;
      child.onData(data => this.terminal.write(data));
      child.onExit(({ exitCode }) => {
        if (this.process === child) {
          this.process = null;
          this.status.textContent = `Terminal stopped (exit ${exitCode})`;
          this.terminal.writeln('\r\n[Terminal exited. Choose New terminal to run commands again.]');
        }
      });
      this.terminal.focus();
      this.fit();
    } catch (error) {
      this.process = null;
      this.status.textContent = 'Terminal failed to start';
      this.terminal.writeln(`\r\nCould not start ${shell}: ${error.message}`);
    }
  }

  destroy() {
    this.process?.kill();
    this.resizeObserver?.disconnect();
    this.input?.dispose();
    this.resize?.dispose();
    this.pathSubscription?.dispose();
    this.themeSubscription?.dispose();
    this.terminal?.dispose();
    this.panel?.destroy();
    if (this.ownsStyle) document.querySelector('#atomium-xterm-styles')?.remove();
  }

  dispose() {
    this.destroy();
  }
};
