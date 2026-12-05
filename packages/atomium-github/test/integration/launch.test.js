import fs from 'fs-extra';
import path from 'path';

import {setup, teardown} from './helpers';
import GitTabItem from '../../lib/items/git-tab-item';
import GitHubTabItem from '../../lib/items/github-tab-item';

describe('integration: package initialization', function() {
  let context;

  afterEach(async function() {
    context && await teardown(context);
  });

  it('reveals the tabs on first run when the welcome package has been dismissed', async function() {
    context = await setup({
      initConfigDir: configDirPath => fs.remove(path.join(configDirPath, 'github.cson')),
      initAtomiumEnv: env => env.config.set('atomium-welcome.showOnStartup', false),
    });

    const rightDock = context.atomiumEnv.workspace.getRightDock();
    const getPaneItemURIs = () => {
      return rightDock.getPaneItems().map(i => i.getURI());
    };

    await assert.async.includeMembers(getPaneItemURIs(), [GitTabItem.buildURI(), GitHubTabItem.buildURI()]);
    assert.isTrue(rightDock.isVisible());
  });

  it('renders but does not reveal the tabs on first run when the welcome package has not been dismissed', async function() {
    context = await setup({
      initConfigDir: configDirPath => fs.remove(path.join(configDirPath, 'github.cson')),
      initAtomiumEnv: env => env.config.set('atomium-welcome.showOnStartup', true),
    });

    const rightDock = context.atomiumEnv.workspace.getRightDock();
    const getPaneItemURIs = () => {
      return rightDock.getPaneItems().map(i => i.getURI());
    };

    await assert.async.includeMembers(getPaneItemURIs(), [GitTabItem.buildURI(), GitHubTabItem.buildURI()]);
    assert.isFalse(rightDock.isVisible());
  });

  it('renders but does not reveal the tabs on new projects after the first run', async function() {
    context = await setup({
      initConfigDir: configDirPath => fs.writeFile(path.join(configDirPath, 'github.cson'), '#', {encoding: 'utf8'}),
      state: {},
    });

    const rightDock = context.atomiumEnv.workspace.getRightDock();
    const getPaneItemURIs = () => {
      return rightDock.getPaneItems().map(i => i.getURI());
    };

    await assert.async.includeMembers(getPaneItemURIs(), [GitTabItem.buildURI(), GitHubTabItem.buildURI()]);
    assert.isFalse(rightDock.isVisible());
  });

  it('respects serialized state on existing projects after the first run', async function() {
    const nonFirstRun = {
      initConfigDir: configDirPath => fs.writeFile(path.join(configDirPath, 'github.cson'), '#', {encoding: 'utf8'}),
      state: {newProject: false},
    };

    const prevContext = await setup(nonFirstRun);

    const prevWorkspace = prevContext.atomiumEnv.workspace;
    await prevWorkspace.open(GitHubTabItem.buildURI(), {searchAllPanes: true});
    prevWorkspace.hide(GitTabItem.buildURI());

    const prevState = prevContext.atomiumEnv.serialize();

    await teardown(prevContext);

    context = await setup(nonFirstRun);
    await context.atomiumEnv.deserialize(prevState);

    const paneItemURIs = context.atomiumEnv.workspace.getPaneItems().map(i => i.getURI());
    assert.include(paneItemURIs, GitHubTabItem.buildURI());
    assert.notInclude(paneItemURIs, GitTabItem.buildURI());
  });

  it('honors firstRun from legacy serialized state', async function() {
    // Previous versions of this package used a {firstRun} key in their serialized state to determine whether or not
    // the tabs should be open by default. I've renamed it to {newProject} to distinguish it from the firstRun prop
    // we're setting based on the presence or absence of `${ATOMIUM_HOME}/github.cson`.

    const getPaneItemURIs = ctx => ctx.atomiumEnv.workspace.getPaneItems().map(i => i.getURI());

    const prevContext = await setup({
      initConfigDir: configDirPath => fs.writeFile(path.join(configDirPath, 'github.cson'), '#', {encoding: 'utf8'}),
      state: {firstRun: true},
    });

    await assert.async.includeMembers(
      getPaneItemURIs(prevContext),
      [GitTabItem.buildURI(), GitHubTabItem.buildURI()],
    );

    const prevWorkspace = prevContext.atomiumEnv.workspace;
    const item = prevWorkspace.getPaneItems().find(i => i.getURI() === GitTabItem.buildURI());
    const pane = prevWorkspace.paneForURI(GitTabItem.buildURI());
    pane.destroyItem(item);

    const prevState = prevContext.atomiumEnv.serialize();
    await teardown(prevContext);

    context = await setup({
      initConfigDir: configDirPath => fs.writeFile(path.join(configDirPath, 'github.cson'), '#', {encoding: 'utf8'}),
      state: {firstRun: false},
    });
    await context.atomiumEnv.deserialize(prevState);

    await assert.async.include(getPaneItemURIs(context), GitHubTabItem.buildURI());
    assert.notInclude(getPaneItemURIs(context), GitTabItem.buildURI());
  });
});
