'use babel'
/* eslint-env jasmine */

import { conditionPromise, waitForAutocomplete } from './spec-helper'

describe('Autocomplete Manager', () => {
  let editorView
  let editor
  let mainModule

  beforeEach(() => {
    // Set to live completion
    atomium.config.set('atomium-autocomplete-plus.enableAutoActivation', true)
    atomium.config.set('editor.fontSize', '16')

    let workspaceElement = atomium.views.getView(atomium.workspace)
    jasmine.attachToDOM(workspaceElement)
  })

  describe('Undo a completion', () => {
    beforeEach(async () => {
      jasmine.useRealClock()
      atomium.config.set('atomium-autocomplete-plus.enableAutoActivation', true)

      editor = await atomium.workspace.open('sample.js')

      await atomium.packages.activatePackage('atomium-language-javascript')

      // Activate the package
      mainModule = (await atomium.packages.activatePackage('atomium-autocomplete-plus')).mainModule

      await conditionPromise(() =>
        mainModule.autocompleteManager && mainModule.autocompleteManager.ready
      )
    })

    it('restores the previous state', async () => {
      // Trigger an autocompletion
      editor.moveToBottom()
      editor.moveToBeginningOfLine()
      editor.insertText('f')

      await waitForAutocomplete(editor)

      // Accept suggestion
      editorView = atomium.views.getView(editor)
      atomium.commands.dispatch(editorView, 'autocomplete-plus:confirm')

      expect(editor.getBuffer().getLastLine()).toEqual('function')

      editor.undo()

      expect(editor.getBuffer().getLastLine()).toEqual('f')
    })
  })
})
