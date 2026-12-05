{Disposable} = require 'atomium'

module.exports =
class CursorPositionView
  constructor: ->
    @viewUpdatePending = false

    @element = document.createElement('status-bar-cursor')
    @element.classList.add('cursor-position', 'inline-block')
    @goToLineLink = document.createElement('a')
    @goToLineLink.classList.add('inline-block')
    @element.appendChild(@goToLineLink)

    @formatString = atomium.config.get('atomium-status-bar.cursorPositionFormat') ? '%L:%C'

    @activeItemSubscription = atomium.workspace.onDidChangeActiveTextEditor (activeEditor) => @subscribeToActiveTextEditor()

    @subscribeToConfig()
    @subscribeToActiveTextEditor()

    @tooltip = atomium.tooltips.add(@element, title: => "Line #{@row}, Column #{@column}")

    @handleClick()

  destroy: ->
    @activeItemSubscription.dispose()
    @cursorSubscription?.dispose()
    @tooltip.dispose()
    @configSubscription?.dispose()
    @clickSubscription.dispose()
    @updateSubscription?.dispose()

  subscribeToActiveTextEditor: ->
    @cursorSubscription?.dispose()
    selectionsMarkerLayer = atomium.workspace.getActiveTextEditor()?.selectionsMarkerLayer
    @cursorSubscription = selectionsMarkerLayer?.onDidUpdate(@scheduleUpdate.bind(this))
    @scheduleUpdate()

  subscribeToConfig: ->
    @configSubscription?.dispose()
    @configSubscription = atomium.config.observe 'atomium-status-bar.cursorPositionFormat', (value) =>
      @formatString = value ? '%L:%C'
      @scheduleUpdate()

  handleClick: ->
    clickHandler = -> atomium.commands.dispatch(atomium.views.getView(atomium.workspace.getActiveTextEditor()), 'go-to-line:toggle')
    @element.addEventListener('click', clickHandler)
    @clickSubscription = new Disposable => @element.removeEventListener('click', clickHandler)

  scheduleUpdate: ->
    return if @viewUpdatePending

    @viewUpdatePending = true
    @updateSubscription = atomium.views.updateDocument =>
      @viewUpdatePending = false
      if position = atomium.workspace.getActiveTextEditor()?.getCursorBufferPosition()
        @row = position.row + 1
        @column = position.column + 1
        @goToLineLink.textContent = @formatString.replace('%L', @row).replace('%C', @column)
        @element.classList.remove('hide')
      else
        @goToLineLink.textContent = ''
        @element.classList.add('hide')
