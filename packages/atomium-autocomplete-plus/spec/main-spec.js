'use babel'
/* eslint-env jasmine */

import { conditionPromise, waitForAutocomplete } from './spec-helper'

describe('Autocomplete', () => {
  let editorView
  let editor
  let autocompleteManager
  let mainModule

  beforeEach(async () => {
    jasmine.useRealClock()

    // Set to live completion
    atomium.config.set('atomium-autocomplete-plus.enableAutoActivation', true)
    atomium.config.set('atomium-autocomplete-plus.fileBlacklist', ['.*', '*.md'])

    let workspaceElement = atomium.views.getView(atomium.workspace)
    jasmine.attachToDOM(workspaceElement)

    editor = await atomium.workspace.open('sample.js')
    await atomium.packages.activatePackage('atomium-language-javascript')

    // Activate the package
    mainModule = (await atomium.packages.activatePackage('atomium-autocomplete-plus')).mainModule

    await conditionPromise(() =>
      mainModule.autocompleteManager && mainModule.autocompleteManager.ready
    )

    autocompleteManager = mainModule.autocompleteManager
    editorView = atomium.views.getView(editor)
  })

  describe('@activate()', () =>
    it('activates autocomplete and initializes AutocompleteManager', () => {
      expect(autocompleteManager).toBeDefined()
      expect(editorView.querySelector('.autocomplete-plus')).not.toExist()
    })
  )

  describe('@deactivate()', () => {
    it('removes all autocomplete views', async () => {
      // Trigger an autocompletion
      editor.moveToBottom()
      editor.insertText('A')

      await waitForAutocomplete(editor)

      expect(editorView.querySelector('.autocomplete-plus')).toExist()

      // Deactivate the package
      await atomium.packages.deactivatePackage('atomium-autocomplete-plus')
      expect(editorView.querySelector('.autocomplete-plus')).not.toExist()
    })
  })
})
