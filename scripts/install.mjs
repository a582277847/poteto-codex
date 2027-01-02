import {createHash} from 'node:crypto'
import {homedir} from 'node:os'
import {join, resolve, dirname} from 'node:path'
import {fileURLToPath} from 'node:url'
import {cpSync, mkdtempSync, mkdirSync, readFileSync, readdirSync, lstatSync, renameSync, writeFileSync, realpathSync, rmSync} from 'node:fs'

const args = process.argv.slice(2)
if (args.length && (args.length !== 2 || args[0] !== '--skills-dir' || !args[1]))
  throw Error('用法: node scripts/install.mjs [--skills-dir 目标技能父目录]')
const source = fileURLToPath(new URL('../.agents/skills/poteto', import.meta.url))
const parent = resolve(args[1] ?? join(homedir(), '.agents', 'skills'))
const marker = '.poteto-codex.json'
function digest(root) {
  const hash = createHash('sha256')
  function visit(dir) {
    for (const name of readdirSync(join(root,dir)).sort()) {
      if (!dir && name === marker) continue
      const file = join(root,dir,name)
      const stat = lstatSync(file)
      if (stat.isDirectory()) visit(join(dir,name))
      else if (stat.isFile()) {
        hash.update(JSON.stringify([join(dir,name),stat.size]))
        hash.update(readFileSync(file))
      } else throw Error('不支持链接或特殊文件 ' + file)
    }
  }
  visit('')
  return hash.digest('hex')
}
const expected = digest(source)
mkdirSync(parent,{recursive:true})
const target = join(realpathSync(parent),'poteto')
if (target===realpathSync(source) || target.startsWith(realpathSync(source) + (process.platform==='win32'?'\\':'/')))
  throw Error('目标不能位于源码中')
const exists = lstatSync(target,{throwIfNoEntry:false})
if (exists) {
  if (!exists.isDirectory() || !lstatSync(join(target,marker),{throwIfNoEntry:false})?.isFile())
    throw Error('已有同名技能，已保留 ' + target)
  const installed = JSON.parse(readFileSync(join(target,marker),'utf8'))
  const current = digest(target)
  if (installed.id !== 'a582277847/poteto-codex' || installed.hash !== current)
    throw Error('发现本地修改，请先另存或合并 ' + target)
  if (current===expected) {
    console.log('已是当前版本 ' + target)
    process.exit(0)
  }
}
const stage = mkdtempSync(join(dirname(target),'.poteto-stage-'))
const next = join(stage,'next'), old = join(stage,'old')
cpSync(source,next,{recursive:true})
if (digest(next)!==expected) throw Error('复制校验失败')
writeFileSync(join(next,marker), JSON.stringify({id:'a582277847/poteto-codex',hash:expected}))
if (exists) renameSync(target,old)
try { renameSync(next,target) }
catch (error) {
  if (exists) renameSync(old,target)
  throw error
}
rmSync(stage,{recursive:true})
console.log('已安装并校验 ' + target)
