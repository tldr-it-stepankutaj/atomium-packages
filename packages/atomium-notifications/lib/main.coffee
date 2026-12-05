{Notification, CompositeDisposable} = require 'atomium'
fs = require 'fs-plus'
StackTraceParser = null
NotificationElement = require './notification-element'
NotificationsLog = require './notifications-log'

Notifications =
  isInitialized: false
  subscriptions: null
  duplicateTimeDelay: 500
  lastNotification: null

  activate: (state) ->
    CommandLogger = require './command-logger'
    CommandLogger.start()
    @subscriptions = new CompositeDisposable

    @addNotificationView(notification) for notification in atomium.notifications.getNotifications()
    @subscriptions.add atomium.notifications.onDidAddNotification (notification) => @addNotificationView(notification)

    @subscriptions.add atomium.onWillThrowError ({message, url, line, originalError, preventDefault}) ->
      if originalError.name is 'BufferedProcessError'
        message = message.replace('Uncaught BufferedProcessError: ', '')
        atomium.notifications.addError(message, dismissable: true)

      else if originalError.code is 'ENOENT' and not /\/atomium/i.test(message) and match = /spawn (.+) ENOENT/.exec(message)
        message = """
          '#{match[1]}' could not be spawned.
          Is it installed and on your path?
          If so please open an issue on the package spawning the process.
        """
        atomium.notifications.addError(message, dismissable: true)

      else if not atomium.inDevMode() or atomium.config.get('atomium-notifications.showErrorsInDevMode')
        preventDefault()

        # Ignore errors with no paths in them since they are impossible to trace
        if originalError.stack and not isCoreOrPackageStackTrace(originalError.stack)
          return

        options =
          detail: "#{url}:#{line}"
          stack: originalError.stack
          dismissable: true
        atomium.notifications.addFatalError(message, options)

    @subscriptions.add atomium.commands.add 'atomium-workspace', 'core:cancel', ->
      notification.dismiss() for notification in atomium.notifications.getNotifications()

    @subscriptions.add atomium.config.observe 'atomium-notifications.defaultTimeout', (value) => @visibilityDuration = value

    if atomium.inDevMode()
      @subscriptions.add atomium.commands.add 'atomium-workspace', 'notifications:trigger-error', ->
        try
          abc + 2 # nope
        catch error
          options =
            detail: error.stack.split('\n')[1]
            stack: error.stack
            dismissable: true
          atomium.notifications.addFatalError("Uncaught #{error.stack.split('\n')[0]}", options)

    @addNotificationsLogSubscriptions() if @notificationsLog?
    @subscriptions.add atomium.workspace.addOpener (uri) => @createLog() if uri is NotificationsLog::getURI()
    @subscriptions.add atomium.commands.add 'atomium-workspace', 'notifications:toggle-log', -> atomium.workspace.toggle(NotificationsLog::getURI())
    @subscriptions.add atomium.commands.add 'atomium-workspace', 'notifications:clear-log', ->
      for notification in atomium.notifications.getNotifications()
        notification.options.dismissable = true
        notification.dismissed = false
        notification.dismiss()
      atomium.notifications.clear()

  deactivate: ->
    @subscriptions.dispose()
    @notificationsElement?.remove()
    @notificationsPanel?.destroy()
    @notificationsLog?.destroy()

    @subscriptions = null
    @notificationsElement = null
    @notificationsPanel = null

    @isInitialized = false

  initializeIfNotInitialized: ->
    return if @isInitialized

    @subscriptions.add atomium.views.addViewProvider Notification, (model) =>
      new NotificationElement(model, @visibilityDuration)

    @notificationsElement = document.createElement('atomium-notifications')
    atomium.views.getView(atomium.workspace).appendChild(@notificationsElement)

    @isInitialized = true

  createLog: (state) ->
    @notificationsLog = new NotificationsLog @duplicateTimeDelay, state?.typesHidden
    @addNotificationsLogSubscriptions() if @subscriptions?
    @notificationsLog

  addNotificationsLogSubscriptions: ->
    @subscriptions.add @notificationsLog.onDidDestroy => @notificationsLog = null
    @subscriptions.add @notificationsLog.onItemClick (notification) =>
      view = atomium.views.getView(notification)
      view.makeDismissable()

      return unless view.element.classList.contains('remove')
      view.element.classList.remove('remove')
      @notificationsElement.appendChild(view.element)
      notification.dismissed = false
      notification.setDisplayed(true)

  addNotificationView: (notification) ->
    return unless notification?
    @initializeIfNotInitialized()
    return if notification.wasDisplayed()

    if @lastNotification?
      # do not show duplicates unless some amount of time has passed
      timeSpan = notification.getTimestamp() - @lastNotification.getTimestamp()
      unless timeSpan < @duplicateTimeDelay and notification.isEqual(@lastNotification)
        @notificationsElement.appendChild(atomium.views.getView(notification).element)
        @notificationsLog?.addNotification(notification)
    else
      @notificationsElement.appendChild(atomium.views.getView(notification).element)
      @notificationsLog?.addNotification(notification)

    notification.setDisplayed(true)
    @lastNotification = notification

isCoreOrPackageStackTrace = (stack) ->
  StackTraceParser ?= require 'stacktrace-parser'
  for {file} in StackTraceParser.parse(stack)
    if file is '<embedded>' or fs.isAbsolute(file)
      return true
  false

module.exports = Notifications
