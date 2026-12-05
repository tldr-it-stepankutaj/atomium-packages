// @ts-nocheck
/** @jsx etch.dom */

import etch from 'etch';

export default class ConsentView {
  constructor() {
    etch.initialize(this);
  }

  render() {
    return (
      <div className="welcome">
        <div className="welcome-container">
          <div className="header">
            <a title="atomium.app" href="https://atomium.app/">
              <svg
                class="welcome-logo"
                width="320px"
                height="68px"
                viewBox="0 0 320 68"
                version="1.1"
              >
                <svg x="0" y="0" width="68" height="68" viewBox="0 0 100 100">
                  <g
                    stroke="currentColor"
                    stroke-width="7"
                    stroke-linecap="round"
                    fill="currentColor"
                  >
                    <path d="M18 89 L50 11 L82 89 M29.9 60 L70.1 60" fill="none" />
                    <circle cx="50" cy="11" r="9" stroke="none" />
                    <circle cx="18" cy="89" r="8" stroke="none" />
                    <circle cx="82" cy="89" r="8" stroke="none" />
                    <circle cx="29.9" cy="60" r="5.5" stroke="none" />
                    <circle cx="70.1" cy="60" r="5.5" stroke="none" />
                  </g>
                </svg>
                <text
                  x="84"
                  y="50"
                  fill="currentColor"
                  font-family="-apple-system, 'Segoe UI', 'Helvetica Neue', Arial, sans-serif"
                  font-size="46"
                  font-weight="600"
                  letter-spacing="1"
                >
                  atomium
                </text>
              </svg>
            </a>
          </div>
          <div className="welcome-consent">
            <p>
              Help improve Atomium by sending your anonymous{' '}
              <strong>usage data</strong> to the Atomium team. The resulting data
              plays a key role in deciding what we focus on next.
            </p>

            <div className="welcome-consent-choices">
              <div>
                <button
                  className="btn btn-primary"
                  onclick={this.consent.bind(this)}
                >
                  Yes, send my usage data
                </button>
                <p className="welcome-note">
                  Including exception and crash reports. See the{' '}
                  <a onclick={this.openMetricsPackage.bind(this)}>
                    atom/metrics package
                  </a>{' '}
                  for more details.
                </p>
              </div>

              <div>
                <button
                  className="btn btn-primary"
                  onclick={this.decline.bind(this)}
                >
                  No, do not send my usage data
                </button>
                <p className="welcome-note">
                  Note: We only register anonymously that you opted-out.
                </p>
              </div>
            </div>
          </div>

          <div className="welcome-footer">
            <p className="welcome-love">
              <span className="icon icon-code" />
              <span className="inline"> with </span>
              <span className="icon icon-heart" />
              <span className="inline"> by </span>
              <a
                className="icon icon-logo-github"
                title="GitHub"
                href="https://github.com"
              />
            </p>
          </div>
        </div>
      </div>
    );
  }

  update() {
    return etch.update(this);
  }

  consent() {
    atomium.config.set('core.telemetryConsent', 'limited');
    atomium.workspace.closeActivePaneItemOrEmptyPaneOrWindow();
  }

  decline() {
    atomium.config.set('core.telemetryConsent', 'no');
    atomium.workspace.closeActivePaneItemOrEmptyPaneOrWindow();
  }

  openMetricsPackage() {
    atomium.workspace.open('atomium://config/packages/metrics');
  }

  getTitle() {
    return 'Telemetry Consent';
  }

  async destroy() {
    await etch.destroy(this);
  }
}
