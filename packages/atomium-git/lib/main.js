const { CompositeDisposable } = require('atomium');
const GitPanel = require('./git-panel');

let subscriptions;
let panel;

module.exports = {
  activate() {
    subscriptions = new CompositeDisposable();
    panel = new GitPanel();
    subscriptions.add(panel);
    subscriptions.add(atomium.commands.add('atomium-workspace', 'git:toggle', () => panel.toggle()));
    subscriptions.add(atomium.commands.add('atomium-workspace', 'git:refresh', () => panel.refresh()));
    subscriptions.add(atomium.keymaps.add('atomium-workspace', { 'ctrl-shift-9': 'git:toggle' }));
  },

  deactivate() {
    subscriptions?.dispose();
    subscriptions = null;
    panel = null;
  }
};
