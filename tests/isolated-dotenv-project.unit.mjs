import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, renameSync, rmSync, symlinkSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { test } from 'node:test';
import { withIsolatedDotenvProject } from './isolated-dotenv-project.mjs';

function project(action) {
  const root = mkdtempSync(path.join(tmpdir(), 'ldw-synthetic-project-'));
  try {
    for (const dir of ['src','public','brand/css','node_modules/astro/bin','node_modules/.bin']) mkdirSync(path.join(root,dir),{recursive:true});
    for (const file of ['astro.config.mjs','package.json','package-lock.json']) writeFileSync(path.join(root,file),'{}');
    writeFileSync(path.join(root,'.env'),'ORIGINAL=1');
    writeFileSync(path.join(root,'src','.env.local'),'SECRET_SENTINEL=1');
    writeFileSync(path.join(root,'src','index.astro'),'fixture');
    writeFileSync(path.join(root,'brand/css','brand-tokens.css'),':root{}');
    writeFileSync(path.join(root,'node_modules/astro/bin/astro.mjs'),`import {readFileSync,writeFileSync} from 'node:fs'; if(readFileSync('.env','utf8')!=='TEST=1')process.exit(2); writeFileSync('node_modules/astro/cache','staged'); console.log('synthetic child read fixture');`);
    return action(root);
  } finally { rmSync(root,{recursive:true,force:true}); }
}

test('child executes from staged project with real synthetic dotenv and copied dependency, original remains intact',()=>project(root=>{
  let stage;
  assert.equal(withIsolatedDotenvProject(root,'TEST=1',p=>{
    stage=p;
    assert.equal(readFileSync(path.join(p,'brand/css/brand-tokens.css'),'utf8'),':root{}');
    assert.equal(existsSync(path.join(p,'src','.env.local')),false);
    const child=spawnSync(process.execPath,[path.join(p,'node_modules/astro/bin/astro.mjs')],{cwd:p,encoding:'utf8'});
    assert.equal(child.status,0,child.stderr); assert.match(child.stdout,/synthetic child read fixture/);
    assert.equal(existsSync(path.join(p,'node_modules/astro/cache')),true);
    return 42;
  }),42);
  assert.equal(existsSync(stage),false);
  assert.equal(readFileSync(path.join(root,'.env'),'utf8'),'ORIGINAL=1');
  assert.equal(existsSync(path.join(root,'node_modules/astro/cache')),false);
}));

test('stage confines replacement at fixture pathname and preserves original dotenv',()=>project(root=>{
  let stage;
  withIsolatedDotenvProject(root,'TEST=1',p=>{stage=p;renameSync(path.join(p,'.env'),path.join(p,'old-env'));writeFileSync(path.join(p,'.env'),'REPLACEMENT=1');});
  assert.equal(existsSync(stage),false);assert.equal(readFileSync(path.join(root,'.env'),'utf8'),'ORIGINAL=1');
}));

test('nested stages are independent',()=>project(root=>{
  withIsolatedDotenvProject(root,'FIRST=1',a=>withIsolatedDotenvProject(root,'SECOND=1',b=>{
    assert.notEqual(a,b);assert.equal(readFileSync(path.join(a,'.env'),'utf8'),'FIRST=1');assert.equal(readFileSync(path.join(b,'.env'),'utf8'),'SECOND=1');
  }));
}));

test('child failure removes only disposable stage',()=>project(root=>{
  let stage;
  assert.throws(()=>withIsolatedDotenvProject(root,'TEST=1',p=>{stage=p;throw Error('synthetic failure');}),/synthetic failure/);
  assert.equal(existsSync(stage),false);assert.equal(readFileSync(path.join(root,'.env'),'utf8'),'ORIGINAL=1');
}));

test('missing required build input fails before callback',()=>project(root=>{
  rmSync(path.join(root,'brand'),{recursive:true});assert.throws(()=>withIsolatedDotenvProject(root,'TEST=1',()=>assert.fail('must not run')), {code:'ENOENT'});
}));

test('source symlink rejected before callback',()=>project(root=>{
  symlinkSync('../.env',path.join(root,'src','bad-link'));
  assert.throws(()=>withIsolatedDotenvProject(root,'TEST=1',()=>assert.fail('must not run')), /Unsafe project input link/);
}));

test('dependency relative npm bin link remains staged',()=>project(root=>{
  symlinkSync('../astro/bin/astro.mjs',path.join(root,'node_modules/.bin/astro'));
  withIsolatedDotenvProject(root,'TEST=1',p=>assert.match(readFileSync(path.join(p,'node_modules/.bin/astro'),'utf8'),/synthetic child/));
}));

test('dependency escaping link rejected',()=>project(root=>{
  symlinkSync('../../.env',path.join(root,'node_modules/.bin/bad'));
  assert.throws(()=>withIsolatedDotenvProject(root,'TEST=1',()=>assert.fail('must not run')), /Unsafe project input link/);
}));

test('dependency absolute link rejected',()=>project(root=>{
  symlinkSync(path.join(root,'node_modules/astro/bin/astro.mjs'),path.join(root,'node_modules/.bin/bad'));
  assert.throws(()=>withIsolatedDotenvProject(root,'TEST=1',()=>assert.fail('must not run')), /Unsafe project input link/);
}));

test('async callback rejected and stage removed',()=>project(root=>{
  let stage;
  assert.throws(()=>withIsolatedDotenvProject(root,'TEST=1',p=>{stage=p;return Promise.resolve(1);}), /synchronous staged build/);
  assert.equal(existsSync(stage),false);
}));
