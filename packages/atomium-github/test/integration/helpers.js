import {mount} from 'enzyme';

import {getTempDir} from '../../lib/helpers';
import {cloneRepository} from '../helpers';
import GithubPackage from '../../lib/github-package';
import GithubLoginModel from '../../lib/models/github-login-model';
import {InMemoryStrategy} from '../../lib/shared/keytar-strategy';
import metadata from '../../package.json';

/**
 * Perform shared setup for integration tests.
 *
 * Usage:
 * ```js
 * beforeEach(async function() {
 *   context = await setup();
 *   wrapper = context.wrapper;
 * })
 *
 * afterEach(async function() {
 *   await teardown(context)
 * })
 * ```
 *
 * Options:
 * * initialRoots - Describe the root folders that should be open in the Atomium environment's project before the package
 *     is initialized. Array elements are passed to `cloneRepository` directly.
 * * initAtomiumEnv - Callback invoked with the Atomium environment before the package is created.
 * * initConfigDir - Callback invoked with the config dir path for this Atomium environment.
 * * isolateConfigDir - Use a temporary directory for the package configDir used by this test. Implied if initConfigDir
 *     is defined.
 * * state - Simulate package state serialized by a previous Atomium run.
 */
export async function setup(options = {}) {
  const opts = {
    initialRoots: [],
    isolateConfigDir: options.initAtomiumEnv !== undefined,
    initConfigDir: () => Promise.resolve(),
    initAtomiumEnv: () => Promise.resolve(),
    state: {},
    ...options,
  };

  const atomiumEnv = global.buildAtomiumEnvironment();

  let suiteRoot = document.getElementById('github-IntegrationSuite');
  if (!suiteRoot) {
    suiteRoot = document.createElement('div');
    suiteRoot.id = 'github-IntegrationSuite';
    document.body.appendChild(suiteRoot);
  }
  const workspaceElement = atomiumEnv.workspace.getElement();
  suiteRoot.appendChild(workspaceElement);
  workspaceElement.focus();

  await opts.initAtomiumEnv(atomiumEnv);

  const projectDirs = await Promise.all(
    opts.initialRoots.map(fixture => {
      return cloneRepository(fixture);
    }),
  );

  atomiumEnv.project.setPaths(projectDirs, {mustExist: true, exact: true});

  const loginModel = new GithubLoginModel(InMemoryStrategy);

  let configDirPath = null;
  if (opts.isolateConfigDir) {
    configDirPath = await getTempDir();
  } else {
    configDirPath = atomiumEnv.getConfigDirPath();
  }
  await opts.initConfigDir(configDirPath);

  let domRoot = null;
  let wrapper = null;

  const githubPackage = new GithubPackage({
    workspace: atomiumEnv.workspace,
    project: atomiumEnv.project,
    commands: atomiumEnv.commands,
    notificationManager: atomiumEnv.notifications,
    tooltips: atomiumEnv.tooltips,
    styles: atomiumEnv.styles,
    grammars: atomiumEnv.grammars,
    config: atomiumEnv.config,
    keymaps: atomiumEnv.keymaps,
    deserializers: atomiumEnv.deserializers,
    loginModel,
    confirm: atomiumEnv.confirm.bind(atomiumEnv),
    getLoadSettings: atomiumEnv.getLoadSettings.bind(atomiumEnv),
    configDirPath,
    renderFn: (component, node, callback) => {
      if (!domRoot && node) {
        domRoot = node;
        document.body.appendChild(domRoot);
      }
      if (!wrapper) {
        wrapper = mount(component, {
          attachTo: node,
        });
      } else {
        wrapper.setProps(component.props);
      }
      if (callback) {
        process.nextTick(callback);
      }
    },
  });

  for (const deserializerName in metadata.deserializers) {
    const methodName = metadata.deserializers[deserializerName];
    atomiumEnv.deserializers.add({
      name: deserializerName,
      deserialize: githubPackage[methodName],
    });
  }

  githubPackage.getContextPool().set(projectDirs, opts.state);
  await githubPackage.activate(opts.state);

  await Promise.all(
    projectDirs.map(projectDir => githubPackage.getContextPool().getContext(projectDir).getObserverStartedPromise()),
  );

  return {
    atomiumEnv,
    githubPackage,
    loginModel,
    wrapper,
    domRoot,
    suiteRoot,
    workspaceElement,
  };
}

export async function teardown(context) {
  await context.githubPackage.deactivate();

  context.suiteRoot.removeChild(context.atomiumEnv.workspace.getElement());
  context.atomiumEnv.destroy();
}
