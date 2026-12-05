// @ts-nocheck
/** @babel */

import { CompositeDisposable } from 'atomium';
import ReporterProxy from './reporter-proxy';

let WelcomeView, GuideView, AnnouncementView;

const ANNOUNCEMENT_URI = 'atomium://welcome/announcement';
const WELCOME_URI = 'atomium://welcome/welcome';
const GUIDE_URI = 'atomium://welcome/guide';

export default class WelcomePackage {
  constructor() {
    this.reporterProxy = new ReporterProxy();
  }

  async activate() {
    this.subscriptions = new CompositeDisposable();

    this.subscriptions.add(
      atomium.workspace.addOpener(filePath => {
        if (filePath === ANNOUNCEMENT_URI) {
          return this.createAnnouncementView({ uri: ANNOUNCEMENT_URI });
        }
      })
    );

    this.subscriptions.add(
      atomium.workspace.addOpener(filePath => {
        if (filePath === WELCOME_URI) {
          return this.createWelcomeView({ uri: WELCOME_URI });
        }
      })
    );

    this.subscriptions.add(
      atomium.workspace.addOpener(filePath => {
        if (filePath === GUIDE_URI) {
          return this.createGuideView({ uri: GUIDE_URI });
        }
      })
    );

    this.subscriptions.add(
      atomium.commands.add('atomium-workspace', 'welcome:show', () =>
        this.showWelcome()
      )
    );

    if (atomium.config.get('atomium-welcome.showOnStartup')) {
      await this.showWelcome();
      this.reporterProxy.sendEvent('show-on-initial-load');
    }

    if (atomium.config.get('atomium-welcome.showAnnouncementOnStartup')) {
      await this.showAnnouncement();
      this.reporterProxy.sendEvent('show-announcement-on-initial-load');
    }
  }

  showWelcome() {
    return Promise.all([
      atomium.workspace.open(WELCOME_URI, { split: 'left' }),
      atomium.workspace.open(GUIDE_URI, { split: 'right' })
    ]);
  }

  showAnnouncement() {
    return atomium.workspace.open(ANNOUNCEMENT_URI, { split: 'left' });
  }

  deactivate() {
    this.subscriptions.dispose();
  }

  createAnnouncementView(state) {
    if (AnnouncementView == null) AnnouncementView = require('./announcement-view');
    return new AnnouncementView({ reporterProxy: this.reporterProxy, ...state });
  }

  createWelcomeView(state) {
    if (WelcomeView == null) WelcomeView = require('./welcome-view');
    return new WelcomeView({ reporterProxy: this.reporterProxy, ...state });
  }

  createGuideView(state) {
    if (GuideView == null) GuideView = require('./guide-view');
    return new GuideView({ reporterProxy: this.reporterProxy, ...state });
  }
}
