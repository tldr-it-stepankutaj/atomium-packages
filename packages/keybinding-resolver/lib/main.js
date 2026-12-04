const {CompositeDisposable} = require('atomium')

const KeyBindingResolverView = require('./keybinding-resolver-view')

const KEYBINDING_RESOLVER_URI = 'atomium://keybinding-resolver'

module.exports = {
  activate () {
    this.subscriptions = new CompositeDisposable()

    this.subscriptions.add(atomium.workspace.addOpener(uri => {
      if (uri === KEYBINDING_RESOLVER_URI) {
        return new KeyBindingResolverView()
      }
    }))

    this.subscriptions.add(atomium.commands.add('atomium-workspace', {
      'key-binding-resolver:toggle': () => this.toggle()
    }))
  },

  deactivate () {
    this.subscriptions.dispose()
  },

  toggle () {
    atomium.workspace.toggle(KEYBINDING_RESOLVER_URI)
  },

  deserializeKeyBindingResolverView (serialized) {
    return new KeyBindingResolverView()
  }
}
