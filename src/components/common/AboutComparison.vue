<script setup lang="ts">
import { useSiteCopy } from '@/i18n/siteCopy'
import source from '@/data/about-source/5112-552.json'
const { tx } = useSiteCopy()
const nodes = new Map<string, typeof source.root>()
function collect(node: typeof source.root) {
  nodes.set(node.id, node)
  node.children.forEach(collect)
}
collect(source.root)
const text = (id: number) => nodes.get(`5112:${id}`)?.text || ''
const rowIds = [570, 583, 596, 609, 622, 635, 648, 661]
const rows = rowIds.map((id) => [text(id), text(id + 7), text(id + 9), text(id + 11)])
</script>

<template>
  <section class="about-comparison" data-figma-node="5112:552">
    <h2 data-figma-node="5112:555">{{ tx(text(555)) }}</h2>
    <p>{{ tx(text(557)) }}</p>
    <div class="about-comparison__scroll" tabindex="0" :aria-label="tx(text(555))">
      <table data-figma-node="5112:559">
        <thead>
          <tr>
            <th>{{ tx(text(562)) }}</th>
            <th>Univadoc</th>
            <th>{{ tx(text(566)) }}</th>
            <th>{{ tx(text(568)) }}</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="(row, index) in rows" :key="index">
            <th scope="row">{{ tx(row[0]) }}</th>
            <td><span aria-hidden="true">⊙</span>{{ tx(row[1]) }}</td>
            <td>{{ tx(row[2]) }}</td>
            <td>{{ tx(row[3]) }}</td>
          </tr>
        </tbody>
      </table>
    </div>
  </section>
</template>

<style scoped>
.about-comparison {
  padding: 96px max(24px, calc((100% - 1216px) / 2));
  background: white;
  color: #13202a;
}
.about-comparison h2 {
  margin: 0;
  text-align: center;
  font-size: 36px;
  line-height: 1.2;
  font-weight: 600;
}
.about-comparison > p {
  margin: 16px 0 48px;
  color: #6b7280;
  font-size: 14px;
  line-height: 24px;
  text-align: center;
}
.about-comparison__scroll {
  overflow: auto;
  border: 1px solid #e5e7eb;
  border-radius: 24px;
}
.about-comparison table {
  width: 100%;
  min-width: 720px;
  border-spacing: 0;
  border-collapse: separate;
  font-size: 14px;
  line-height: 24px;
}
.about-comparison th,
.about-comparison td {
  text-align: left;
  padding: 16px 32px;
  border-bottom: 1px solid #e5e7eb;
  vertical-align: top;
}
.about-comparison th {
  font-weight: 600;
}
.about-comparison thead {
  background: #f5f6f7;
}
.about-comparison thead th:nth-child(2) {
  background: #2563eb;
  color: white;
}
.about-comparison tbody td:nth-child(2) {
  position: relative;
  padding-left: 56px;
  background: #f3f6ff;
  color: #2563eb;
}
.about-comparison td:nth-child(2) > span {
  position: absolute;
  left: 32px;
}
.about-comparison td:nth-child(n + 3) {
  color: #6b7280;
}
.about-comparison tr:last-child > * {
  border-bottom: 0;
}
@media (max-width: 900px) {
  .about-comparison {
    padding: 44px 20px;
  }
  .about-comparison h2 {
    font-size: 28px;
  }
  .about-comparison th,
  .about-comparison td {
    padding: 14px 18px;
  }
  .about-comparison tbody td:nth-child(2) {
    padding-left: 36px;
  }
  .about-comparison td:nth-child(2) > span {
    left: 16px;
  }
}
</style>
