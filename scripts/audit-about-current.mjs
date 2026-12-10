import assert from 'node:assert/strict'
import { readFile, access } from 'node:fs/promises'
import { createHash } from 'node:crypto'
import path from 'node:path'

const root = process.cwd(),
  source = path.join(root, 'docs/figma-source/about/revision-2026-12-03')
const evidence = path.join(root, 'artifacts/about-revision-20261203')
const read = async (file) => JSON.parse(await readFile(file, 'utf8'))
const hash = (bytes) => createHash('sha256').update(bytes).digest('hex')
const lock = await read(path.join(source, 'baseline-lock-2026-12-03.json'))
for (const file of lock.files)
  assert.equal(
    hash(await readFile(path.join(source, file.name))),
    file.sha256,
    `Changed source lock ${file.name}`,
  )
const sets = (await read(path.join(source, 'sources-2026-12-03.json'))).sets
let count = 0
for (const set of sets) {
  const folder = path.join(source, set.folder),
    suffix = '-2026-12-03.json'
  const [native, layers, dev, mapping] = await Promise.all(
    ['native-inventory', 'ui-layers', 'dev-mode', 'node-to-code'].map((name) =>
      read(path.join(folder, name + suffix)),
    ),
  )
  assert.equal(native.nodeCount, layers.nodes.length)
  assert.equal(native.nodeCount, dev.nodes.length)
  assert.equal(native.nodeCount, mapping.nodes.length)
  const copied = new Map(dev.nodes.map((node) => [node.nodeId, node]))
  for (const node of native.nodes) {
    assert.ok(copied.has(node.id))
    if (node.rendered) assert.ok(copied.get(node.id).code.length)
  }
  count += native.nodeCount
}
const assets = await read(path.join(source, 'assets-2026-12-03.json'))
for (const asset of assets.assets)
  await access(path.join(root, asset.projectPath.replace(/^\//, '')))
const current = await read(path.join(evidence, 'source-final.json'))
assert.equal(current.status, 'unchanged')
assert.equal(
  current.baseline.sha256,
  '65fa7e4cb8ac1dbc7a942e1603cb5b83bd737ff85fedebd70cf13f858485b564',
)
for (const key of ['unresolvedImages', 'unresolvedBlobs', 'integrityErrors'])
  assert.equal(current.counts[key], 0)
const runtime = await read(path.join(source, 'runtime-node-to-code-2026-12-03.json'))
assert.equal(runtime.nodes.length, count)
for (const node of runtime.nodes) assert.ok(node.component && node.selector && node.nodeId)
for (const width of [320, 390, 430, 768, 1440])
  for (const locale of ['zh', 'en', 'id', 'ms', 'pt']) {
    const qa = await read(path.join(evidence, `${locale}-${width}.json`))
    assert.equal(qa.overflow, 0, `${locale}/${width} document overflow`)
    assert.equal(qa.headings, 1)
    assert.equal(qa.teamCards, 4)
    assert.equal(qa.faqCollapsed, true)
    for (const key of ['brokenImages', 'horizontalTextOverflow', 'verticalTextOverflow'])
      assert.deepEqual(qa[key], [], `${locale}/${width} ${key}`)
    await access(path.join(evidence, `${locale}-${width}-full.png`))
  }
const behavior = await read(path.join(evidence, 'behavior.json'))
assert.equal(behavior.hover.play, 'paused')
assert.equal(behavior.hover.transform, behavior.hoverEnd)
assert.equal(behavior.expertSelected, 1)
assert.equal(behavior.hospitalRestored, 1)
assert.deepEqual(behavior.faqStates, ['false', 'true', 'false'])
assert.equal(behavior.assessmentHandoff.selectedCertificate, true)
assert.equal(behavior.hoverCard.cursor, 'pointer')
assert.notEqual(behavior.hoverCard.shadow, 'none')
assert.ok(behavior.reducedMotion.staticPeople === 4)
const comparison = await read(path.join(evidence, 'design-comparison.json'))
assert.equal(comparison.sections.length, 12)
await access(path.join(evidence, 'native/about-figma-2x.png'))
console.log(
  `About current source passed: ${count} exact nodes, 25 five-language viewport combinations, four-person motion, native source comparison, FAQ/selection/report handoff and shared shell.`,
)
