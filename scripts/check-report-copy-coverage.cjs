// Map all text nodes, including hidden variants, to their writing responsibility.
// Never feed the sample values or example prose to the generator.
const fs = require('node:fs')
const assert = require('node:assert/strict')
const [treePath, mappingPath] = process.argv.slice(2)
const tree = JSON.parse(fs.readFileSync(treePath, 'utf8'))
const mapping = JSON.parse(fs.readFileSync(mappingPath, 'utf8'))
const responsibility = {
  header: '病例与预算摘要、评分、患者解释和行动',
  '#budget': '基准与备选、各项费用、影响因素、生活费另计',
  '#world': '同一目标下的费用、等候与就医条件',
  '#compare': '可比较的维度和三个决策提示',
  '#hospitals': '候选机构、适配条件、需先向医院了解的问题',
  '#specialists': '团队岗位与工作内容、付费权限说明',
  '#pathway': '分阶段行程、材料用途、升级与咨询',
  '#upgrade': '个案尚缺资料和固定服务权益',
  '#services': '三个情景提示与固定服务条款',
  '#faq': '患者关心的选择、费用和行程问题',
  '#family': '陪护者能做的具体行动',
}
const fixed = new Set([
  'PatientHeader',
  '.tools',
  '.disclosure',
  'PatientFooter',
  'ConsultationPanel',
  'WhatsAppContact',
  'ReportRail',
])
const special = {
  2991: '固定导读，不给出个案结论',
  3039: 'opening + priority，回应诉求、分数、先做什么和原因',
  3042: 'next，付费后可进一步核对的具体费用与专家匹配，紧急情况先指向当地就医',
  3049: 'uncertainty，关键未知、影响及怎么确认',
  3054: '费用短注，哪些支出影响总额，哪些项目要另外确认',
  3058: '停留短注，哪些环节需在华完成，哪些可回家等',
  3062: '预约短注，解释约诊需要确认的条件',
  3064: '完整周期标题随主要治疗方式变化，评估阶段用初诊安排',
  3066: '疗程短注，解释每周频次或复诊节奏，不重复停留时间',
  3159: 'costAdvice，指出主要支出和该问什么',
  3226: '图例说明，区间中点不代表个人账单',
  3474: '按可比性解释选择，禁止直接套用国家排名',
  3532: '等待时间图例，区分见医生与开始治疗',
  3870: 'selection，按患者需求解释怎么选机构',
  4123: 'upgradeIntro，现有信息能解决什么、还缺什么',
  4184: 'upgrade，说明补充材料后能进一步评估什么',
  4253: 'quoteNote，解释金额还会因什么改变',
  4262: '服务条款以产品配置为准',
  4469: 'serviceIntro，解释何时考虑不同级别服务',
  4486: '解释语言沟通和翻译安排',
  4493: '解释本次费用估算的适用范围',
  4500: '说明方案变化会如何影响费用',
  4507: '说明医院筛选依据和合作关系',
  4514: '说明该科室相关技术的选择条件',
  4521: '说明返程后如何联系和随访',
  4528: '区分赴华停留时间与整个治疗周期',
  4532: '面向陪护人，不预设患者性别、关系和严重程度',
  4537: '家属可提前问医生的关键问题',
  4541: '个案需要的日常照护与行程准备',
  4545: '陪护者可安排的休息与换手',
}
const nodes = tree
  .filter((x) => x.n.type === 'TEXT')
  .map(({ id, n }) => {
    const section = mapping[id],
      index = Number(id.split(':')[1])
    const purpose =
      special[index] ||
      (index >= 3050 && index <= 3066
        ? '四张卡片，值取结构化字段，说明由模型生成'
        : fixed.has(section)
          ? '公共控件或声明'
          : responsibility[section])
    assert(purpose, '缺少文案分工 ' + id)
    return { id, section, purpose, characters: n.textData.characters.length }
  })
assert.equal(new Set(nodes.map((n) => n.id)).size, nodes.length)
for (const section in responsibility) assert(nodes.some((n) => n.section === section))
console.log(JSON.stringify(nodes, null, 2))
