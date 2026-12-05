const {it, fit, ffit, afterEach, beforeEach, emitterEventPromise} = require('./async-spec-helpers') // eslint-disable-line no-unused-vars

describe('BackgroundTips', () => {
  let workspaceElement

  const activatePackage = async () => {
    const {mainModule} = await atomium.packages.activatePackage('atomium-background-tips')
    return mainModule.backgroundTipsView
  }

  beforeEach(() => {
    workspaceElement = atomium.views.getView(atomium.workspace)
    jasmine.attachToDOM(workspaceElement)
    jasmine.useMockClock()
    spyOn(atomium.getCurrentWindow(), 'isFocused').andReturn(true)
  })

  describe('when the package is activated when there is only one pane', () => {
    beforeEach(() => {
      expect(atomium.workspace.getCenter().getPanes().length).toBe(1)
    })

    describe('when the pane is empty', () => {
      it('attaches the view after a delay', async () => {
        expect(atomium.workspace.getActivePane().getItems().length).toBe(0)

        const backgroundTipsView = await activatePackage()
        expect(backgroundTipsView.element.parentNode).toBeFalsy()
        advanceClock(backgroundTipsView.startDelay + 1)
        expect(backgroundTipsView.element.parentNode).toBeTruthy()
      })
    })

    describe('when the pane is not empty', () => {
      it('does not attach the view', async () => {
        await atomium.workspace.open()

        const backgroundTipsView = await activatePackage()
        advanceClock(backgroundTipsView.startDelay + 1)
        expect(backgroundTipsView.element.parentNode).toBeFalsy()
      })
    })

    describe('when a second pane is created', () => {
      it('detaches the view', async () => {
        const backgroundTipsView = await activatePackage()
        advanceClock(backgroundTipsView.startDelay + 1)
        expect(backgroundTipsView.element.parentNode).toBeTruthy()

        atomium.workspace.getActivePane().splitRight()
        expect(backgroundTipsView.element.parentNode).toBeFalsy()
      })
    })
  })

  describe('when the package is activated when there are multiple panes', () => {
    beforeEach(() => {
      atomium.workspace.getActivePane().splitRight()
      expect(atomium.workspace.getCenter().getPanes().length).toBe(2)
    })

    it('does not attach the view', async () => {
      const backgroundTipsView = await activatePackage()
      advanceClock(backgroundTipsView.startDelay + 1)
      expect(backgroundTipsView.element.parentNode).toBeFalsy()
    })

    describe('when all but the last pane is destroyed', () => {
      it('attaches the view', async () => {
        const backgroundTipsView = await activatePackage()
        atomium.workspace.getActivePane().destroy()
        advanceClock(backgroundTipsView.startDelay + 1)
        expect(backgroundTipsView.element.parentNode).toBeTruthy()

        atomium.workspace.getActivePane().splitRight()
        expect(backgroundTipsView.element.parentNode).toBeFalsy()

        atomium.workspace.getActivePane().destroy()
        expect(backgroundTipsView.element.parentNode).toBeTruthy()
      })
    })
  })

  describe('when the view is attached', () => {
    let backgroundTipsView

    beforeEach(async () => {
      expect(atomium.workspace.getCenter().getPanes().length).toBe(1)

      backgroundTipsView = await activatePackage()
      advanceClock(backgroundTipsView.startDelay)
      advanceClock(backgroundTipsView.fadeDuration)
    })

    it('has text in the message', () => {
      expect(backgroundTipsView.element.parentNode).toBeTruthy()
      expect(backgroundTipsView.message.textContent).toBeTruthy()
    })

    it('changes text in the message', async () => {
      const oldText = backgroundTipsView.message.textContent
      advanceClock(backgroundTipsView.displayDuration)
      advanceClock(backgroundTipsView.fadeDuration)
      expect(backgroundTipsView.message.textContent).not.toEqual(oldText)
    })
  })

  describe('when Atomium is not focused but all other requirements are satisfied', () => {
    beforeEach(() => {
      jasmine.unspy(atomium.getCurrentWindow(), 'isFocused')
      spyOn(atomium.getCurrentWindow(), 'isFocused').andReturn(false)
    })

    it('does not display the background tips', async () => {
      expect(atomium.workspace.getActivePane().getItems().length).toBe(0)

      const backgroundTipsView = await activatePackage()
      expect(backgroundTipsView.element.parentNode).toBeFalsy()
      advanceClock(backgroundTipsView.startDelay + 1)
      expect(backgroundTipsView.element.parentNode).toBeFalsy()
    })

    it('reactivates the background tips if the focus event is received', async () => {
      expect(atomium.workspace.getActivePane().getItems().length).toBe(0)

      const backgroundTipsView = await activatePackage()
      advanceClock(backgroundTipsView.startDelay + 1)
      expect(backgroundTipsView.element.parentNode).toBeFalsy()

      jasmine.unspy(atomium.getCurrentWindow(), 'isFocused')
      spyOn(atomium.getCurrentWindow(), 'isFocused').andReturn(true)

      const focusEvent = emitterEventPromise(atomium.getCurrentWindow(), 'focus')
      atomium.getCurrentWindow().emit('focus') // Manually emit to prevent actually blurring + refocusing the window

      await focusEvent

      advanceClock(backgroundTipsView.startDelay + 1)
      expect(backgroundTipsView.element.parentNode).toBeTruthy()
    })
  })
})
