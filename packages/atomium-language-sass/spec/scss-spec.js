const dedent = require('dedent')

describe('Language sass', () => {
  beforeEach(async () => {
    atomium.config.set('core.useTreeSitterParsers', false)
    await atomium.packages.activatePackage('atomium-language-sass')
  })

  it('Should tokenize - as selector', async () => {
    const editor = await atomium.workspace.open("foo.scss")

    editor.setText(dedent`
      .foo {
        @extend .foo-bar-baz;
      }`)

    expect(editor.scopeDescriptorForBufferPosition([1,14]).toString()).toBe('.source.css.scss .meta.property-list.scss .meta.at-rule.extend.scss .entity.other.attribute-name.class.css')
  })
})
