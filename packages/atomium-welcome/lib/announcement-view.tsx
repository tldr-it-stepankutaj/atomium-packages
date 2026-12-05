// @ts-nocheck
/** @jsx etch.dom **/

import etch from 'etch';

const REPO_URL = 'https://github.com/tldr-it-stepankutaj/atomium';
const ATOM_SUNSET_URL = 'https://github.blog/2022-06-08-sunsetting-atom/';

export default class AnnouncementView {
  constructor(props) {
    this.props = props;
    etch.initialize(this);

    this.element.addEventListener('click', event => {
      const link = event.target.closest('a');
      if (link && link.dataset.event) {
        this.props.reporterProxy.sendEvent(
          `clicked-announcement-${link.dataset.event}-link`
        );
      }
    });
  }

  didChangeShowOnStartup() {
    atomium.config.set('atomium-welcome.showAnnouncementOnStartup', this.checked);
  }

  update() {}

  serialize() {
    return {
      deserializer: 'AnnouncementView',
      uri: this.props.uri
    };
  }

  render() {
    return (
      <div className="welcome">
        <div className="welcome-container">
          <header className="welcome-header">
            <a href={REPO_URL}>
              <svg
                className="welcome-logo"
                width="320px"
                height="68px"
                viewBox="0 0 320 68"
                version="1.1"
              >
                <svg x="0" y="0" width="68" height="68" viewBox="0 0 100 100">
                  <g
                    transform="translate(10 10) scale(0.15625)"
                    fill="none"
                    stroke="currentColor"
                    stroke-width="40"
                    stroke-linecap="round"
                    stroke-linejoin="round"
                  >
                    <circle cx="256" cy="256" r="60" />
                    <path d="M347.79 23.49A294 159 -45 1 1 230.49 73.33M179.42 401.2A294 159 45 1 1 266.64 459.41" />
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
              <h1 className="welcome-title">Atomium is here</h1>
            </a>
          </header>

          <section className="welcome-panel">
            <p>
              The Atom editor was{' '}
              <a href={ATOM_SUNSET_URL} dataset={{ event: 'atom-sunset' }}>
                archived by GitHub
              </a>{' '}
              in December 2022. Atomium picks up where it stopped: the same
              hackable editor, back under a new name and rebuilt on a modern
              foundation.
            </p>
            <p>
              Atomium is an independent community fork of Atom, released under
              the same MIT license. It is not affiliated with GitHub.
            </p>
          </section>

          <section className="welcome-panel">
            <h2>What is new</h2>
            <ul>
              <li>Written in TypeScript, running on a current Electron.</li>
              <li>
                Native modules rewritten to N-API, shipped as prebuilt binaries.
              </li>
              <li>
                Packages come from a static registry, no server involved.
              </li>
              <li>
                Everything is renamed from <code>atom</code> to{' '}
                <code>atomium</code>: the API, <code>atomium-*</code> elements
                and the <code>atomium://</code> scheme.
              </li>
            </ul>
            <p>
              Source code and issues:{' '}
              <a href={REPO_URL} dataset={{ event: 'repository' }}>
                github.com/tldr-it-stepankutaj/atomium
              </a>
            </p>
          </section>

          <section className="welcome-panel">
            <label>
              <input
                className="input-checkbox"
                type="checkbox"
                checked={atomium.config.get('atomium-welcome.showAnnouncementOnStartup')}
                onchange={this.didChangeShowOnStartup}
              />
              Show this announcement when opening Atomium
            </label>
          </section>

          <footer className="welcome-footer">
            <a href="https://atomium.app/" dataset={{ event: 'footer-atomium' }}>
              atomium.app
            </a>
          </footer>
        </div>
      </div>
    );
  }

  getURI() {
    return this.props.uri;
  }

  getTitle() {
    return 'Welcome to Atomium';
  }

  isEqual(other) {
    return other instanceof AnnouncementView;
  }
}
