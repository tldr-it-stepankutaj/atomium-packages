// Nothing may touch Node/Electron APIs at load time: the main file is part of
// the V8 startup snapshot, so `require('atomium')` happens inside activate().

// Files whose content is one long unstructured line are offered for formatting.
const MIN_UNFORMATTED_LENGTH = 200
const MAX_AUTO_CHECK_LENGTH = 5 * 1024 * 1024

function indentOf (editor) {
  return editor.getSoftTabs() ? ' '.repeat(editor.getTabLength()) : '\t'
}

function isJsonEditor (editor) {
  const grammar = editor.getGrammar()
  return grammar != null && grammar.scopeName === 'source.json'
}

function looksUnformatted (text) {
  return text.length >= MIN_UNFORMATTED_LENGTH &&
    text.length <= MAX_AUTO_CHECK_LENGTH &&
    text.trim().split('\n').length <= 2
}

module.exports = {
  activate () {
    const {CompositeDisposable} = require('atomium')
    this.subscriptions = new CompositeDisposable()
    this.offered = new WeakSet()

    this.subscriptions.add(
      atomium.commands.add('atomium-text-editor', 'json:format', event => {
        const editor = event.currentTarget.getModel()
        if (!this.format(editor)) event.abortKeyBinding()
      })
    )

    this.subscriptions.add(
      atomium.workspace.observeTextEditors(editor => this.maybeOffer(editor))
    )
  },

  deactivate () {
    this.subscriptions.dispose()
  },

  // Formats the selection (when it is valid JSON) or the whole buffer.
  format (editor) {
    const selection = editor.getLastSelection()
    const range = selection.isEmpty() ? editor.getBuffer().getRange() : selection.getBufferRange()
    const text = editor.getTextInBufferRange(range)

    let value
    try {
      value = JSON.parse(text)
    } catch (error) {
      atomium.notifications.addError('Cannot format: invalid JSON', {detail: error.message})
      return false
    }

    const formatted = JSON.stringify(value, null, indentOf(editor)) +
      (selection.isEmpty() && text.endsWith('\n') ? '\n' : '')
    if (formatted !== text) editor.setTextInBufferRange(range, formatted)
    return true
  },

  maybeOffer (editor) {
    if (this.offered.has(editor)) return
    const check = () => {
      if (this.offered.has(editor) || !isJsonEditor(editor)) return
      const text = editor.getText()
      if (!looksUnformatted(text)) return
      try { JSON.parse(text) } catch (error) { return }

      this.offered.add(editor)
      const notification = atomium.notifications.addInfo('This JSON is not formatted', {
        dismissable: true,
        detail: 'It is a single long line. Format it to make it readable?',
        buttons: [
          {
            text: 'Format',
            onDidClick: () => {
              this.format(editor)
              notification.dismiss()
            }
          },
          {text: 'Not now', onDidClick: () => notification.dismiss()}
        ]
      })
    }
    // The grammar is assigned shortly after the editor is created.
    setTimeout(check, 300)
  }
}
