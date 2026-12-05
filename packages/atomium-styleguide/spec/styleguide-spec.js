const {it, fit, ffit, beforeEach, afterEach} = require('./async-spec-helpers') // eslint-disable-line no-unused-vars

describe('Style Guide', () => {
  beforeEach(async () => {
    await atomium.packages.activatePackage('atomium-styleguide')
  })

  describe('the Styleguide view', () => {
    let styleGuideView
    beforeEach(async () => {
      styleGuideView = await atomium.workspace.open('atomium://styleguide')
    })

    it('opens the style guide', () => {
      expect(styleGuideView.element.textContent).toContain('Styleguide')
    })
  })
})
