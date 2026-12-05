const {CompositeDisposable} = require('atomium')
let StyleguideView = null

const STYLEGUIDE_URI = 'atomium://styleguide'

module.exports = {
  activate () {
    this.subscriptions = new CompositeDisposable()
    this.subscriptions.add(atomium.workspace.addOpener(filePath => {
      if (filePath === STYLEGUIDE_URI) return this.createStyleguideView({uri: STYLEGUIDE_URI})
    }))
    this.subscriptions.add(atomium.commands.add('atomium-workspace', 'styleguide:show', () => atomium.workspace.open(STYLEGUIDE_URI))
    )
  },

  deactivate () {
    this.subscriptions.dispose()
  },

  createStyleguideView (state) {
    if (StyleguideView == null) StyleguideView = require('./styleguide-view')
    return new StyleguideView(state)
  }
}
