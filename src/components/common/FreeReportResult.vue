<script setup lang="ts">
import { computed, ref } from 'vue'
import type { RouteLocationRaw } from 'vue-router'
import type { GeneratedReport } from '@/services/reportSubmissions'
import { publicContacts as contact } from '@/data/publicContacts'
import { comparisons, questions, familyNotes } from '@/data/freeReportCopy'
import { useSiteCopy } from '@/i18n/siteCopy'
import { comparison } from '@/utils/reportComparison'
import { adaptReport, amount, mid, sum, type Range } from '@/utils/aning'
import { useWhatsAppContact } from '@/composables/useWhatsAppContact'
import ReportCoverage from './ReportCoverage.vue'
const { entryHref } = useWhatsAppContact('report-result')
const props = defineProps<{
  report: GeneratedReport
  patientName: string
  patientRegion: string
  upgrade: RouteLocationRaw
}>()
const emit = defineEmits<{
  back: []
  download: []
  consultation: []
  sample: []
}>()
const { tx, locale } = useSiteCopy()
const data = computed(() => adaptReport(props.report))
const b = computed(() => data.value.budget)
const t = computed(() => data.value.team)
const w = computed(() => data.value.world)
const pending = computed(() => tx('待进一步核实'))
const risk = computed(
  () =>
    props.report.layoutSections
      ?.find((s) => s.key === 'outcome')
      ?.blocks.find((x) => x.tone === 'danger')?.description,
)
const issueDate = computed(() =>
  props.report.generatedAt
    ? new Date(props.report.generatedAt).toLocaleDateString(locale.value)
    : props.report.date,
)
const medical = computed(() => sum(b.value.medical))
const living = computed(() => sum(b.value.living))
const standardPrice = computed(
  () =>
    amount(medical.value) ||
    props.report.plan.costBreakdown?.coreMedical.subtotal ||
    pending.value,
)
const usd = (r: Range) =>
  r
    ? amount([r[0] / data.value.rate, r[1] / data.value.rate], 'USD')
    : pending.value
const values = computed(() => [
  [tx('来华治疗总预算'), standardPrice.value, tx('仅计医疗，生活费用另列')],
  [tx('在华停留时间'), b.value.stay],
  [tx('抵达后多久见到医生'), b.value.firstVisit],
  [tx('主要治疗完整周期'), b.value.course],
])
const colors = [
  '#ed7318',
  '#12436f',
  '#729bbf',
  '#a7bdcf',
  '#6ead96',
  '#dcad57',
]
const slices = computed(() => {
  let offset = 0
  return b.value.medical.map((row, i) => {
    const size = mid(medical.value)
      ? (mid(row.cny) / mid(medical.value)) * 100
      : 0
    const start = offset
    offset += size
    return { ...row, start, size, color: colors[i % colors.length] }
  })
})
const choices = computed(() => {
  const rows = w.value.routes
  const us = [...rows]
    .reverse()
    .find((r) =>
      /美国|united states|amerika serikat|estados unidos|USA/i.test(r.country),
    )
  const jp = [...rows]
    .reverse()
    .find((r) => /日本|japan|jepang|japão|jepun/i.test(r.country))
  return [
    ...new Set(
      [rows[0], rows[1], jp, us, ...rows].filter(
        (r): r is (typeof rows)[number] => !!r,
      ),
    ),
  ].slice(0, 4)
})
const radar = computed(() =>
  choices.value.length === 4
    ? [choices.value[0]!, choices.value[3]!, choices.value[2]!]
    : choices.value.slice(0, 3),
)
const peak = computed(() =>
  Math.max(1, ...choices.value.map((x) => mid(x.usd))),
)
const waits = computed(() =>
  w.value.routes.filter(
    (r, i, a) => a.findIndex((x) => x.country === r.country) === i,
  ),
)
const longest = computed(() =>
  Math.max(1, ...waits.value.map((x) => mid(x.days))),
)
const oldRows = computed(() =>
  props.report.aning ? [] : comparison(props.report).rows,
)
const qa = computed(() => [
  questions[0]!,
  [
    tx('这份报告里的费用准不准？'),
    tx('这里只是初步预算，需按检查结果和医院书面报价核对。'),
  ],
  questions[2]!,
  questions[4]!,
  [
    t.value.advancedQuestion || tx('更贵的技术一定更好吗？'),
    t.value.advancedAnswer || tx('请医生结合适应条件、风险和预期获益评估。'),
  ],
  questions[3]!,
  [tx('大概要在中国待多久？'), b.value.stay || pending.value],
])
const open = ref(0)
const labels = ['书面评估基础包', '标准面诊包', '深度面诊包']
const axes = [
  '病理与病情',
  '治疗路径与方案',
  '费用明细',
  '医院与专家',
  '新药与新技术',
  '检查清单',
]
const flow = [
  '发资料给我们',
  '医生审阅你的病历',
  '拿到专业版报告',
  '和医生视频面诊',
]
const steps = [
  '通过安全渠道提交清晰的检查和病历文件。',
  '核对资料并确认需要补充的项目。',
  '了解备选方案、预算、医院和时间规划。',
  '确认疑问后，再决定是否来华。',
]
const val = (s?: string) => (s ? tx(s) : pending.value)
</script>

<template>
  <div class="aning" data-free-report-result>
    <article>
      <nav class="tools">
        <button @click="emit('back')">← {{ tx('返回') }}</button
        ><button @click="emit('download')">
          {{ tx('下载PDF发给家人或主治医生') }}
        </button>
      </nav>
      <header class="cover">
        <small>{{ tx('寰宇云医 · 你的专属就医评估') }}</small>
        <h1>
          {{ tx('你好') }}，{{ patientName }}。<br />{{
            tx(report.disease.split(/[（(]/)[0] || report.disease)
          }}
          · {{ tx('你的来华就医评估报告已经准备好了') }}
        </h1>
        <p>
          {{
            tx(
              '能不能来、要花多少钱、去哪家医院、看哪位医生、大概要多久？这份报告帮你逐项了解。',
            )
          }}
        </p>
        <div class="chips">
          <span>{{ tx('病例') }} · {{ report.disease }}</span
          ><span>{{ tx('患者代号') }} · {{ patientName }}</span
          ><span>{{ tx('报告编号') }} · {{ report.id }}</span
          ><span>{{ tx('出具日期') }} · {{ issueDate }}</span
          ><span>1 USD ≈ {{ data.rate }} CNY</span
          ><a :href="entryHref('report-result-top')" target="_blank" rel="noreferrer"
            >{{ tx('把病历发给我们') }} →</a
          >
        </div>
      </header>
      <p v-if="risk" class="note" role="alert">{{ risk }}</p>
      <div class="intro">
        <aside>
          <strong>{{ b.score || '—' }}</strong> / 100
          <h4>{{ tx('来华就医可行性评分') }}</h4>
          <meter min="0" max="100" :value="b.score" />
        </aside>
        <div class="card">
          <h3>{{ tx('阿宁对你说') }}</h3>
          <p>{{ b.message }}</p>
          <p class="note">
            {{ b.next }}
            <a href="#materials">{{ tx('看看要准备哪些资料') }} →</a>
          </p>
          <p>{{ b.uncertainty }}</p>
        </div>
      </div>
      <div class="grid">
        <div v-for="(v, i) in values" :key="i" class="metric">
          <small>{{ v[0] }}</small>
          <h3>{{ v[1] || pending }}</h3>
          {{ v[2] }}
        </div>
      </div>

      <section id="budget">
        <h2>{{ tx('一、来华治疗要花多少钱') }}</h2>
        <p class="info">
          {{
            tx(
              '以下为模型估算，供规划使用。治疗方案需经医生评估，最终金额以医院账单为准。',
            )
          }}
        </p>
        <div class="grid">
          <div
            v-for="(name, i) in [b.standard, b.alternative]"
            :key="i"
            class="card"
          >
            <b>{{ i ? tx('备选方案') : tx('常规方案') }} · {{ val(name) }}</b>
            <h3>
              {{ i ? amount(b.alternativeCny) || pending : standardPrice }}
            </h3>
            <small>{{ usd(i ? b.alternativeCny : medical) }}</small>
            <p>{{ i ? b.alternativeNote : b.standardNote }}</p>
          </div>
        </div>
        <div class="ringArea card">
          <svg
            v-if="medical"
            viewBox="0 0 200 200"
            role="img"
            :aria-label="tx('医疗费用构成')"
          >
            <circle
              v-for="(slice, i) in slices"
              :key="i"
              cx="100"
              cy="100"
              r="78"
              fill="none"
              :stroke="slice.color"
              stroke-width="26"
              pathLength="100"
              :stroke-dasharray="slice.size + ' 100'"
              :stroke-dashoffset="-slice.start"
              transform="rotate(-90 100 100)"
            />
            <text
              x="100"
              y="96"
              text-anchor="middle"
              fill="#123d63"
              font-size="12"
            >
              CNY
            </text>
            <text
              x="100"
              y="114"
              text-anchor="middle"
              fill="#123d63"
              font-size="11"
            >
              {{ standardPrice.slice(4) }}
            </text>
          </svg>
          <div>
            <p v-for="(r, i) in slices" :key="i">
              <span :style="{ color: r.color }">●</span> {{ r.item }} ·
              {{ amount(r.cny) || pending }}
              <b v-if="medical">{{ Math.round(r.size) }}%</b>
            </p>
            <p>
              {{ tx('在华生活') }} ·
              {{
                amount(living) ||
                report.plan.costBreakdown?.living.subtotal ||
                pending
              }}
              · {{ tx('另计') }}
            </p>
          </div>
        </div>
        <p class="note">{{ b.costAdvice }}</p>
        <h3>{{ tx('同一个病，不同选择，差多少钱') }}</h3>
        <div class="bars">
          <div v-for="(r, i) in choices" :key="i">
            <strong>{{ r.country }}</strong
            ><small>{{ r.method }}</small
            ><i
              :style="{
                height: (mid(r.usd) / peak) * 130 + 'px',
                background: colors[i],
              }"
            /><b>{{ amount(r.usd, 'USD') || pending }}</b>
          </div>
        </div>
        <p>
          {{
            tx('费用图按区间中点绘制。没有报价的项目留空，生活费不计入治疗费。')
          }}
        </p>
        <h3>{{ tx('这笔钱具体花在哪里') }}</h3>
        <div class="scroll">
          <table>
            <thead>
              <tr>
                <th
                  v-for="x in ['类别', '项目', '人民币', '美元', '说明']"
                  :key="x"
                >
                  {{ tx(x) }}
                </th>
              </tr>
            </thead>
            <tbody v-for="(group, i) in [b.medical, b.living]" :key="i">
              <tr v-for="(l, j) in group" :key="j">
                <td>{{ i ? tx('在华生活') : tx('治疗本身') }}</td>
                <td>{{ l.item }}</td>
                <td>{{ amount(l.cny) || pending }}</td>
                <td>{{ usd(l.cny) }}</td>
                <td>{{ l.note }}</td>
              </tr>
              <tr class="sum">
                <th colspan="2">
                  {{ i ? tx('生活费用另计') : tx('治疗费用合计') }}
                </th>
                <td>
                  {{
                    i
                      ? amount(living) ||
                        report.plan.costBreakdown?.living.subtotal ||
                        pending
                      : standardPrice
                  }}
                </td>
                <td colspan="2">{{ usd(i ? living : medical) }}</td>
              </tr>
            </tbody>
          </table>
        </div>
        <div class="info">
          <b>{{ tx('关于价格的提醒') }}</b>
          <p v-for="(line, i) in b.reminders" :key="i">
            {{ i + 1 }}. {{ line }}
          </p>
        </div>
      </section>

      <section>
        <h2>{{ tx('二、在世界各地治，分别要多少钱') }}</h2>
        <p class="info">
          {{
            tx(
              '按国家与治疗方式比较自费医疗预算，不含机票和住宿。各地收治条件和统计范围可能不同。',
            )
          }}
        </p>
        <div class="scroll">
          <table>
            <thead>
              <tr>
                <th
                  v-for="x in [
                    '国家',
                    '治疗方式',
                    '费用',
                    '技术特点',
                    '多久能开始治',
                    '疗效数据',
                  ]"
                  :key="x"
                >
                  {{ tx(x) }}
                </th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="(r, i) in w.routes" :key="i">
                <th>{{ r.country }}</th>
                <td>{{ val(r.method) }}</td>
                <td>
                  <b>{{
                    amount(r.local, r.currency) || oldRows[i]?.fee || pending
                  }}</b
                  ><small v-if="(r.currency !== 'USD' || !r.local) && r.usd">{{
                    amount(r.usd, 'USD')
                  }}</small>
                </td>
                <td>{{ r.tech }}</td>
                <td>{{ r.wait }}</td>
                <td>{{ val(r.outcome) }}</td>
              </tr>
            </tbody>
          </table>
        </div>
        <p v-if="w.warning" class="note">{{ w.warning }}</p>
        <h3>{{ tx('把等待时间单独拉出来看') }}</h3>
        <div v-for="(r, i) in waits" :key="i" class="wait">
          <b>{{ r.country }} · {{ r.method }}</b>
          <div>
            <i
              v-if="r.days"
              :style="{
                width: (mid(r.days) / longest) * 100 + '%',
                background: colors[i % colors.length],
              }"
            />{{ r.days?.join('–') }} {{ r.days ? tx('天') : '' }} {{ r.wait }}
          </div>
        </div>
      </section>
      <section>
        <h2>{{ tx('三、一张图看懂各国差别') }}</h2>
        <ReportCoverage :routes="radar" />
        <div class="info">
          <p v-for="(x, i) in w.interpretation" :key="i">
            {{ i + 1 }}. {{ x }}
          </p>
        </div>
      </section>

      <section>
        <h2>{{ tx('四、建议去的医院') }}</h2>
        <div v-for="(h, i) in t.hospitals" :key="i" class="hospital card">
          <h3>{{ h.name }} · {{ h.level }}</h3>
          <div class="grid">
            <div
              v-for="(x, j) in [h.volume, h.wait, h.fee, h.city]"
              :key="j"
              class="metric"
            >
              <small>{{
                tx(
                  [
                    '病例量或机构定位',
                    '从接诊到开始治疗',
                    '费用或转诊',
                    '所在城市',
                  ][j]!,
                )
              }}</small
              ><b>{{ val(x) }}</b>
            </div>
          </div>
          <p
            v-for="(x, j) in [h.profile, h.tech, h.mdt, h.international, h.fit]"
            :key="j"
          >
            <b
              >{{
                tx(
                  [
                    '医院情况',
                    '治疗技术',
                    '会诊方式',
                    '国际患者服务',
                    '最适合',
                  ][j]!,
                )
              }}
              · </b
            >{{ val(x) }}
          </p>
          <p v-if="h.reason" class="note">
            {{ tx('为什么推荐它') }} · {{ h.reason }}
          </p>
          <div class="chips">
            <b>{{ tx('会帮你对接') }}</b
            ><span v-for="d in h.doctors" :key="d.role">{{
              d.role || d.department
            }}</span>
          </div>
        </div>
        <p v-if="t.selection" class="info">{{ t.selection }}</p>
      </section>

      <section>
        <h2>{{ tx('五、会由哪些医生给你看') }}</h2>
        <div class="grid">
          <div v-for="(r, i) in t.roles" :key="i" class="card">
            <b>{{ i + 1 }} · {{ r.title }}</b>
            <p>{{ r.description }}</p>
          </div>
        </div>
        <div
          v-for="(group, i) in [
            ...t.hospitals,
            { name: tx('全程陪着你的还有这几位'), doctors: t.support },
          ]"
          :key="i"
        >
          <h3 v-if="group.doctors.length">{{ group.name }}</h3>
          <div v-for="(d, j) in group.doctors" :key="j" class="doctor">
            <b>{{ d.role }} · {{ d.department }}</b>
            <p>{{ d.duty }}</p>
            <p v-if="d.why" class="note">{{ d.why }}</p>
          </div>
        </div>
        <p class="info">
          {{
            tx(
              '按专科匹配、同类病例经验、国际患者接诊、语言和排期筛选。具体医生和时间由医院确认。',
            )
          }}
        </p>
      </section>

      <section>
        <h2>{{ tx('六、从现在到治疗的四个步骤') }}</h2>
        <strong>{{ t.duration }}</strong>
        <div v-for="(s, i) in t.timeline" :key="i" class="doctor">
          <b>{{ i + 1 }} · {{ s.time }} · {{ s.title }}</b>
          <p>{{ s.description }}</p>
        </div>
        <h3 id="materials">{{ tx('出发前，请尽量带上这些东西') }}</h3>
        <div v-for="(m, i) in t.preparation" :key="i" class="metric left">
          <b>{{ i + 1 }} · {{ m.title }}</b>
          <p>{{ m.description }}</p>
        </div>
        <div class="cover">
          <h2>{{ tx('把病历交给我们，换一份专业版报告') }}</h2>
          <p>{{ t.upgrade }}</p>
          <p>
            <b>{{ tx('必交') }}</b> ·
            {{
              t.preparation
                .filter((x) => !/既往|以往|之前/.test(x.title))
                .map((x) => x.title)
                .join(' · ')
            }}
          </p>
          <p>
            <b>{{ tx('有就交') }}</b> · {{ val(t.optional) }}
          </p>
          <p>
            <b>{{ tx('说明一下') }}</b> · {{ val(t.background) }}
          </p>
          <div class="grid">
            <div v-for="(x, i) in flow" :key="i" class="card">
              <b>{{ i + 1 }} · {{ tx(x) }}</b>
              <p>{{ tx(steps[i]!) }}</p>
            </div>
          </div>
          <div class="chips">
            <a :href="entryHref('report-result-body')" target="_blank" rel="noreferrer"
              >{{ tx('把病历发给我们') }} · WhatsApp</a
            ><button @click="emit('consultation')">
              {{ tx('先问一个问题') }}
            </button>
          </div>
        </div>
      </section>
      <section>
        <h2>{{ tx('七、免费初步评估和专业版报告，差在哪') }}</h2>
        <div class="scroll">
          <table>
            <thead>
              <tr>
                <th>{{ tx('报告内容') }}</th>
                <th>{{ tx('免费初步评估') }}</th>
                <th>{{ tx('专业版报告') }}</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="(r, i) in comparisons" :key="i">
                <th>{{ tx(axes[i]!) }}</th>
                <td>{{ tx(r[1]) }}</td>
                <td>{{ tx(r[2]) }}</td>
              </tr>
            </tbody>
          </table>
        </div>
        <div class="grid">
          <div
            v-for="(x, i) in [tx('免费初步评估'), tx('专业版报告')]"
            :key="i"
            class="card"
          >
            <h3>{{ x }}</h3>
            <p v-for="(label, j) in ['费用', '方案', '医院', '预后']" :key="j">
              {{ tx(label) }} ·
              {{
                tx(
                  (i
                    ? [
                        '按病历和医院报价核实',
                        '结合检查结果比较方案',
                        '核对接诊与排期',
                        '结合分期解读证据',
                      ]
                    : ['初步区间', '治疗方向', '候选名单', '群体资料参考'])[j]!,
                )
              }}
            </p>
          </div>
        </div>
        <p class="note">{{ t.upgrade }}</p>
      </section>
      <section>
        <h2>{{ tx('八、三种服务包') }}</h2>
        <p>{{ tx('价格和服务范围以正式报价为准。') }}</p>
        <div
          v-for="(pack, i) in report.packages.slice(0, 3)"
          :key="i"
          class="card offer"
          :class="{ featured: pack.highlight }"
        >
          <b>{{ tx(labels[i]!) }}</b>
          <h3>{{ pack.price }}</h3>
          <p>{{ val(pack.subtitle) }}</p>
          <p v-for="x in pack.features" :key="x">
            {{ /^不含/.test(x) ? '—' : '✓' }} {{ tx(x) }}
          </p>
          <RouterLink :to="upgrade">{{ tx('查看套餐') }} →</RouterLink>
        </div>
        <p class="note">
          {{
            tx(
              '多学科会诊适合涉及多个专科、方案难以取舍或需要第二意见的情况。参与科室、形式和费用需事先确认。',
            )
          }}
        </p>
      </section>
      <section>
        <h2>{{ tx('九、你可能想问的') }}</h2>
        <div v-for="(x, i) in qa" :key="i" class="question">
          <button
            :aria-expanded="open === i"
            @click="open = open === i ? -1 : i"
          >
            {{ x[0] && tx(x[0]) }} {{ open === i ? '−' : '+' }}
          </button>
          <p v-show="open === i">{{ x[1] && tx(x[1]) }}</p>
        </div>
      </section>
      <section>
        <h2>{{ tx('十、想对陪伴你的家人说几句') }}</h2>
        <div class="grid">
          <div v-for="(r, i) in familyNotes" :key="i" class="card">
            <b>{{ tx(r[0]) }}</b>
            <p>{{ i === 1 && t.family ? t.family : tx(r[1]) }}</p>
          </div>
        </div>
      </section>
      <footer>
        <h3>{{ tx('寰宇云医 Univadoc · 陪海外患者来中国看病') }}</h3>
        <div class="chips">
          <RouterLink
            v-for="(href, i) in [
              '/diseases-technologies',
              '/why-china#cost',
              '/report',
              '/professional-report',
              '/hospitals',
              '/steps',
              '/cases',
              '/insurance',
            ]"
            :key="href"
            :to="href"
            >{{
              tx(
                [
                  '疾病中心',
                  '费用对比',
                  '免费初步评估',
                  '专业版报告',
                  '医院与医生库',
                  '就医步骤',
                  '患者案例',
                  '保险指南',
                ][i]!,
              )
            }}</RouterLink
          >
        </div>
        <p>
          <a :href="contact.emailHref">{{ contact.email }}</a> ·
          <a :href="entryHref('report-result-footer')" target="_blank" rel="noreferrer"
            >WhatsApp</a
          >
        </p>
        <RouterLink :to="upgrade">{{ tx('把病历发给我们') }} →</RouterLink>
        <p>
          ©
          {{
            report.generatedAt?.slice(0, 4) || report.date.slice(0, 4)
          }}
          Univadoc
        </p>
      </footer>
      <p class="info">
        {{
          tx(
            '本报告为免费初步评估，仅供就医方向参考。治疗决定请和接诊医生共同作出。',
          )
        }}
      </p>
    </article>
  </div>
</template>
<style src="./aning.css"></style>
