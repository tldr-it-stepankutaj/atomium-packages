const {CompositeDisposable} = require('atomium')

let TimecopView = null
const ViewURI = 'atomium://timecop'

module.exports = {
  activate () {
    this.subscriptions = new CompositeDisposable()
    this.subscriptions.add(atomium.workspace.addOpener(filePath => {
      if (filePath === ViewURI) return this.createTimecopView({uri: ViewURI})
    }))

    this.subscriptions.add(atomium.commands.add('atomium-workspace', 'timecop:view', () => atomium.workspace.open(ViewURI)))
  },

  deactivate () {
    this.subscriptions.dispose()
  },

  createTimecopView (state) {
    if (TimecopView == null) TimecopView = require('./timecop-view')
    return new TimecopView(state)
  }
}
