import path from 'node:path'
import { pathToFileURL } from 'node:url'

const installDir = process.env.DSH_INSTALL_DIR
const profileDir = process.env.DSH_PROFILE_DIR
if (!installDir) throw new Error('DSH_INSTALL_DIR is required to load the compaction backend in a test')
if (!profileDir) throw new Error('DSH_PROFILE_DIR is required to load the compaction backend in a test')

const modules = path.dirname(path.dirname(installDir))
const entries = new Map([
  ['@deepseek-ai/cordis', path.join(modules, '@deepseek-ai', 'cordis', 'lib', 'index.js')],
  ['@deepseek-ai/schemastery', path.join(modules, '@deepseek-ai', 'schemastery', 'lib', 'index.mjs')],
  ['@deepseek-ai/dsh-brand', path.join(modules, '@deepseek-ai', 'dsh-brand', 'lib', 'index.js')],
  ['@deepseek-ai/dsh-compaction', path.join(modules, '@deepseek-ai', 'dsh-compaction', 'lib', 'index.js')],
  ['@deepseek-ai/dsh-home-paths', path.join(modules, '@deepseek-ai', 'dsh-home-paths', 'lib', 'index.js')],
  ['@deepseek-ai/dsh-llm', path.join(modules, '@deepseek-ai', 'dsh-llm', 'lib', 'index.js')],
  ['@deepseek-ai/dsh-session', path.join(modules, '@deepseek-ai', 'dsh-session', 'lib', 'index.js')],
  ['@deepseek-ai/dsh-token-meter/estimate', path.join(modules, '@deepseek-ai', 'dsh-token-meter', 'lib', 'types', 'estimate.js')],
  ['@deepseek-ai/dsh-util-values', path.join(modules, '@deepseek-ai', 'dsh-util-values', 'lib', 'index.js')],
  ['zod', path.join(profileDir, 'node_modules', 'zod', 'index.js')],
])

export async function resolve(specifier, context, nextResolve) {
  const entry = entries.get(specifier)
  if (entry !== undefined) return { url: pathToFileURL(entry).href, shortCircuit: true }
  return nextResolve(specifier, context)
}
