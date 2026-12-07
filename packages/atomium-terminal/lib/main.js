const { CompositeDisposable } = require('atomium');
const TerminalPanel = require('./terminal-panel');

let terminal;
let subscriptions;

module.exports = {
  activate() {
    subscriptions = new CompositeDisposable();
    try {
      terminal = new TerminalPanel();
    } catch (error) {
      atomium.notifications.addError('Terminal could not initialize', { detail: error.message, dismissable: true });
      return;
    }
    subscriptions.add(terminal);
    subscriptions.add(atomium.commands.add('atomium-workspace', 'terminal:toggle', () => terminal.toggle()));
    subscriptions.add(atomium.commands.add('atomium-workspace', 'terminal:new', () => terminal.start()));
    subscriptions.add(atomium.keymaps.add('atomium-workspace', { 'ctrl-`': 'terminal:toggle' }));
  },

  deactivate() {
    subscriptions?.dispose();
    subscriptions = null;
    terminal = null;
  }
};
