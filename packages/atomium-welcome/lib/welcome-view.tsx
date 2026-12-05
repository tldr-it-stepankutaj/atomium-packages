// @ts-nocheck
/** @babel */
/** @jsx etch.dom **/

import etch from 'etch';

export default class WelcomeView {
  constructor(props) {
    this.props = props;
    etch.initialize(this);

    this.element.addEventListener('click', event => {
      const link = event.target.closest('a');
      if (link && link.dataset.event) {
        this.props.reporterProxy.sendEvent(
          `clicked-welcome-${link.dataset.event}-link`
        );
      }
    });
  }

  didChangeShowOnStartup() {
    atomium.config.set('atomium-welcome.showOnStartup', this.checked);
  }

  update() {}

  serialize() {
    return {
      deserializer: 'WelcomeView',
      uri: this.props.uri
    };
  }

  render() {
    return (
      <div className="welcome">
        <div className="welcome-container">
          <header className="welcome-header">
            <a href="https://atomium.app/">
              <svg
                className="welcome-logo"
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
              <h1 className="welcome-title">
                A hackable text editor for the 21<sup>st</sup> Century
              </h1>
            </a>
          </header>

          <section className="welcome-panel">
            <p>For help, please visit</p>
            <ul>
              <li>
                The{' '}
                <a
                  href="https://www.atomium.app/docs"
                  dataset={{ event: 'atomium-docs' }}
                >
                  Atomium docs
                </a>{' '}
                for Guides and the API reference.
              </li>
              <li>
                The Atomium forum at{' '}
                <a
                  href="https://github.com/tldr-it-stepankutaj/atomium/discussions"
                  dataset={{ event: 'discussions' }}
                >
                  Github Discussions
                </a>
              </li>
              <li>
                The{' '}
                <a
                  href="https://github.com/atom"
                  dataset={{ event: 'atomium-org' }}
                >
                  Atomium org
                </a>
                . This is where all GitHub-created Atomium packages can be found.
              </li>
            </ul>
          </section>

          <section className="welcome-panel">
            <label>
              <input
                className="input-checkbox"
                type="checkbox"
                checked={atomium.config.get('atomium-welcome.showOnStartup')}
                onchange={this.didChangeShowOnStartup}
              />
              Show Welcome Guide when opening Atomium
            </label>
          </section>

          <footer className="welcome-footer">
            <a href="https://atomium.app/" dataset={{ event: 'footer-atomium-io' }}>
              atomium.app
            </a>{' '}
            <span className="text-subtle">×</span>{' '}
            <a
              className="icon icon-octoface"
              href="https://github.com/"
              dataset={{ event: 'footer-octocat' }}
            />
          </footer>
        </div>
      </div>
    );
  }

  getURI() {
    return this.props.uri;
  }

  getTitle() {
    return 'Welcome';
  }

  isEqual(other) {
    return other instanceof WelcomeView;
  }
}
