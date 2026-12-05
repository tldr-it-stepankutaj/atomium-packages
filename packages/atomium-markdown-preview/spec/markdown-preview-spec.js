const path = require('path')
const fs = require('fs-plus')
const temp = require('temp').track()
const MarkdownPreviewView = require('../lib/markdown-preview-view')
const { TextEditor } = require('atomium')
const TextMateLanguageMode = new TextEditor().getBuffer().getLanguageMode()
  .constructor

describe('Markdown Preview', function () {
  let preview = null

  beforeEach(function () {
    const fixturesPath = path.join(__dirname, 'fixtures')
    const tempPath = temp.mkdirSync('atomium')
    fs.copySync(fixturesPath, tempPath)
    atomium.project.setPaths([tempPath])

    jasmine.unspy(TextMateLanguageMode.prototype, 'tokenizeInBackground')

    jasmine.useRealClock()
    jasmine.attachToDOM(atomium.views.getView(atomium.workspace))

    waitsForPromise(() => atomium.packages.activatePackage('atomium-markdown-preview'))

    waitsForPromise(() => atomium.packages.activatePackage('atomium-language-gfm'))

    runs(() =>
      spyOn(atomium.packages, 'hasActivatedInitialPackages').andReturn(true)
    )
  })

  const expectPreviewInSplitPane = function () {
    waitsFor(() => atomium.workspace.getCenter().getPanes().length === 2)

    waitsFor(
      'markdown preview to be created',
      () =>
        (preview = atomium.workspace
          .getCenter()
          .getPanes()[1]
          .getActiveItem())
    )

    runs(() => {
      expect(preview).toBeInstanceOf(MarkdownPreviewView)
      expect(preview.getPath()).toBe(
        atomium.workspace.getActivePaneItem().getPath()
      )
    })
  }

  describe('when a preview has not been created for the file', function () {
    it('displays a markdown preview in a split pane', function () {
      waitsForPromise(() => atomium.workspace.open('subdir/file.markdown'))
      runs(() =>
        atomium.commands.dispatch(
          atomium.workspace.getActiveTextEditor().getElement(),
          'markdown-preview:toggle'
        )
      )
      expectPreviewInSplitPane()

      runs(() => {
        const [editorPane] = atomium.workspace.getCenter().getPanes()
        expect(editorPane.getItems()).toHaveLength(1)
        expect(editorPane.isActive()).toBe(true)
      })
    })

    describe("when the editor's path does not exist", function () {
      it('splits the current pane to the right with a markdown preview for the file', function () {
        waitsForPromise(() => atomium.workspace.open('new.markdown'))
        runs(() =>
          atomium.commands.dispatch(
            atomium.workspace.getActiveTextEditor().getElement(),
            'markdown-preview:toggle'
          )
        )
        expectPreviewInSplitPane()
      })
    })

    describe('when the editor does not have a path', function () {
      it('splits the current pane to the right with a markdown preview for the file', function () {
        waitsForPromise(() => atomium.workspace.open(''))
        runs(() =>
          atomium.commands.dispatch(
            atomium.workspace.getActiveTextEditor().getElement(),
            'markdown-preview:toggle'
          )
        )
        expectPreviewInSplitPane()
      })
    })

    describe('when the path contains a space', function () {
      it('renders the preview', function () {
        waitsForPromise(() => atomium.workspace.open('subdir/file with space.md'))
        runs(() =>
          atomium.commands.dispatch(
            atomium.workspace.getActiveTextEditor().getElement(),
            'markdown-preview:toggle'
          )
        )
        expectPreviewInSplitPane()
      })
    })

    describe('when the path contains accented characters', function () {
      it('renders the preview', function () {
        waitsForPromise(() => atomium.workspace.open('subdir/áccéntéd.md'))
        runs(() =>
          atomium.commands.dispatch(
            atomium.workspace.getActiveTextEditor().getElement(),
            'markdown-preview:toggle'
          )
        )
        expectPreviewInSplitPane()
      })
    })
  })

  describe('when a preview has been created for the file', function () {
    beforeEach(function () {
      waitsForPromise(() => atomium.workspace.open('subdir/file.markdown'))
      runs(() =>
        atomium.commands.dispatch(
          atomium.workspace.getActiveTextEditor().getElement(),
          'markdown-preview:toggle'
        )
      )
      expectPreviewInSplitPane()
    })

    it('closes the existing preview when toggle is triggered a second time on the editor', function () {
      atomium.commands.dispatch(
        atomium.workspace.getActiveTextEditor().getElement(),
        'markdown-preview:toggle'
      )

      const [editorPane, previewPane] = atomium.workspace.getCenter().getPanes()
      expect(editorPane.isActive()).toBe(true)
      expect(previewPane.getActiveItem()).toBeUndefined()
    })

    it('closes the existing preview when toggle is triggered on it and it has focus', function () {
      const [editorPane, previewPane] = atomium.workspace.getCenter().getPanes()
      previewPane.activate()

      atomium.commands.dispatch(
        editorPane.getActiveItem().getElement(),
        'markdown-preview:toggle'
      )
      expect(previewPane.getActiveItem()).toBeUndefined()
    })

    describe('when the editor is modified', function () {
      it('re-renders the preview', function () {
        spyOn(preview, 'showLoading')

        const markdownEditor = atomium.workspace.getActiveTextEditor()
        markdownEditor.setText('Hey!')

        waitsFor(() => preview.element.textContent.includes('Hey!'))

        runs(() => expect(preview.showLoading).not.toHaveBeenCalled())
      })

      it('invokes ::onDidChangeMarkdown listeners', function () {
        let listener
        const markdownEditor = atomium.workspace.getActiveTextEditor()
        preview.onDidChangeMarkdown(
          (listener = jasmine.createSpy('didChangeMarkdownListener'))
        )

        runs(() => markdownEditor.setText('Hey!'))

        waitsFor(
          '::onDidChangeMarkdown handler to be called',
          () => listener.callCount > 0
        )
      })

      describe('when the preview is in the active pane but is not the active item', function () {
        it('re-renders the preview but does not make it active', function () {
          const markdownEditor = atomium.workspace.getActiveTextEditor()
          const previewPane = atomium.workspace.getCenter().getPanes()[1]
          previewPane.activate()

          waitsForPromise(() => atomium.workspace.open())

          runs(() => markdownEditor.setText('Hey!'))

          waitsFor(() => preview.element.textContent.includes('Hey!'))

          runs(() => {
            expect(previewPane.isActive()).toBe(true)
            expect(previewPane.getActiveItem()).not.toBe(preview)
          })
        })
      })

      describe('when the preview is not the active item and not in the active pane', function () {
        it('re-renders the preview and makes it active', function () {
          const markdownEditor = atomium.workspace.getActiveTextEditor()
          const [
            editorPane,
            previewPane
          ] = atomium.workspace.getCenter().getPanes()
          previewPane.splitRight({ copyActiveItem: true })
          previewPane.activate()

          waitsForPromise(() => atomium.workspace.open())

          runs(() => {
            editorPane.activate()
            markdownEditor.setText('Hey!')
          })

          waitsFor(() => preview.element.textContent.includes('Hey!'))

          runs(() => {
            expect(editorPane.isActive()).toBe(true)
            expect(previewPane.getActiveItem()).toBe(preview)
          })
        })
      })

      describe('when the liveUpdate config is set to false', function () {
        it('only re-renders the markdown when the editor is saved, not when the contents are modified', function () {
          atomium.config.set('atomium-markdown-preview.liveUpdate', false)

          const didStopChangingHandler = jasmine.createSpy(
            'didStopChangingHandler'
          )
          atomium.workspace
            .getActiveTextEditor()
            .getBuffer()
            .onDidStopChanging(didStopChangingHandler)
          atomium.workspace.getActiveTextEditor().setText('ch ch changes')

          waitsFor(() => didStopChangingHandler.callCount > 0)

          runs(() => {
            expect(preview.element.textContent).not.toMatch('ch ch changes')
            atomium.workspace.getActiveTextEditor().save()
          })

          waitsFor(() => preview.element.textContent.includes('ch ch changes'))
        })
      })
    })

    describe('when the original preview is split', function () {
      it('renders another preview in the new split pane', function () {
        atomium.workspace
          .getCenter()
          .getPanes()[1]
          .splitRight({ copyActiveItem: true })

        expect(atomium.workspace.getCenter().getPanes()).toHaveLength(3)

        waitsFor(
          'split markdown preview to be created',
          () =>
            (preview = atomium.workspace
              .getCenter()
              .getPanes()[2]
              .getActiveItem())
        )

        runs(() => {
          expect(preview).toBeInstanceOf(MarkdownPreviewView)
          expect(preview.getPath()).toBe(
            atomium.workspace.getActivePaneItem().getPath()
          )
        })
      })
    })

    describe('when the editor is destroyed', function () {
      beforeEach(() =>
        atomium.workspace
          .getCenter()
          .getPanes()[0]
          .destroyActiveItem()
      )

      it('falls back to using the file path', function () {
        atomium.workspace
          .getCenter()
          .getPanes()[1]
          .activate()
        expect(preview.file.getPath()).toBe(
          atomium.workspace.getActivePaneItem().getPath()
        )
      })

      it('continues to update the preview if the file is changed on #win32 and #darwin', function () {
        let listener
        const titleChangedCallback = jasmine.createSpy('titleChangedCallback')

        runs(() => {
          expect(preview.getTitle()).toBe('file.markdown Preview')
          preview.onDidChangeTitle(titleChangedCallback)
          fs.renameSync(
            preview.getPath(),
            path.join(path.dirname(preview.getPath()), 'file2.md')
          )
        })

        waitsFor(
          'title to update',
          () => preview.getTitle() === 'file2.md Preview'
        )

        runs(() => expect(titleChangedCallback).toHaveBeenCalled())

        spyOn(preview, 'showLoading')

        runs(() => fs.writeFileSync(preview.getPath(), 'Hey!'))

        waitsFor('contents to update', () =>
          preview.element.textContent.includes('Hey!')
        )

        runs(() => expect(preview.showLoading).not.toHaveBeenCalled())

        preview.onDidChangeMarkdown(
          (listener = jasmine.createSpy('didChangeMarkdownListener'))
        )

        runs(() => fs.writeFileSync(preview.getPath(), 'Hey!'))

        waitsFor(
          '::onDidChangeMarkdown handler to be called',
          () => listener.callCount > 0
        )
      })

      it('allows a new split pane of the preview to be created', function () {
        atomium.workspace
          .getCenter()
          .getPanes()[1]
          .splitRight({ copyActiveItem: true })

        expect(atomium.workspace.getCenter().getPanes()).toHaveLength(3)

        waitsFor(
          'split markdown preview to be created',
          () =>
            (preview = atomium.workspace
              .getCenter()
              .getPanes()[2]
              .getActiveItem())
        )

        runs(() => {
          expect(preview).toBeInstanceOf(MarkdownPreviewView)
          expect(preview.getPath()).toBe(
            atomium.workspace.getActivePaneItem().getPath()
          )
        })
      })
    })
  })

  describe('when the markdown preview view is requested by file URI', function () {
    it('opens a preview editor and watches the file for changes', function () {
      waitsForPromise('atomium.workspace.open promise to be resolved', () =>
        atomium.workspace.open(
          `markdown-preview://${atomium.project
            .getDirectories()[0]
            .resolve('subdir/file.markdown')}`
        )
      )

      runs(() => {
        preview = atomium.workspace.getActivePaneItem()
        expect(preview).toBeInstanceOf(MarkdownPreviewView)

        spyOn(preview, 'renderMarkdownText')
        preview.file.emitter.emit('did-change')
      })

      waitsFor(
        'markdown to be re-rendered after file changed',
        () => preview.renderMarkdownText.callCount > 0
      )
    })
  })

  describe("when the editor's grammar it not enabled for preview", function () {
    it('does not open the markdown preview', function () {
      atomium.config.set('markdown-preview.grammars', [])

      waitsForPromise(() => atomium.workspace.open('subdir/file.markdown'))

      runs(() => {
        spyOn(atomium.workspace, 'open').andCallThrough()
        atomium.commands.dispatch(
          atomium.workspace.getActiveTextEditor().getElement(),
          'markdown-preview:toggle'
        )
        expect(atomium.workspace.open).not.toHaveBeenCalled()
      })
    })
  })

  describe("when the editor's path changes on #win32 and #darwin", function () {
    it("updates the preview's title", function () {
      const titleChangedCallback = jasmine.createSpy('titleChangedCallback')

      waitsForPromise(() => atomium.workspace.open('subdir/file.markdown'))
      runs(() =>
        atomium.commands.dispatch(
          atomium.workspace.getActiveTextEditor().getElement(),
          'markdown-preview:toggle'
        )
      )

      expectPreviewInSplitPane()

      runs(() => {
        expect(preview.getTitle()).toBe('file.markdown Preview')
        preview.onDidChangeTitle(titleChangedCallback)
        fs.renameSync(
          atomium.workspace.getActiveTextEditor().getPath(),
          path.join(
            path.dirname(atomium.workspace.getActiveTextEditor().getPath()),
            'file2.md'
          )
        )
      })

      waitsFor(() => preview.getTitle() === 'file2.md Preview')

      runs(() => expect(titleChangedCallback).toHaveBeenCalled())
    })
  })

  describe('when the URI opened does not have a markdown-preview protocol', function () {
    it('does not throw an error trying to decode the URI (regression)', function () {
      waitsForPromise(() => atomium.workspace.open('%'))

      runs(() => expect(atomium.workspace.getActiveTextEditor()).toBeTruthy())
    })
  })

  describe('markdown-preview:toggle', function () {
    beforeEach(() =>
      waitsForPromise(() => atomium.workspace.open('code-block.md'))
    )

    it('does not exist for text editors that are not set to a grammar defined in `markdown-preview.grammars`', function () {
      atomium.config.set('markdown-preview.grammars', ['source.weird-md'])
      const editorElement = atomium.workspace.getActiveTextEditor().getElement()
      const commands = atomium.commands
        .findCommands({ target: editorElement })
        .map(command => command.name)
      expect(commands).not.toContain('markdown-preview:toggle')
    })

    it('exists for text editors that are set to a grammar defined in `markdown-preview.grammars`', function () {
      atomium.config.set('markdown-preview.grammars', ['source.gfm'])
      const editorElement = atomium.workspace.getActiveTextEditor().getElement()
      const commands = atomium.commands
        .findCommands({ target: editorElement })
        .map(command => command.name)
      expect(commands).toContain('markdown-preview:toggle')
    })

    it('updates whenever the list of grammars changes', function () {
      // Last two tests combined
      atomium.config.set('markdown-preview.grammars', ['source.gfm', 'text.plain'])
      const editorElement = atomium.workspace.getActiveTextEditor().getElement()
      let commands = atomium.commands
        .findCommands({ target: editorElement })
        .map(command => command.name)
      expect(commands).toContain('markdown-preview:toggle')

      atomium.config.set('markdown-preview.grammars', [
        'source.weird-md',
        'text.plain'
      ])
      commands = atomium.commands
        .findCommands({ target: editorElement })
        .map(command => command.name)
      expect(commands).not.toContain('markdown-preview:toggle')
    })
  })

  describe('when markdown-preview:copy-html is triggered', function () {
    it('copies the HTML to the clipboard', function () {
      waitsForPromise(() => atomium.workspace.open('subdir/simple.md'))

      waitsForPromise(() =>
        atomium.commands.dispatch(
          atomium.workspace.getActiveTextEditor().getElement(),
          'markdown-preview:copy-html'
        )
      )

      runs(() => {
        expect(atomium.clipboard.read()).toBe(`\
<p><em>italic</em></p>
<p><strong>bold</strong></p>
<p>encoding \u2192 issue</p>\
`)

        atomium.workspace
          .getActiveTextEditor()
          .setSelectedBufferRange([[0, 0], [1, 0]])
      })

      waitsForPromise(() =>
        atomium.commands.dispatch(
          atomium.workspace.getActiveTextEditor().getElement(),
          'markdown-preview:copy-html'
        )
      )

      runs(() =>
        expect(atomium.clipboard.read()).toBe(`\
<p><em>italic</em></p>\
`)
      )
    })

    describe('code block tokenization', function () {
      beforeEach(function () {
        waitsForPromise(() => atomium.packages.activatePackage('atomium-language-ruby'))

        waitsForPromise(() => atomium.packages.activatePackage('atomium-markdown-preview'))

        waitsForPromise(() => atomium.workspace.open('subdir/file.markdown'))

        waitsForPromise(() =>
          atomium.commands.dispatch(
            atomium.workspace.getActiveTextEditor().getElement(),
            'markdown-preview:copy-html'
          )
        )

        runs(() => {
          preview = document.createElement('div')
          preview.innerHTML = atomium.clipboard.read()
        })
      })

      describe("when the code block's fence name has a matching grammar", function () {
        it('tokenizes the code block with the grammar', function () {
          expect(
            preview.querySelector('pre span.entity.name.function.ruby')
          ).toBeDefined()
        })
      })

      describe("when the code block's fence name doesn't have a matching grammar", function () {
        it('does not tokenize the code block', function () {
          expect(
            preview.querySelectorAll(
              'pre.lang-kombucha .line .syntax--null-grammar'
            ).length
          ).toBe(2)
        })
      })

      describe('when the code block contains empty lines', function () {
        it("doesn't remove the empty lines", function () {
          expect(preview.querySelector('pre.lang-python').children.length).toBe(
            6
          )
          expect(
            preview
              .querySelector('pre.lang-python div:nth-child(2)')
              .textContent.trim()
          ).toBe('')
          expect(
            preview
              .querySelector('pre.lang-python div:nth-child(4)')
              .textContent.trim()
          ).toBe('')
          expect(
            preview
              .querySelector('pre.lang-python div:nth-child(5)')
              .textContent.trim()
          ).toBe('')
        })
      })

      describe('when the code block is nested in a list', function () {
        it('detects and styles the block', function () {
          expect(preview.querySelector('pre.lang-javascript')).toHaveClass(
            'editor-colors'
          )
        })
      })
    })
  })

  describe('sanitization', function () {
    it('removes script tags and attributes that commonly contain inline scripts', function () {
      waitsForPromise(() => atomium.workspace.open('subdir/evil.md'))
      runs(() =>
        atomium.commands.dispatch(
          atomium.workspace.getActiveTextEditor().getElement(),
          'markdown-preview:toggle'
        )
      )
      expectPreviewInSplitPane()

      runs(() =>
        expect(preview.element.innerHTML).toBe(`\
<p>hello</p>


<img>
world\
`)
      )
    })

    it('remove any <!doctype> tag on markdown files', function () {
      waitsForPromise(() => atomium.workspace.open('subdir/doctype-tag.md'))
      runs(() =>
        atomium.commands.dispatch(
          atomium.workspace.getActiveTextEditor().getElement(),
          'markdown-preview:toggle'
        )
      )
      expectPreviewInSplitPane()

      runs(() =>
        expect(preview.element.innerHTML).toBe(`\
<p>content
</p>\
`)
      )
    })
  })

  describe('when the markdown contains an <html> tag', function () {
    it('does not throw an exception', function () {
      waitsForPromise(() => atomium.workspace.open('subdir/html-tag.md'))
      runs(() =>
        atomium.commands.dispatch(
          atomium.workspace.getActiveTextEditor().getElement(),
          'markdown-preview:toggle'
        )
      )
      expectPreviewInSplitPane()

      runs(() => expect(preview.element.innerHTML).toBe('content'))
    })
  })

  describe('when the markdown contains a <pre> tag', function () {
    it('does not throw an exception', function () {
      waitsForPromise(() => atomium.workspace.open('subdir/pre-tag.md'))
      runs(() =>
        atomium.commands.dispatch(
          atomium.workspace.getActiveTextEditor().getElement(),
          'markdown-preview:toggle'
        )
      )
      expectPreviewInSplitPane()

      runs(() =>
        expect(preview.element.querySelector('atomium-text-editor')).toBeDefined()
      )
    })
  })

  describe('when there is an image with a relative path and no directory', function () {
    it('does not alter the image src', function () {
      for (let projectPath of atomium.project.getPaths()) {
        atomium.project.removePath(projectPath)
      }

      const filePath = path.join(temp.mkdirSync('atomium'), 'bar.md')
      fs.writeFileSync(filePath, '![rel path](/foo.png)')

      waitsForPromise(() => atomium.workspace.open(filePath))

      runs(() =>
        atomium.commands.dispatch(
          atomium.workspace.getActiveTextEditor().getElement(),
          'markdown-preview:toggle'
        )
      )
      expectPreviewInSplitPane()

      runs(() =>
        expect(preview.element.innerHTML).toBe(`\
<p><img alt="rel path" src="/foo.png"></p>\
`)
      )
    })
  })

  describe('GitHub style markdown preview', function () {
    beforeEach(() => atomium.config.set('atomium-markdown-preview.useGitHubStyle', false))

    it('renders markdown using the default style when GitHub styling is disabled', function () {
      waitsForPromise(() => atomium.workspace.open('subdir/simple.md'))
      runs(() =>
        atomium.commands.dispatch(
          atomium.workspace.getActiveTextEditor().getElement(),
          'markdown-preview:toggle'
        )
      )
      expectPreviewInSplitPane()

      runs(() =>
        expect(preview.element.getAttribute('data-use-github-style')).toBeNull()
      )
    })

    it('renders markdown using the GitHub styling when enabled', function () {
      atomium.config.set('atomium-markdown-preview.useGitHubStyle', true)

      waitsForPromise(() => atomium.workspace.open('subdir/simple.md'))
      runs(() =>
        atomium.commands.dispatch(
          atomium.workspace.getActiveTextEditor().getElement(),
          'markdown-preview:toggle'
        )
      )
      expectPreviewInSplitPane()

      runs(() =>
        expect(preview.element.getAttribute('data-use-github-style')).toBe('')
      )
    })

    it('updates the rendering style immediately when the configuration is changed', function () {
      waitsForPromise(() => atomium.workspace.open('subdir/simple.md'))
      runs(() =>
        atomium.commands.dispatch(
          atomium.workspace.getActiveTextEditor().getElement(),
          'markdown-preview:toggle'
        )
      )
      expectPreviewInSplitPane()

      runs(() => {
        expect(preview.element.getAttribute('data-use-github-style')).toBeNull()

        atomium.config.set('atomium-markdown-preview.useGitHubStyle', true)
        expect(
          preview.element.getAttribute('data-use-github-style')
        ).not.toBeNull()

        atomium.config.set('atomium-markdown-preview.useGitHubStyle', false)
        expect(preview.element.getAttribute('data-use-github-style')).toBeNull()
      })
    })
  })

  describe('when markdown-preview:save-as-html is triggered', function () {
    beforeEach(function () {
      waitsForPromise(() => atomium.workspace.open('subdir/simple.markdown'))
      runs(() =>
        atomium.commands.dispatch(
          atomium.workspace.getActiveTextEditor().getElement(),
          'markdown-preview:toggle'
        )
      )
      expectPreviewInSplitPane()
    })

    it('saves the HTML when it is triggered and the editor has focus', function () {
      const [editorPane] = atomium.workspace.getCenter().getPanes()
      editorPane.activate()

      const outputPath = temp.path({ suffix: '.html' })
      expect(fs.existsSync(outputPath)).toBe(false)

      runs(() => {
        spyOn(preview, 'getSaveDialogOptions').andReturn({
          defaultPath: outputPath
        })
        spyOn(atomium.applicationDelegate, 'showSaveDialog').andCallFake(function (
          options,
          callback
        ) {
          if (typeof callback === 'function') {
            callback(options.defaultPath)
          }
          // TODO: When https://github.com/atom/atom/pull/16245 lands remove the return
          // and the existence check on the callback
          return options.defaultPath
        })
        return atomium.commands.dispatch(
          atomium.workspace.getActiveTextEditor().getElement(),
          'markdown-preview:save-as-html'
        )
      })

      waitsFor(() => fs.existsSync(outputPath))

      runs(() => expect(fs.existsSync(outputPath)).toBe(true))
    })

    it('saves the HTML when it is triggered and the preview pane has focus', function () {
      const [editorPane, previewPane] = atomium.workspace.getCenter().getPanes()
      previewPane.activate()

      const outputPath = temp.path({ suffix: '.html' })
      expect(fs.existsSync(outputPath)).toBe(false)

      runs(() => {
        spyOn(preview, 'getSaveDialogOptions').andReturn({
          defaultPath: outputPath
        })
        spyOn(atomium.applicationDelegate, 'showSaveDialog').andCallFake(function (
          options,
          callback
        ) {
          if (typeof callback === 'function') {
            callback(options.defaultPath)
          }
          // TODO: When https://github.com/atom/atom/pull/16245 lands remove the return
          // and the existence check on the callback
          return options.defaultPath
        })
        return atomium.commands.dispatch(
          editorPane.getActiveItem().getElement(),
          'markdown-preview:save-as-html'
        )
      })

      waitsFor(() => fs.existsSync(outputPath))

      runs(() => expect(fs.existsSync(outputPath)).toBe(true))
    })
  })
})
