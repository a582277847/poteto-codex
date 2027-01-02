import assert from 'node:assert/strict'
import {existsSync, readFileSync, readdirSync, mkdtempSync, rmSync, writeFileSync, mkdirSync, cpSync} from 'node:fs'
import {spawnSync} from 'node:child_process'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {fileURLToPath} from 'node:url'

const root = fileURLToPath(new URL('../',import.meta.url))
const skill = '.agents/skills/poteto'
const refs = join(root,skill,'references')
const source = join(refs,'upstream')
function coverage(index,subdir,prefix='',suffix='') {
  const text = readFileSync(join(refs,index+'.md'),'utf8')
  const rows = [...text.matchAll(/^- \*\*([\w-]+)\*\* (.+)$/gm)]
  const names = rows.map(m=>prefix+m[1]+suffix)
  const base = join(source,subdir)
  const expected = readdirSync(base).filter(x=>index==='skills'?!x.startsWith('principle-'):x.startsWith(prefix))
  assert.deepEqual(names.sort(),expected.sort())
  for(const name of names) assert.ok(existsSync(join(base,name,suffix?'':'SOURCE.md')),name)
  console.log(index,names.length)
}
coverage('skills','skills')
coverage('principles','skills','principle-')
coverage('playbooks','skills/poteto-mode/playbooks','','.md')
const runtime = readFileSync(join(refs,'runtime.md'),'utf8')
for(const dir of ['agents','automations/benny/skills']) {
  for(const name of readdirSync(join(source,dir))) {
    assert.ok(runtime.includes('**'+name.replace(/\.md$/,'')+'**'), name)
    if(dir!=='agents') assert.ok(existsSync(join(source,dir,name,'SOURCE.md')))
  }
}
assert.ok(existsSync(join(source,'LICENSE')))
assert.match(readFileSync(join(root,skill,'agents/openai.yaml'),'utf8'),/allow_implicit_invocation: true/)
const temp = mkdtempSync(join(tmpdir(),'poteto-test-'))
try {
  const dest = join(temp,'skills')
  const target = join(dest,'poteto','SKILL.md')
  const installer = join(temp,'scripts/install.mjs')
  mkdirSync(join(temp,'scripts'))
  cpSync(join(root,'scripts/install.mjs'),installer)
  cpSync(join(root,skill),join(temp,skill),{recursive:true})
  const install = () => spawnSync(process.execPath,[installer,'--skills-dir',dest],{encoding:'utf8'})
  const check = () => {const r=install();assert.equal(r.status,0,r.stderr)}
  check()
  assert.deepEqual(readFileSync(target),readFileSync(join(root,skill,'SKILL.md')))
  check()
  writeFileSync(join(temp,skill,'SKILL.md'),'update')
  check()
  assert.equal(readFileSync(target,'utf8'),'update')
  writeFileSync(target,'user edit')
  assert.notEqual(install().status,0)
  assert.equal(readFileSync(target,'utf8'),'user edit')
  rmSync(join(dest,'poteto','.poteto-codex.json'))
  assert.notEqual(install().status,0)
  assert.equal(readFileSync(target,'utf8'),'user edit')
  console.log('安装、重复安装、升级、本地修改和同名保护均已通过')
} finally { rmSync(temp,{recursive:true,force:true}) }
