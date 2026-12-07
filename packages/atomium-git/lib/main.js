const { CompositeDisposable } = require('atomium');
const GitPanel = require('./git-panel');
const BlameManager = require('./blame-manager');

let subscriptions;
let panel;

module.exports = {
  activate() {
    subscriptions = new CompositeDisposable();
    panel = new GitPanel();
    const blameManager = new BlameManager();
    subscriptions.add(panel);
    subscriptions.add(blameManager);
    subscriptions.add(atomium.commands.add('atomium-workspace', 'git:toggle', () => panel.toggle()));
    subscriptions.add(atomium.commands.add('atomium-workspace', 'git:refresh', () => panel.refresh()));
    subscriptions.add(atomium.commands.add('atomium-workspace', 'git:toggle-blame', () => blameManager.toggle()));
    subscriptions.add(atomium.keymaps.add('atomium-workspace', { 'ctrl-shift-9': 'git:toggle' }));
  },

  deactivate() {
    subscriptions?.dispose();
    subscriptions = null;
    panel = null;
  }
};
