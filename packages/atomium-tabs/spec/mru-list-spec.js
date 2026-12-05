const {it, fit, ffit, beforeEach, afterEach} = require('./async-spec-helpers') // eslint-disable-line no-unused-vars

const fs = require('fs-plus')
const path = require('path')
const temp = require('temp').track()

describe('MRU List', () => {
  let workspaceElement = null
  const enableMruConfigKey = 'atomium-tabs.enableMruTabSwitching'
  const displayMruTabListConfigKey = 'atomium-tabs.displayMruTabList'

  beforeEach(async () => {
    workspaceElement = atomium.workspace.getElement()

    await atomium.workspace.open('sample.js')

    await atomium.packages.activatePackage('atomium-tabs')
  })

  describe('.activate()', () => {
    const initialPaneCount = atomium.workspace.getPanes().length

    it('has exactly one modal panel per pane', async () => {
      expect(workspaceElement.querySelectorAll('.tabs-mru-switcher').length).toBe(initialPaneCount)

      let pane = atomium.workspace.getActivePane()
      pane.splitRight()
      expect(workspaceElement.querySelectorAll('.tabs-mru-switcher').length).toBe(initialPaneCount + 1)

      pane = atomium.workspace.getActivePane()
      pane.splitDown()
      expect(workspaceElement.querySelectorAll('.tabs-mru-switcher').length).toBe(initialPaneCount + 2)

      pane = atomium.workspace.getActivePane()
      await Promise.resolve(pane.close())

      expect(workspaceElement.querySelectorAll('.tabs-mru-switcher').length).toBe(initialPaneCount + 1)

      pane = atomium.workspace.getActivePane()
      await Promise.resolve(pane.close())

      expect(workspaceElement.querySelectorAll('.tabs-mru-switcher').length).toBe(initialPaneCount)
    })

    it("Doesn't build list until activated for the first time", () => {
      expect(workspaceElement.querySelectorAll('.tabs-mru-switcher').length).toBe(initialPaneCount)
      expect(workspaceElement.querySelectorAll('.tabs-mru-switcher li').length).toBe(0)
    })

    it("Doesn't activate when a single pane item is open", () => {
      const pane = atomium.workspace.getActivePane()
      atomium.commands.dispatch(pane, 'pane:show-next-recently-used-item')
      expect(workspaceElement.querySelectorAll('.tabs-mru-switcher li').length).toBe(0)
    })
  })

  describe('contents', () => {
    let pane = null
    const realSetTimeout = window.setTimeout

    beforeEach(async () => {
      // The MRU tab list is deliberately delayed before display.
      // Here we mock window.setTimeout rather than introducing a corresponding delay in tests
      // because faster tests are better.
      jasmine.getGlobal().setTimeout = (callback) => callback()
      await atomium.workspace.open('sample.png')
      pane = atomium.workspace.getActivePane()
    })

    afterEach(() => {
      jasmine.getGlobal().setTimeout = realSetTimeout
    })

    it('has one item per tab', () => {
      if (pane.onChooseNextMRUItem != null) {
        expect(pane.getItems().length).toBe(2)
        atomium.commands.dispatch(workspaceElement, 'pane:show-next-recently-used-item')
        expect(workspaceElement.querySelectorAll('.tabs-mru-switcher li').length).toBe(2)
      }
    })

    it('switches between two items', () => {
      const firstActiveItem = pane.getActiveItem()
      atomium.commands.dispatch(workspaceElement, 'pane:show-next-recently-used-item')
      const secondActiveItem = pane.getActiveItem()
      expect(secondActiveItem).toNotBe(firstActiveItem)
      atomium.commands.dispatch(workspaceElement, 'pane:move-active-item-to-top-of-stack')
      const thirdActiveItem = pane.getActiveItem()
      expect(thirdActiveItem).toBe(secondActiveItem)
      atomium.commands.dispatch(workspaceElement, 'pane:show-next-recently-used-item')
      atomium.commands.dispatch(workspaceElement, 'pane:move-active-item-to-top-of-stack')
      const fourthActiveItem = pane.getActiveItem()
      expect(fourthActiveItem).toBe(firstActiveItem)
    })

    it('disables display when configured to', () => {
      atomium.config.set(displayMruTabListConfigKey, false)
      expect(atomium.config.get(displayMruTabListConfigKey)).toBe(false)
      if (pane.onChooseNextMRUItem != null) {
        expect(pane.getItems().length).toBe(2)
        atomium.commands.dispatch(workspaceElement, 'pane:show-next-recently-used-item')
        expect(workspaceElement.querySelectorAll('.tabs-mru-switcher li').length).toBe(0)
      }
    })
  })

  describe('config', () => {
    let dotAtomiumPath = null

    beforeEach(() => {
      dotAtomiumPath = temp.path('tabs-spec-mru-config')
      atomium.config.configDirPath = dotAtomiumPath
      atomium.config.configFilePath = path.join(atomium.config.configDirPath, 'atomium.config.cson')
      atomium.keymaps.configDirPath = dotAtomiumPath
    })

    afterEach(() => fs.removeSync(dotAtomiumPath))

    it('defaults on', () => {
      expect(atomium.config.get(enableMruConfigKey)).toBe(true)
      expect(atomium.config.get(displayMruTabListConfigKey)).toBe(true)

      let bindings = atomium.keymaps.findKeyBindings({
        target: document.body,
        keystrokes: 'ctrl-tab'
      })
      expect(bindings.length).toBe(1)
      expect(bindings[0].command).toBe('pane:show-next-recently-used-item')

      bindings = atomium.keymaps.findKeyBindings({
        target: document.body,
        keystrokes: 'ctrl-tab ^ctrl'
      })
      expect(bindings.length).toBe(1)
      expect(bindings[0].command).toBe('pane:move-active-item-to-top-of-stack')

      bindings = atomium.keymaps.findKeyBindings({
        target: document.body,
        keystrokes: 'ctrl-shift-tab'
      })
      expect(bindings.length).toBe(1)
      expect(bindings[0].command).toBe('pane:show-previous-recently-used-item')

      bindings = atomium.keymaps.findKeyBindings({
        target: document.body,
        keystrokes: 'ctrl-shift-tab ^ctrl'
      })
      expect(bindings.length).toBe(1)
      expect(bindings[0].command).toBe('pane:move-active-item-to-top-of-stack')
    })

    it('alters keybindings when disabled', () => {
      atomium.config.set(enableMruConfigKey, false)
      let bindings = atomium.keymaps.findKeyBindings({
        target: document.body,
        keystrokes: 'ctrl-tab'
      })
      expect(bindings.length).toBe(2)
      expect(bindings[0].command).toBe('pane:show-next-item')

      bindings = atomium.keymaps.findKeyBindings({
        target: document.body,
        keystrokes: 'ctrl-tab ^ctrl'
      })
      expect(bindings.length).toBe(2)
      expect(bindings[0].command).toBe('unset!')

      bindings = atomium.keymaps.findKeyBindings({
        target: document.body,
        keystrokes: 'ctrl-shift-tab'
      })
      expect(bindings.length).toBe(2)
      expect(bindings[0].command).toBe('pane:show-previous-item')

      bindings = atomium.keymaps.findKeyBindings({
        target: document.body,
        keystrokes: 'ctrl-shift-tab ^ctrl'
      })
      expect(bindings.length).toBe(2)
      expect(bindings[0].command).toBe('unset!')
    })
  })
})
