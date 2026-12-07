const { execFile } = require('child_process');
const { promisify } = require('util');
const path = require('path');
const run = promisify(execFile);

function git(cwd, args) {
  return run('git', args, { cwd, encoding: 'utf8', maxBuffer: 8 * 1024 * 1024 }).then(({ stdout }) => stdout.trimEnd());
}

function element(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text != null) node.textContent = text;
  return node;
}

module.exports = class GitPanel {
  constructor() {
    this.element = element('div', 'atomium-git-panel');
    this.element.tabIndex = -1;
    this.header = element('div', 'atomium-git-header');
    this.branch = element('span', 'atomium-git-branch', 'Git');
    this.refreshButton = element('button', 'atomium-git-refresh', 'Refresh');
    this.refreshButton.addEventListener('click', () => this.refresh());
    this.header.append(this.branch, this.refreshButton);
    this.status = element('div', 'atomium-git-status');
    this.form = element('form', 'atomium-git-commit-form');
    this.message = element('input', 'input-text atomium-git-commit-message');
    this.message.placeholder = 'Commit message';
    this.message.setAttribute('aria-label', 'Commit message');
    this.commitButton = element('button', 'btn btn-primary', 'Commit staged changes');
    this.form.append(this.message, this.commitButton);
    this.form.addEventListener('submit', event => { event.preventDefault(); this.commit(); });
    this.element.append(this.header, this.status, this.form);
    this.panel = atomium.workspace.addBottomPanel({ item: this.element, visible: false, className: 'tool-panel panel-bottom atomium-git-tool-panel' });
    this.refreshTimer = setInterval(() => this.refresh(), atomium.config.get('atomium-git.refreshInterval') || 3000);
    this.pathSubscription = atomium.project.onDidChangePaths(() => this.refresh());
    this.refresh();
  }

  toggle() {
    this.panel.isVisible() ? this.panel.hide() : this.panel.show();
    if (this.panel.isVisible()) this.refresh();
  }

  destroy() {
    clearInterval(this.refreshTimer);
    this.pathSubscription?.dispose();
    this.panel?.destroy();
  }

  async refresh() {
    if (this.refreshing) return;
    this.refreshing = true;
    try {
      const [root] = atomium.project.getPaths();
      if (!root) {
        this.repoPath = null;
        this.branch.textContent = 'No project open';
        this.status.replaceChildren(element('div', 'atomium-git-empty', 'Open a Git project to see its changes.'));
        return;
      }
      this.repoPath = await git(root, ['rev-parse', '--show-toplevel']);
      const [branch, output] = await Promise.all([
        git(this.repoPath, ['branch', '--show-current']).catch(() => 'HEAD'),
        git(this.repoPath, ['status', '--porcelain=v1', '--untracked-files=all', '--no-renames'])
      ]);
      this.branch.textContent = branch || 'Detached HEAD';
      this.status.replaceChildren();
      const rows = output ? output.split('\n') : [];
      if (!rows.length) this.status.append(element('div', 'atomium-git-clean', 'Working tree clean'));
      for (const row of rows) {
        const x = row[0];
        const y = row[1];
        const filePath = row.slice(3);
        const staged = x !== ' ' && x !== '?';
        const unstaged = y !== ' ' || row.startsWith('??');
        const item = element('div', `atomium-git-file${staged ? ' is-staged' : ''}`);
        const label = element('button', 'atomium-git-file-name', `${row.startsWith('??') ? 'U' : `${x}${y}`.trim()}  ${filePath}`);
        label.title = filePath;
        label.addEventListener('click', () => atomium.workspace.open(path.join(this.repoPath, filePath)));
        const action = element('button', 'btn atomium-git-stage', staged ? (unstaged ? 'Stage' : 'Unstage') : 'Stage');
        action.addEventListener('click', () => this.stage(filePath, staged && !unstaged));
        item.append(label, action);
        this.status.append(item);
      }
      this.commitButton.disabled = !rows.some(row => row[0] !== ' ' && row[0] !== '?');
    } catch (error) {
      this.repoPath = null;
      this.branch.textContent = 'Not a Git repository';
      this.status.replaceChildren(element('div', 'atomium-git-error', error.message));
    } finally {
      this.refreshing = false;
    }
  }

  async stage(filePath, unstage) {
    if (!this.repoPath) return;
    try {
      await git(this.repoPath, unstage ? ['reset', '--', filePath] : ['add', '--', filePath]);
      await this.refresh();
    } catch (error) {
      atomium.notifications.addError('Git operation failed', { detail: error.message });
    }
  }

  async commit() {
    const message = this.message.value.trim();
    if (!this.repoPath || !message) return;
    this.commitButton.disabled = true;
    try {
      await git(this.repoPath, ['commit', '-m', message]);
      this.message.value = '';
      await this.refresh();
    } catch (error) {
      atomium.notifications.addError('Commit failed', { detail: error.stderr || error.message });
      this.commitButton.disabled = false;
    }
  }
};
