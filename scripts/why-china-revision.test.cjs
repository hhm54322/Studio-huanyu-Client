const test = require('node:test')
const assert = require('node:assert/strict')
const data = require('../src/data/whyChina1224.json')

function flatten(layer) {
  return [layer, ...layer.children.flatMap(flatten)]
}
const content = data.sections.flatMap(flatten)
const byId = local => content.find(node => node.id === '5587:' + local)

test('the ten sections, hero and next steps retain all three comparison tables', () => {
  assert.equal(data.sections.length, 12)
  for (const [table, columns, rows] of [[6787, 3, 5], [6833, 5, 7], [6983, 4, 5]]) {
    const cells = byId(table).children
    assert.equal(cells.length, rows * columns)
    for (let row = 0; row < rows; row++) {
      const line = cells.slice(row * columns, (row + 1) * columns)
      assert.ok(line.every((cell, i) => Math.round(cell.y) === Math.round(line[0].y) && (!i || cell.x > line[i-1].x)))
    }
  }
  assert.equal(byId(6912).children.filter(node => node.svg).length, 34)
})

test('each technology card opens its own detail with a close control', () => {
  const cards = content.filter(n => n.name === 'Article')
  assert.equal(cards.length, 5)
  assert.equal(data.dialogs.length, 5)
  cards.forEach((card, index) => {
    const dialog = flatten(data.dialogs[index])
    assert.equal(flatten(card).find(n => n.text).text, dialog.find(n => n.text).text)
    assert.ok(dialog.some(n => n.name === 'Button'))
  })
})

test('the currency unit at the end of a range applies to both amounts', async () => {
  const { copyNumbers } = await import('./site-i18n-values.mjs')
  assert.equal(copyNumbers('¥18-26万'), copyNumbers('¥180000-260000'))
  assert.equal(copyNumbers('¥18.5–26万'), copyNumbers('¥185000–260000'))
  assert.notEqual(copyNumbers('¥18-26万'), copyNumbers('¥18-260000'))
})

test('all rendered layers have unique source IDs and local image files', () => {
  const fs = require('node:fs')
  const path = require('node:path')
  const layers = [...content, ...data.dialogs.flatMap(flatten)]
  assert.equal(layers.length, 787)
  assert.equal(new Set(layers.map(n => n.id)).size, layers.length)
  const images = new Set([...JSON.stringify(data).matchAll(/url\('([^']+)'\)/g)].map(match => match[1]))
  assert.equal(images.size, 13)
  for (const image of images) {
    assert.ok(fs.existsSync(path.join(__dirname, '..', 'public', image)), image)
  }
})

// Raw design exports are local project artifacts, excluded from public builds.
const mappingPath = '../docs/figma-source/why-china/1224/mapping.json'
const hasMapping = require('node:fs').existsSync(require('node:path').join(__dirname, mappingPath))
test('revision matches native layer parents and geometry', {skip: !hasMapping}, () => {
  const mapping = require(mappingPath)
  assert.equal(mapping.length, 1070)
  const bySource = new Map(mapping.map(n => [n.id, n]))
  function check(n, parent) {
    const original = bySource.get(n.id)
    assert.ok(original, n.id)
    if (parent) assert.equal(original.parent, parent, n.id)
    const {size, transform} = original
    const deltas = [size.x - n.w, size.y - n.h, transform.m02 - n.x, transform.m12 - n.y]
    assert.ok(deltas.every(d => Math.abs(d) < 0.01), n.id)
    for (const child of n.children) check(child, n.id)
  }
  for (const root of [...data.sections, ...data.dialogs]) check(root)
})
