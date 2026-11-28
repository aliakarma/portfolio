/*
  Loads a data/ or lib/ module from a plain Node script (outside Next.js) by
  stripping its import/export syntax and evaluating it in a sandbox. Used by
  generate_sitemap.js and generate_og.js. Only works for files whose imports
  can be dropped or passed in through `extraGlobals`.
*/
const fs = require('fs')
const path = require('path')
const vm = require('vm')

const ROOT = path.join(__dirname, '..')

function loadDataExports(relPath, extraGlobals = {}) {
  const fullPath = path.join(ROOT, relPath)
  const raw = fs.readFileSync(fullPath, 'utf8')
    .replace(/^import\s+[\s\S]*?from\s+['"][^'"]+['"]\s*;?\s*$/gm, '')
    .replace(/export\s+const\s+/g, 'const ')
    .replace(/export\s+default\s+/g, 'const _default = ')
  const names = [...raw.matchAll(/(?:^|\n)const\s+(\w+)\s*=/g)].map(m => m[1])
  const mod = { exports: {} }
  vm.runInNewContext(`${raw}\nmodule.exports = { ${names.join(', ')} };`, {
    module: mod,
    exports: mod.exports,
    ...extraGlobals,
  })
  return mod.exports
}

module.exports = { ROOT, loadDataExports }
