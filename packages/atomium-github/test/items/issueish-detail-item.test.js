import React from 'react';
import {mount} from 'enzyme';
import {CompositeDisposable} from 'event-kit';

import {cloneRepository, deferSetState} from '../helpers';
import IssueishDetailItem from '../../lib/items/issueish-detail-item';
import PaneItem from '../../lib/atomium/pane-item';
import WorkdirContextPool from '../../lib/models/workdir-context-pool';
import GithubLoginModel from '../../lib/models/github-login-model';
import {InMemoryStrategy} from '../../lib/shared/keytar-strategy';
import * as reporterProxy from '../../lib/reporter-proxy';

describe('IssueishDetailItem', function() {
  let atomiumEnv, workdirContextPool, subs;

  beforeEach(function() {
    atomiumEnv = global.buildAtomiumEnvironment();
    workdirContextPool = new WorkdirContextPool();

    subs = new CompositeDisposable();
  });

  afterEach(function() {
    subs.dispose();
    atomiumEnv.destroy();
  });

  function buildApp(override = {}) {
    const props = {
      workdirContextPool,
      loginModel: new GithubLoginModel(InMemoryStrategy),

      workspace: atomiumEnv.workspace,
      commands: atomiumEnv.commands,
      keymaps: atomiumEnv.keymaps,
      tooltips: atomiumEnv.tooltips,
      config: atomiumEnv.config,

      reportRelayError: () => {},
      ...override,
    };
    return (
      <PaneItem workspace={atomiumEnv.workspace} uriPattern={IssueishDetailItem.uriPattern}>
        {({itemHolder, params}) => (
          <IssueishDetailItem
            ref={itemHolder.setter}
            {...params}
            issueishNumber={parseInt(params.issueishNumber, 10)}
            selectedTab={props.selectedTab || parseInt(params.selectedTab, 10)}
            {...props}
          />
        )}
      </PaneItem>
    );
  }

  it('renders within the workspace center', async function() {
    const wrapper = mount(buildApp({}));

    const uri = IssueishDetailItem.buildURI({
      host: 'one.com', owner: 'me', repo: 'code', number: 400, workdir: __dirname,
    });
    const item = await atomiumEnv.workspace.open(uri);

    assert.lengthOf(wrapper.update().find('IssueishDetailItem'), 1);

    const centerPaneItems = atomiumEnv.workspace.getCenter().getPaneItems();
    assert.include(centerPaneItems.map(i => i.getURI()), uri);

    assert.strictEqual(item.getURI(), uri);
    assert.strictEqual(item.getTitle(), 'me/code#400');
  });

  describe('issueish switching', function() {
    let atomiumGithubRepo, atomiumAtomiumRepo;

    beforeEach(async function() {
      const atomiumGithubWorkdir = await cloneRepository();
      atomiumGithubRepo = workdirContextPool.add(atomiumGithubWorkdir).getRepository();
      await atomiumGithubRepo.getLoadPromise();
      await atomiumGithubRepo.addRemote('upstream', 'git@github.com:atom/github.git');

      const atomiumAtomiumWorkdir = await cloneRepository();
      atomiumAtomiumRepo = workdirContextPool.add(atomiumAtomiumWorkdir).getRepository();
      await atomiumAtomiumRepo.getLoadPromise();
      await atomiumAtomiumRepo.addRemote('upstream', 'https://github.com/atom/atom.git');
    });

    it('automatically switches when opened with an empty workdir', async function() {
      const wrapper = mount(buildApp({workdirContextPool}));
      const uri = IssueishDetailItem.buildURI({host: 'host.com', owner: 'atomium', repo: 'atomium', number: 500});
      await atomiumEnv.workspace.open(uri);

      const item = wrapper.update().find('IssueishDetailItem');
      assert.strictEqual(item.prop('workingDirectory'), '');
      await assert.async.strictEqual(
        wrapper.update().find('IssueishDetailContainer').prop('repository'),
        atomiumAtomiumRepo,
      );
    });

    it('switches to a different issueish', async function() {
      const wrapper = mount(buildApp({workdirContextPool}));
      await atomiumEnv.workspace.open(IssueishDetailItem.buildURI({
        host: 'host.com',
        owner: 'me',
        repo: 'original',
        number: 1,
        workdir: __dirname,
      }));

      const before = wrapper.update().find('IssueishDetailContainer');
      assert.strictEqual(before.prop('endpoint').getHost(), 'host.com');
      assert.strictEqual(before.prop('owner'), 'me');
      assert.strictEqual(before.prop('repo'), 'original');
      assert.strictEqual(before.prop('issueishNumber'), 1);

      await wrapper.find('IssueishDetailContainer').prop('switchToIssueish')('you', 'switched', 2);

      const after = wrapper.update().find('IssueishDetailContainer');
      assert.strictEqual(after.prop('endpoint').getHost(), 'host.com');
      assert.strictEqual(after.prop('owner'), 'you');
      assert.strictEqual(after.prop('repo'), 'switched');
      assert.strictEqual(after.prop('issueishNumber'), 2);
    });

    it('changes the active repository when its issueish changes', async function() {
      const wrapper = mount(buildApp({workdirContextPool}));
      await atomiumEnv.workspace.open(IssueishDetailItem.buildURI({
        host: 'host.com',
        owner: 'me',
        repo: 'original',
        number: 1,
        workdir: __dirname,
      }));

      wrapper.update();

      await wrapper.find('IssueishDetailContainer').prop('switchToIssueish')('atomium', 'github', 2);
      wrapper.update();
      assert.strictEqual(wrapper.find('IssueishDetailContainer').prop('repository'), atomiumGithubRepo);

      await wrapper.find('IssueishDetailContainer').prop('switchToIssueish')('atomium', 'atomium', 100);
      wrapper.update();
      assert.strictEqual(wrapper.find('IssueishDetailContainer').prop('repository'), atomiumAtomiumRepo);
    });

    it('reverts to an absent repository when no matching repository is found', async function() {
      const workdir = atomiumAtomiumRepo.getWorkingDirectoryPath();
      const wrapper = mount(buildApp({workdirContextPool}));
      await atomiumEnv.workspace.open(IssueishDetailItem.buildURI({
        host: 'github.com',
        owner: 'atomium',
        repo: 'atomium',
        number: 5,
        workdir,
      }));

      wrapper.update();
      assert.strictEqual(wrapper.find('IssueishDetailContainer').prop('repository'), atomiumAtomiumRepo);

      await wrapper.find('IssueishDetailContainer').prop('switchToIssueish')('another', 'repo', 100);
      wrapper.update();
      assert.isTrue(wrapper.find('IssueishDetailContainer').prop('repository').isAbsent());
    });

    it('aborts a repository swap when pre-empted', async function() {
      const wrapper = mount(buildApp({workdirContextPool}));
      const item = await atomiumEnv.workspace.open(IssueishDetailItem.buildURI({
        host: 'github.com', owner: 'another', repo: 'repo', number: 5, workdir: __dirname,
      }));

      wrapper.update();

      const {resolve: resolve0, started: started0} = deferSetState(item.getRealItem());
      const swap0 = wrapper.find('IssueishDetailContainer').prop('switchToIssueish')('atomium', 'github', 100);
      await started0;

      const {resolve: resolve1} = deferSetState(item.getRealItem());
      const swap1 = wrapper.find('IssueishDetailContainer').prop('switchToIssueish')('atomium', 'atomium', 200);

      resolve1();
      await swap1;
      resolve0();
      await swap0;

      wrapper.update();
      assert.strictEqual(wrapper.find('IssueishDetailContainer').prop('repository'), atomiumAtomiumRepo);
    });

    it('reverts to an absent repository when multiple potential repositories are found', async function() {
      const workdir = await cloneRepository();
      const repo = workdirContextPool.add(workdir).getRepository();
      await repo.getLoadPromise();
      await repo.addRemote('upstream', 'https://github.com/atom/atom.git');

      const wrapper = mount(buildApp({workdirContextPool}));
      await atomiumEnv.workspace.open(IssueishDetailItem.buildURI({
        host: 'host.com', owner: 'me', repo: 'original', number: 1, workdir: __dirname,
      }));
      wrapper.update();

      await wrapper.find('IssueishDetailContainer').prop('switchToIssueish')('atomium', 'atomium', 100);
      wrapper.update();

      assert.strictEqual(wrapper.find('IssueishDetailContainer').prop('owner'), 'atomium');
      assert.strictEqual(wrapper.find('IssueishDetailContainer').prop('repo'), 'atomium');
      assert.strictEqual(wrapper.find('IssueishDetailContainer').prop('issueishNumber'), 100);
      assert.isTrue(wrapper.find('IssueishDetailContainer').prop('repository').isAbsent());
    });

    it('preserves the current repository when switching if possible, even if others match', async function() {
      const workdir = await cloneRepository();
      const repo = workdirContextPool.add(workdir).getRepository();
      await repo.getLoadPromise();
      await repo.addRemote('upstream', 'https://github.com/atom/atom.git');

      const wrapper = mount(buildApp({workdirContextPool}));
      await atomiumEnv.workspace.open(IssueishDetailItem.buildURI({
        host: 'github.com', owner: 'atomium', repo: 'atomium', number: 1, workdir,
      }));
      wrapper.update();

      await wrapper.find('IssueishDetailContainer').prop('switchToIssueish')('atomium', 'atomium', 100);
      wrapper.update();

      assert.strictEqual(wrapper.find('IssueishDetailContainer').prop('owner'), 'atomium');
      assert.strictEqual(wrapper.find('IssueishDetailContainer').prop('repo'), 'atomium');
      assert.strictEqual(wrapper.find('IssueishDetailContainer').prop('issueishNumber'), 100);
      assert.strictEqual(wrapper.find('IssueishDetailContainer').prop('repository'), repo);
    });

    it('records an event after switching', async function() {
      const wrapper = mount(buildApp({workdirContextPool}));
      await atomiumEnv.workspace.open(IssueishDetailItem.buildURI({
        host: 'host.com', owner: 'me', repo: 'original', number: 1, workdir: __dirname,
      }));

      wrapper.update();

      sinon.stub(reporterProxy, 'addEvent');
      await wrapper.find('IssueishDetailContainer').prop('switchToIssueish')('atomium', 'github', 2);
      assert.isTrue(reporterProxy.addEvent.calledWith('open-issueish-in-pane', {package: 'github', from: 'issueish-link', target: 'current-tab'}));
    });
  });

  it('reconstitutes its original URI', async function() {
    const wrapper = mount(buildApp({}));

    const uri = IssueishDetailItem.buildURI({
      host: 'host.com', owner: 'me', repo: 'original', number: 1337, workdir: __dirname, selectedTab: 1,
    });
    const item = await atomiumEnv.workspace.open(uri);
    assert.strictEqual(item.getURI(), uri);
    assert.strictEqual(item.serialize().uri, uri);

    wrapper.update().find('IssueishDetailContainer').prop('switchToIssueish')('you', 'switched', 2);

    assert.strictEqual(item.getURI(), uri);
    assert.strictEqual(item.serialize().uri, uri);
  });

  it('broadcasts title changes', async function() {
    const wrapper = mount(buildApp({}));
    const item = await atomiumEnv.workspace.open(IssueishDetailItem.buildURI({
      host: 'host.com',
      owner: 'user',
      repo: 'repo',
      number: 1,
      workdir: __dirname,
    }));
    assert.strictEqual(item.getTitle(), 'user/repo#1');

    const handler = sinon.stub();
    subs.add(item.onDidChangeTitle(handler));

    wrapper.update().find('IssueishDetailContainer').prop('onTitleChange')('SUP');
    assert.strictEqual(handler.callCount, 1);
    assert.strictEqual(item.getTitle(), 'SUP');

    wrapper.update().find('IssueishDetailContainer').prop('onTitleChange')('SUP');
    assert.strictEqual(handler.callCount, 1);
  });

  it('tracks pending state termination', async function() {
    mount(buildApp({}));
    const item = await atomiumEnv.workspace.open(IssueishDetailItem.buildURI({
      host: 'host.com',
      owner: 'user',
      repo: 'repo',
      number: 1,
      workdir: __dirname,
    }));

    const handler = sinon.stub();
    subs.add(item.onDidTerminatePendingState(handler));

    item.terminatePendingState();
    assert.strictEqual(handler.callCount, 1);

    item.terminatePendingState();
    assert.strictEqual(handler.callCount, 1);
  });

  describe('observeEmbeddedTextEditor() to interoperate with find-and-replace', function() {
    let sub, uri, editor;

    beforeEach(function() {
      editor = {
        isAlive() { return true; },
      };
      uri = IssueishDetailItem.buildURI({
        host: 'one.com',
        owner: 'me',
        repo: 'code',
        number: 400,
        workdir: __dirname,
      });
    });

    afterEach(function() {
      sub && sub.dispose();
    });

    it('calls its callback immediately if an editor is present and alive', async function() {
      const wrapper = mount(buildApp());
      const item = await atomiumEnv.workspace.open(uri);

      wrapper.update().find('IssueishDetailContainer').prop('refEditor').setter(editor);

      const cb = sinon.spy();
      sub = item.observeEmbeddedTextEditor(cb);
      assert.isTrue(cb.calledWith(editor));
    });

    it('does not call its callback if an editor is present but destroyed', async function() {
      const wrapper = mount(buildApp());
      const item = await atomiumEnv.workspace.open(uri);

      wrapper.update().find('IssueishDetailContainer').prop('refEditor').setter({isAlive() { return false; }});

      const cb = sinon.spy();
      sub = item.observeEmbeddedTextEditor(cb);
      assert.isFalse(cb.called);
    });

    it('calls its callback later if the editor changes', async function() {
      const wrapper = mount(buildApp());
      const item = await atomiumEnv.workspace.open(uri);

      const cb = sinon.spy();
      sub = item.observeEmbeddedTextEditor(cb);

      wrapper.update().find('IssueishDetailContainer').prop('refEditor').setter(editor);
      assert.isTrue(cb.calledWith(editor));
    });

    it('does not call its callback after its editor is destroyed', async function() {
      const wrapper = mount(buildApp());
      const item = await atomiumEnv.workspace.open(uri);

      const cb = sinon.spy();
      sub = item.observeEmbeddedTextEditor(cb);

      wrapper.update().find('IssueishDetailContainer').prop('refEditor').setter({isAlive() { return false; }});
      assert.isFalse(cb.called);
    });
  });

  describe('tab navigation', function() {
    let wrapper, item, onTabSelected;

    beforeEach(async function() {
      onTabSelected = sinon.spy();
      wrapper = mount(buildApp({onTabSelected}));
      item = await atomiumEnv.workspace.open(IssueishDetailItem.buildURI({
        host: 'host.com',
        owner: 'dolphin',
        repo: 'fish',
        number: 1337,
        workdir: __dirname,
      }));
      wrapper.update();
    });

    afterEach(function() {
      item.destroy();
      wrapper.unmount();
    });

    it('open files tab if it isn\'t already opened', async function() {
      await item.openFilesTab({changedFilePath: 'dir/file', changedFilePosition: 100});

      assert.strictEqual(wrapper.find('IssueishDetailItem').state('initChangedFilePath'), 'dir/file');
      assert.strictEqual(wrapper.find('IssueishDetailItem').state('initChangedFilePosition'), 100);
    });

    it('resets initChangedFilePath & initChangedFilePosition when navigating between tabs', async function() {
      await item.openFilesTab({changedFilePath: 'anotherfile', changedFilePosition: 420});
      assert.strictEqual(wrapper.find('IssueishDetailItem').state('initChangedFilePath'), 'anotherfile');
      assert.strictEqual(wrapper.find('IssueishDetailItem').state('initChangedFilePosition'), 420);

      wrapper.find('IssueishDetailContainer').prop('onTabSelected')(IssueishDetailItem.tabs.BUILD_STATUS);
      assert.strictEqual(wrapper.find('IssueishDetailItem').state('initChangedFilePath'), '');
      assert.strictEqual(wrapper.find('IssueishDetailItem').state('initChangedFilePosition'), 0);
    });
  });
});
