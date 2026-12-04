import fs from 'fs-extra';
import path from 'path';

import {setup, teardown} from './helpers';

describe('integration: opening and closing tabs', function() {
  let context, wrapper, atomiumEnv, commands, workspaceElement;

  beforeEach(async function() {
    context = await setup({
      initialRoots: ['three-files'],
      initConfigDir: configDirPath => fs.writeFile(path.join(configDirPath, 'github.cson'), ''),
      state: {newProject: false},
    });

    wrapper = context.wrapper;
    atomiumEnv = context.atomiumEnv;
    commands = atomiumEnv.commands;

    workspaceElement = atomiumEnv.views.getView(atomiumEnv.workspace);
  });

  afterEach(async function() {
    await teardown(context);
  });

  it('opens but does not focus the git tab on github:toggle-git-tab', async function() {
    atomiumEnv.workspace.getCenter().activate();
    await atomiumEnv.workspace.open(__filename);
    assert.isFalse(wrapper.find('.github-Git').exists());

    const previousFocus = document.activeElement;

    await commands.dispatch(workspaceElement, 'github:toggle-git-tab');

    wrapper.update();
    assert.isTrue(wrapper.find('.github-Git').exists());

    // Don't use assert.async.strictEqual() because it times out Mocha's failure diffing <_<
    await assert.async.isTrue(atomiumEnv.workspace.getRightDock().isVisible());
    await assert.async.isTrue(previousFocus === document.activeElement);
  });

  it('reveals an open but hidden git tab on github:toggle-git-tab', async function() {
    await commands.dispatch(workspaceElement, 'github:toggle-git-tab');
    atomiumEnv.workspace.getRightDock().hide();
    wrapper.update();
    assert.isTrue(wrapper.find('.github-Git').exists());

    await commands.dispatch(workspaceElement, 'github:toggle-git-tab');
    wrapper.update();

    assert.isTrue(wrapper.find('.github-Git').exists());
    assert.isTrue(atomiumEnv.workspace.getRightDock().isVisible());
  });

  it('hides an open git tab on github:toggle-git-tab', async function() {
    await commands.dispatch(workspaceElement, 'github:toggle-git-tab');
    wrapper.update();

    assert.isTrue(wrapper.find('.github-Git').exists());
    assert.isTrue(atomiumEnv.workspace.getRightDock().isVisible());

    await commands.dispatch(workspaceElement, 'github:toggle-git-tab');
    wrapper.update();

    assert.isTrue(wrapper.find('.github-Git').exists());
    assert.isFalse(atomiumEnv.workspace.getRightDock().isVisible());
  });

  it('opens and focuses the git tab on github:toggle-git-tab-focus', async function() {
    await atomiumEnv.workspace.open(__filename);

    await commands.dispatch(workspaceElement, 'github:toggle-git-tab-focus');
    wrapper.update();

    assert.isTrue(wrapper.find('.github-Git').exists());
    assert.isTrue(atomiumEnv.workspace.getRightDock().isVisible());
    assert.isTrue(wrapper.find('.github-Git[tabIndex]').getDOMNode().contains(document.activeElement));
  });

  it('focuses a blurred git tab on github:toggle-git-tab-focus', async function() {
    await commands.dispatch(workspaceElement, 'github:toggle-git-tab');
    wrapper.update();

    assert.isTrue(wrapper.find('.github-Git').exists());
    assert.isTrue(atomiumEnv.workspace.getRightDock().isVisible());
    await assert.async.isFalse(wrapper.find('.github-Git[tabIndex]').getDOMNode().contains(document.activeElement));

    await commands.dispatch(workspaceElement, 'github:toggle-git-tab-focus');
    wrapper.update();

    assert.isTrue(wrapper.find('.github-StagingView').getDOMNode().contains(document.activeElement));
  });

  it('blurs an open and focused git tab on github:toggle-git-tab-focus', async function() {
    const editor = await atomiumEnv.workspace.open(__filename);

    await commands.dispatch(workspaceElement, 'github:toggle-git-tab-focus');
    wrapper.update();

    assert.isTrue(atomiumEnv.workspace.getRightDock().isVisible());
    assert.isTrue(wrapper.find('.github-StagingView').getDOMNode().contains(document.activeElement));

    await commands.dispatch(workspaceElement, 'github:toggle-git-tab-focus');
    wrapper.update();

    assert.isTrue(atomiumEnv.workspace.getRightDock().isVisible());
    assert.isTrue(wrapper.find('.github-StagingView').exists());
    assert.isFalse(wrapper.find('.github-StagingView').getDOMNode().contains(document.activeElement));
    assert.strictEqual(atomiumEnv.workspace.getActivePaneItem(), editor);
  });

});
