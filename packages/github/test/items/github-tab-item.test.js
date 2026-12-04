import React from 'react';
import {mount} from 'enzyme';

import PaneItem from '../../lib/atomium/pane-item';
import GitHubTabItem from '../../lib/items/github-tab-item';
import GithubLoginModel from '../../lib/models/github-login-model';
import {InMemoryStrategy} from '../../lib/shared/keytar-strategy';

import {cloneRepository, buildRepository} from '../helpers';

describe('GitHubTabItem', function() {
  let atomiumEnv, repository;

  beforeEach(async function() {
    atomiumEnv = global.buildAtomiumEnvironment();

    const workdirPath = await cloneRepository();
    repository = await buildRepository(workdirPath);
  });

  afterEach(function() {
    atomiumEnv.destroy();
  });

  function buildApp(props = {}) {
    const workspace = props.workspace || atomiumEnv.workspace;

    return (
      <PaneItem workspace={workspace} uriPattern={GitHubTabItem.uriPattern}>
        {({itemHolder}) => (
          <GitHubTabItem
            ref={itemHolder.setter}

            workspace={workspace}
            repository={repository}
            loginModel={new GithubLoginModel(InMemoryStrategy)}

            changeWorkingDirectory={() => {}}
            onDidChangeWorkDirs={() => {}}
            getCurrentWorkDirs={() => []}
            openCreateDialog={() => {}}
            openPublishDialog={() => {}}
            openCloneDialog={() => {}}
            openGitTab={() => {}}
            {...props}
          />
        )}
      </PaneItem>
    );
  }

  it('renders within the dock with the component as its owner', async function() {
    mount(buildApp());

    await atomiumEnv.workspace.open(GitHubTabItem.buildURI());

    const paneItem = atomiumEnv.workspace.getRightDock().getPaneItems()
      .find(item => item.getURI() === 'atomium-github://dock-item/github');
    assert.strictEqual(paneItem.getTitle(), 'GitHub');
    assert.strictEqual(paneItem.getIconName(), 'octoface');
  });

  it('access the working directory path', async function() {
    mount(buildApp());
    const item = await atomiumEnv.workspace.open(GitHubTabItem.buildURI());

    assert.strictEqual(item.getWorkingDirectory(), repository.getWorkingDirectoryPath());
  });

  it('serializes itself', async function() {
    mount(buildApp());
    const item = await atomiumEnv.workspace.open(GitHubTabItem.buildURI());

    assert.deepEqual(item.serialize(), {
      deserializer: 'GithubDockItem',
      uri: 'atomium-github://dock-item/github',
    });
  });

  it('detects when it has focus', async function() {
    let activeElement = document.body;
    const wrapper = mount(buildApp({
      documentActiveElement: () => activeElement,
    }));
    const item = await atomiumEnv.workspace.open(GitHubTabItem.buildURI());
    await assert.async.isTrue(wrapper.update().find('.github-GitHub').exists());

    assert.isFalse(item.hasFocus());

    activeElement = wrapper.find('.github-GitHub').getDOMNode();
    assert.isTrue(item.hasFocus());
  });
});
