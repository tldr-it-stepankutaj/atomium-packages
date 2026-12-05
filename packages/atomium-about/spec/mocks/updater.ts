// @ts-nocheck
module.exports = {
  updateError() {
    atomium.autoUpdater.emitter.emit('update-error');
  },

  checkForUpdate() {
    atomium.autoUpdater.emitter.emit('did-begin-checking-for-update');
  },

  updateNotAvailable() {
    atomium.autoUpdater.emitter.emit('update-not-available');
  },

  downloadUpdate() {
    atomium.autoUpdater.emitter.emit('did-begin-downloading-update');
  },

  finishDownloadingUpdate(releaseVersion) {
    atomium.autoUpdater.emitter.emit('did-complete-downloading-update', {
      releaseVersion
    });
  }
};
