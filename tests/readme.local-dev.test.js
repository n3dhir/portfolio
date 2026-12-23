import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const readmePath = path.join(__dirname, '..', 'README.md')
const readme = fs.readFileSync(readmePath, 'utf8')

test('README includes a Local development note with dev and preview URLs/behavior', () => {
  assert.match(readme, /Local development/i, 'missing Local development note')

  // Required by f2: npm run dev serves the app on http://127.0.0.1:5173
  assert.match(
    readme,
    /npm run dev`?\s+serves the app on\s+https?:\/\/127\.0\.0\.1:5173/i,
    'missing dev server URL note for npm run dev (expected http://127.0.0.1:5173)'
  )

  // Required by f2: npm run preview serves the production build
  assert.match(
    readme,
    /npm run preview`?\s+serves the production build/i,
    'missing preview note for npm run preview'
  )
})

test('Local development note appears in the Install/Build section (before Notes/Node.js server)', () => {
  const noteIndex = readme.search(/Local development/i)
  const notesIndex = readme.indexOf('\nNotes:')
  const serverIndex = readme.indexOf('\nNode.js server')

  assert.ok(noteIndex > -1, 'Local development note not found')
  assert.ok(notesIndex > -1, 'Notes section not found')
  assert.ok(serverIndex > -1, 'Node.js server section not found')

  assert.ok(noteIndex < notesIndex, 'Local development note should appear before Notes section')
  assert.ok(noteIndex < serverIndex, 'Local development note should appear before Node.js server section')

  // It should also come after the build/preview commands
  const previewCmdIndex = readme.indexOf('npm run preview')
  assert.ok(previewCmdIndex > -1, 'npm run preview command not found')
  assert.ok(noteIndex > previewCmdIndex, 'Local development note should appear after build/preview commands')
})
