const fs = require('fs-plus')
const {it, fit, ffit, beforeEach} = require('./async-spec-helpers') // eslint-disable-line

describe('Autosave', () => {
  let workspaceElement, initialActiveItem, otherItem1, otherItem2

  beforeEach(async () => {
    workspaceElement = atomium.views.getView(atomium.workspace)
    jasmine.attachToDOM(workspaceElement)

    await atomium.packages.activatePackage('atomium-autosave')

    await atomium.workspace.open('sample.js')

    initialActiveItem = atomium.workspace.getActiveTextEditor()

    if (atomium.workspace.createItemForURI != null) {
      otherItem1 = await atomium.workspace.createItemForURI('sample.coffee')
    } else {
      otherItem1 = await atomium.workspace.open('sample.coffee', {activateItem: false})
    }

    otherItem2 = otherItem1.copy()

    spyOn(initialActiveItem, 'save').andCallFake(() => Promise.resolve())
    spyOn(otherItem1, 'save').andCallFake(() => Promise.resolve())
    spyOn(otherItem2, 'save').andCallFake(() => Promise.resolve())
  })

  describe('when the item is not modified', () => {
    it('does not autosave the item', () => {
      atomium.config.set('atomium-autosave.enabled', true)
      atomium.workspace.getActivePane().splitRight({items: [otherItem1]})
      expect(initialActiveItem.save).not.toHaveBeenCalled()
    })
  })

  describe('when the buffer is modified', () => {
    beforeEach(() => initialActiveItem.setText('i am modified'))

    it('autosaves newly added items', async () => {
      const newItem = await atomium.workspace.createItemForURI('notyet.js')
      spyOn(newItem, 'isModified').andReturn(true)

      atomium.config.set('atomium-autosave.enabled', true)
      spyOn(atomium.workspace.getActivePane(), 'saveItem').andCallFake(() => Promise.resolve())
      atomium.workspace.getActivePane().addItem(newItem)

      expect(atomium.workspace.getActivePane().saveItem).toHaveBeenCalledWith(newItem)
    })

    describe('when a pane loses focus', () => {
      it('saves the item if autosave is enabled and the item has a uri', () => {
        document.body.focus()
        expect(initialActiveItem.save).not.toHaveBeenCalled()

        workspaceElement.focus()
        atomium.config.set('atomium-autosave.enabled', true)
        document.body.focus()
        expect(initialActiveItem.save).toHaveBeenCalled()
      })

      it('suppresses autosave if the file does not exist', () => {
        document.body.focus()
        expect(initialActiveItem.save).not.toHaveBeenCalled()

        workspaceElement.focus()
        atomium.config.set('atomium-autosave.enabled', true)

        const originalPath = atomium.workspace.getActiveTextEditor().getPath()
        const tmpPath = `${originalPath}~`
        fs.renameSync(originalPath, tmpPath)

        document.body.focus()
        expect(initialActiveItem.save).not.toHaveBeenCalled()

        fs.renameSync(tmpPath, originalPath)
      })

      it('suppresses autosave if the focused element is contained by the editor, such as occurs when opening the autocomplete menu', () => {
        atomium.config.set('atomium-autosave.enabled', true)
        const focusStealer = document.createElement('div')
        focusStealer.setAttribute('tabindex', -1)

        const textEditorElement = atomium.views.getView(atomium.workspace.getActiveTextEditor())
        textEditorElement.appendChild(focusStealer)
        focusStealer.focus()
        expect(initialActiveItem.save).not.toHaveBeenCalled()
      })
    })

    describe('when a new pane is created', () => {
      it('saves the item if autosave is enabled and the item has a uri', () => {
        const leftPane = atomium.workspace.getActivePane()
        const rightPane = leftPane.splitRight()
        expect(initialActiveItem.save).not.toHaveBeenCalled()

        rightPane.destroy()
        leftPane.activate()

        atomium.config.set('atomium-autosave.enabled', true)
        leftPane.splitRight()
        expect(initialActiveItem.save).toHaveBeenCalled()
      })
    })

    describe('when an item is destroyed', () => {
      describe('when the item is the active item', () => {
        it('does not save the item if autosave is enabled and the item has a uri', async () => {
          let leftPane = atomium.workspace.getActivePane()
          const rightPane = leftPane.splitRight({items: [otherItem1]})
          leftPane.activate()
          expect(initialActiveItem).toBe(atomium.workspace.getActivePaneItem())
          leftPane.destroyItem(initialActiveItem)
          expect(initialActiveItem.save).not.toHaveBeenCalled()

          otherItem2.setText('I am also modified')
          atomium.config.set('atomium-autosave.enabled', true)
          leftPane = rightPane.splitLeft({items: [otherItem2]})
          expect(otherItem2).toBe(atomium.workspace.getActivePaneItem())
          await leftPane.destroyItem(otherItem2)
          expect(otherItem2.save).toHaveBeenCalled()
        })
      })

      describe('when the item is NOT the active item', () => {
        it('does not save the item if autosave is enabled and the item has a uri', () => {
          let leftPane = atomium.workspace.getActivePane()
          const rightPane = leftPane.splitRight({items: [otherItem1]})
          expect(initialActiveItem).not.toBe(atomium.workspace.getActivePaneItem())
          leftPane.destroyItem(initialActiveItem)
          expect(initialActiveItem.save).not.toHaveBeenCalled()

          otherItem2.setText('I am also modified')
          atomium.config.set('atomium-autosave.enabled', true)
          leftPane = rightPane.splitLeft({items: [otherItem2]})
          rightPane.focus()
          expect(otherItem2).not.toBe(atomium.workspace.getActivePaneItem())
          leftPane.destroyItem(otherItem2)
          expect(otherItem2.save).toHaveBeenCalled()
        })
      })
    })

    describe('when the item does not have a URI', () => {
      it('does not save the item', async () => {
        await atomium.workspace.open()

        const pathLessItem = atomium.workspace.getActiveTextEditor()
        spyOn(pathLessItem, 'save').andCallThrough()
        pathLessItem.setText('text!')
        expect(pathLessItem.getURI()).toBeFalsy()

        atomium.config.set('atomium-autosave.enabled', true)
        atomium.workspace.getActivePane().destroyItem(pathLessItem)
        expect(pathLessItem.save).not.toHaveBeenCalled()
      })
    })
  })

  describe('when the window is blurred', () => {
    it('saves all items', () => {
      atomium.config.set('atomium-autosave.enabled', true)

      const leftPane = atomium.workspace.getActivePane()
      leftPane.splitRight({items: [otherItem1]})

      initialActiveItem.insertText('a')
      otherItem1.insertText('b')

      window.dispatchEvent(new FocusEvent('blur'))

      expect(initialActiveItem.save).toHaveBeenCalled()
      expect(otherItem1.save).toHaveBeenCalled()
    })
  })

  describe('when the package is deactivated', () => {
    it('saves all items and waits for saves to complete', () => {
      atomium.config.set('atomium-autosave.enabled', true)

      const leftPane = atomium.workspace.getActivePane()
      leftPane.splitRight({items: [otherItem1]})

      initialActiveItem.insertText('a')
      otherItem1.insertText('b')

      let deactivated = false
      let asyncDeactivateSupported = true
      let resolveInitial = () => {}
      let resolveOther = () => {}
      initialActiveItem.save.andCallFake(() => {
        return new Promise(resolve => {
          resolveInitial = resolve
        })
      })
      otherItem1.save.andCallFake(() => {
        return new Promise(resolve => {
          resolveOther = resolve
        })
      })

      let deactivatePromise = atomium.packages.deactivatePackage('atomium-autosave')
      if (!deactivatePromise || !deactivatePromise.then || typeof deactivatePromise.then !== 'function') {
        // Atomium does not support asynchronous package deactivation.
        // This keeps us from failing on 1.20
        asyncDeactivateSupported = false
        deactivatePromise = Promise.resolve()
      }
      deactivatePromise.then((result) => {
        if (result === undefined) {
          // This keeps us from failing on 1.21-beta1
          asyncDeactivateSupported = false
        }
        deactivated = true
      })

      waitsForPromise(() => Promise.resolve())

      runs(() => {
        if (asyncDeactivateSupported) {
          expect(deactivated).toBe(false)
        }

        resolveInitial()
        resolveOther()
      })

      waitsFor(() => !asyncDeactivateSupported || deactivated)
    })
  })

  it("saves via the item's Pane so that write errors are handled via notifications", async () => {
    const saveError = new Error('Save failed')
    saveError.code = 'EACCES'
    saveError.path = initialActiveItem.getPath()
    initialActiveItem.save.andThrow(saveError)

    const errorCallback = jasmine.createSpy('errorCallback').andCallFake(({preventDefault}) => preventDefault())
    atomium.onWillThrowError(errorCallback)
    spyOn(atomium.notifications, 'addWarning')

    initialActiveItem.insertText('a')
    atomium.config.set('atomium-autosave.enabled', true)

    await atomium.workspace.destroyActivePaneItem()
    expect(initialActiveItem.save).toHaveBeenCalled()
    expect(atomium.notifications.addWarning.callCount > 0 || errorCallback.callCount > 0).toBe(true)
  })

  describe('dontSaveIf service', () => {
    it("doesn't save a paneItem if a predicate function registered via the dontSaveIf service returns true", async () => {
      atomium.workspace.getActivePane().addItem(otherItem1)
      atomium.config.set('atomium-autosave.enabled', true)
      const service = atomium.packages.getActivePackage('atomium-autosave').mainModule.provideService()
      service.dontSaveIf(paneItem => paneItem === initialActiveItem)

      initialActiveItem.setText('foo')
      otherItem1.setText('bar')

      window.dispatchEvent(new FocusEvent('blur'))

      expect(initialActiveItem.save).not.toHaveBeenCalled()
      expect(otherItem1.save).toHaveBeenCalled()
    })
  })
})
