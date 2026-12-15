/*
  Post-build fixes for static export (`output: 'export'` + `trailingSlash: true`).

  When `trailingSlash: true` is active, Next.js exports `pages/404.js` to
  `out/404/index.html` instead of `out/404.html`. Static hosts (including
  Vercel) look for `404.html` at the output root, so without copying it here
  unknown URLs fall back to the host's bare plain-text 404 response.
*/
const fs = require('fs')
const path = require('path')

const outDir = path.join(__dirname, '..', 'out')
const src404 = path.join(outDir, '404', 'index.html')
const dest404 = path.join(outDir, '404.html')

if (fs.existsSync(src404)) {
  fs.copyFileSync(src404, dest404)
  console.log('postbuild: copied out/404/index.html -> out/404.html')
} else if (!fs.existsSync(dest404)) {
  console.error('postbuild error: neither out/404/index.html nor out/404.html was generated')
  process.exit(1)
}

/* Keep public/Ali_Akarma_CV.docx untouched locally while never shipping raw .docx in static output. */
const exportedDocx = path.join(outDir, 'Ali_Akarma_CV.docx')
if (fs.existsSync(exportedDocx)) {
  fs.unlinkSync(exportedDocx)
  console.log('postbuild: removed out/Ali_Akarma_CV.docx from static export')
}
