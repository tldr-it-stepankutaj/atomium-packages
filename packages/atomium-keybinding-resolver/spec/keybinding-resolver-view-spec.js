const {it, fit, ffit, beforeEach} = require('./async-spec-helpers') // eslint-disable-line no-unused-vars
const etch = require('etch')

describe('KeyBindingResolverView', () => {
  let workspaceElement, bottomDockElement

  beforeEach(async () => {
    workspaceElement = atomium.views.getView(atomium.workspace)
    bottomDockElement = atomium.views.getView(atomium.workspace.getBottomDock())
    await atomium.packages.activatePackage('atomium-keybinding-resolver')
    jasmine.attachToDOM(workspaceElement);
  })

  describe('when the key-binding-resolver:toggle event is triggered', () => {
    it('toggles the view', async () => {
      expect(atomium.workspace.getBottomDock().isVisible()).toBe(false)
      expect(bottomDockElement.querySelector('.key-binding-resolver')).not.toExist()

      await atomium.commands.dispatch(workspaceElement, 'key-binding-resolver:toggle')
      expect(atomium.workspace.getBottomDock().isVisible()).toBe(true)
      expect(bottomDockElement.querySelector('.key-binding-resolver')).toExist()

      await atomium.commands.dispatch(workspaceElement, 'key-binding-resolver:toggle')
      expect(atomium.workspace.getBottomDock().isVisible()).toBe(false)
      expect(bottomDockElement.querySelector('.key-binding-resolver')).toExist()

      await atomium.commands.dispatch(workspaceElement, 'key-binding-resolver:toggle')
      expect(atomium.workspace.getBottomDock().isVisible()).toBe(true)
      expect(bottomDockElement.querySelector('.key-binding-resolver')).toExist()
    })

    it('focuses the view if it is not visible instead of destroying it', async () => {
      expect(atomium.workspace.getBottomDock().isVisible()).toBe(false)
      expect(bottomDockElement.querySelector('.key-binding-resolver')).not.toExist()

      await atomium.commands.dispatch(workspaceElement, 'key-binding-resolver:toggle')
      expect(atomium.workspace.getBottomDock().isVisible()).toBe(true)
      expect(bottomDockElement.querySelector('.key-binding-resolver')).toExist()

      atomium.workspace.getBottomDock().hide()
      await atomium.commands.dispatch(workspaceElement, 'key-binding-resolver:toggle')

      expect(atomium.workspace.getBottomDock().isVisible()).toBe(true)
      expect(bottomDockElement.querySelector('.key-binding-resolver')).toExist()
    })
  })

  describe('capturing keybinding events', () => {
    it('captures events when the keybinding resolver is visible', async () => {
      await atomium.commands.dispatch(workspaceElement, 'key-binding-resolver:toggle')
      const keybindingResolverView = atomium.workspace.getBottomDock().getActivePaneItem()
      expect(keybindingResolverView.keybindingDisposables).not.toBe(null)

      document.dispatchEvent(atomium.keymaps.constructor.buildKeydownEvent('x', {target: bottomDockElement}))
      await etch.getScheduler().getNextUpdatePromise()
      expect(bottomDockElement.querySelector('.key-binding-resolver .keystroke').textContent).toBe('x')
    })

    it('does not capture events when the keybinding resolver is not the active pane item', async () => {
      await atomium.commands.dispatch(workspaceElement, 'key-binding-resolver:toggle')
      const keybindingResolverView = atomium.workspace.getBottomDock().getActivePaneItem()
      expect(keybindingResolverView.keybindingDisposables).not.toBe(null)

      atomium.workspace.getBottomDock().getActivePane().splitRight()
      expect(keybindingResolverView.keybindingDisposables).toBe(null)

      atomium.workspace.getBottomDock().getActivePane().destroy()
      document.dispatchEvent(atomium.keymaps.constructor.buildKeydownEvent('x', {target: bottomDockElement}))
      await etch.getScheduler().getNextUpdatePromise()
      expect(bottomDockElement.querySelector('.key-binding-resolver .keystroke').textContent).toBe('x')
    })

    it('does not capture events when the dock the keybinding resolver is in is not visible', async () => {
      await atomium.commands.dispatch(workspaceElement, 'key-binding-resolver:toggle')
      const keybindingResolverView = atomium.workspace.getBottomDock().getActivePaneItem()
      expect(keybindingResolverView.keybindingDisposables).not.toBe(null)

      atomium.workspace.getBottomDock().hide()
      expect(keybindingResolverView.keybindingDisposables).toBe(null)

      atomium.workspace.getBottomDock().show()
      document.dispatchEvent(atomium.keymaps.constructor.buildKeydownEvent('x', {target: bottomDockElement}))
      await etch.getScheduler().getNextUpdatePromise()
      expect(bottomDockElement.querySelector('.key-binding-resolver .keystroke').textContent).toBe('x')
    })
  })

  describe('when a keydown event occurs', () => {
    it('displays all commands for the keydown event but does not clear for the keyup when there is no keyup binding', async () => {
      atomium.keymaps.add('name', {
        '.workspace': {
          'x': 'match-1'
        }
      })
      atomium.keymaps.add('name', {
        '.workspace': {
          'x': 'match-2'
        }
      })
      atomium.keymaps.add('name', {
        '.never-again': {
          'x': 'unmatch-2'
        }
      })

      await atomium.commands.dispatch(workspaceElement, 'key-binding-resolver:toggle')

      document.dispatchEvent(atomium.keymaps.constructor.buildKeydownEvent('x', {target: bottomDockElement}))
      await etch.getScheduler().getNextUpdatePromise()
      expect(bottomDockElement.querySelector('.key-binding-resolver .keystroke').textContent).toBe('x')
      expect(bottomDockElement.querySelectorAll('.key-binding-resolver .used')).toHaveLength(1)
      expect(bottomDockElement.querySelectorAll('.key-binding-resolver .unused')).toHaveLength(1)
      expect(bottomDockElement.querySelectorAll('.key-binding-resolver .unmatched')).toHaveLength(1)

      // It should not render the keyup event data because there is no match
      spyOn(etch.getScheduler(), 'updateDocument').andCallThrough()
      document.dispatchEvent(atomium.keymaps.constructor.buildKeyupEvent('x', {target: bottomDockElement}))
      expect(etch.getScheduler().updateDocument).not.toHaveBeenCalled()
      expect(bottomDockElement.querySelector('.key-binding-resolver .keystroke').textContent).toBe('x')
      expect(bottomDockElement.querySelectorAll('.key-binding-resolver .used')).toHaveLength(1)
      expect(bottomDockElement.querySelectorAll('.key-binding-resolver .unused')).toHaveLength(1)
      expect(bottomDockElement.querySelectorAll('.key-binding-resolver .unmatched')).toHaveLength(1)
    })

    it('displays all commands for the keydown event but does not clear for the keyup when there is no keyup binding', async () => {
      atomium.keymaps.add('name', {
        '.workspace': {
          'x': 'match-1'
        }
      })
      atomium.keymaps.add('name', {
        '.workspace': {
          'x ^x': 'match-2'
        }
      })
      atomium.keymaps.add('name', {
        '.workspace': {
          'a ^a': 'match-3'
        }
      })
      atomium.keymaps.add('name', {
        '.never-again': {
          'x': 'unmatch-2'
        }
      })

      await atomium.commands.dispatch(workspaceElement, 'key-binding-resolver:toggle')

      // Not partial because it dispatches the command for `x` immediately due to only having keyup events in remainder of partial match
      document.dispatchEvent(atomium.keymaps.constructor.buildKeydownEvent('x', {target: bottomDockElement}))
      await etch.getScheduler().getNextUpdatePromise()
      expect(bottomDockElement.querySelector('.key-binding-resolver .keystroke').textContent).toBe('x')
      expect(bottomDockElement.querySelectorAll('.key-binding-resolver .used')).toHaveLength(1)
      expect(bottomDockElement.querySelectorAll('.key-binding-resolver .unused')).toHaveLength(0)
      expect(bottomDockElement.querySelectorAll('.key-binding-resolver .unmatched')).toHaveLength(1)

      // It should not render the keyup event data because there is no match
      document.dispatchEvent(atomium.keymaps.constructor.buildKeyupEvent('x', {target: bottomDockElement}))
      await etch.getScheduler().getNextUpdatePromise()
      expect(bottomDockElement.querySelector('.key-binding-resolver .keystroke').textContent).toBe('x ^x')
      expect(bottomDockElement.querySelectorAll('.key-binding-resolver .used')).toHaveLength(1)
      expect(bottomDockElement.querySelectorAll('.key-binding-resolver .unused')).toHaveLength(0)
      expect(bottomDockElement.querySelectorAll('.key-binding-resolver .unmatched')).toHaveLength(0)

      document.dispatchEvent(atomium.keymaps.constructor.buildKeydownEvent('a', {target: bottomDockElement}))
      await etch.getScheduler().getNextUpdatePromise()
      expect(bottomDockElement.querySelector('.key-binding-resolver .keystroke').textContent).toBe('a (partial)')
      expect(bottomDockElement.querySelectorAll('.key-binding-resolver .used')).toHaveLength(0)
      expect(bottomDockElement.querySelectorAll('.key-binding-resolver .unused')).toHaveLength(1)
      expect(bottomDockElement.querySelectorAll('.key-binding-resolver .unmatched')).toHaveLength(0)

      document.dispatchEvent(atomium.keymaps.constructor.buildKeyupEvent('a', {target: bottomDockElement}))
      await etch.getScheduler().getNextUpdatePromise()
      expect(bottomDockElement.querySelector('.key-binding-resolver .keystroke').textContent).toBe('a ^a')
      expect(bottomDockElement.querySelectorAll('.key-binding-resolver .used')).toHaveLength(1)
      expect(bottomDockElement.querySelectorAll('.key-binding-resolver .unused')).toHaveLength(0)
      expect(bottomDockElement.querySelectorAll('.key-binding-resolver .unmatched')).toHaveLength(0)
    })
  })
})
