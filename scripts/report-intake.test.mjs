import assert from 'node:assert/strict'
import test from 'node:test'
import {topics,intakeSummary,topicPurpose,birthAge} from '../src/services/reportIntake.ts'

test('each of the 46 choices preserves its meaning in both languages, without prepending a diagnosis to a narrative',()=>{
  assert.equal(topics.size,46)
  assert.equal(new Set([...topics.values()].map(e=>e[1])).size,46)
  for(const [key,[id,zh,en]]of topics){
    assert.equal(key,id)
    for(const isChinese of [false,true]){
      const label=isChinese?zh:en
      assert.ok(label)
      assert.ok(intakeSummary(key,'',{},isChinese).endsWith(label))
      const history=isChinese?'没有做过治疗，想咨询。':'No treatment yet. I would like to discuss care.'
      const text=intakeSummary(key,history,{},isChinese)
      if(topicPurpose(key)===key)assert.equal(text,history)
      else {
        assert.ok(text.includes(label))
        assert.ok(text.endsWith(history))
      }
      assert.equal(intakeSummary(key,label,{},isChinese),label)
    }
  }
  assert.equal(topicPurpose('lower_all_on_6'),'dental')
  assert.equal(topicPurpose('nsclc'),'lung_cancer')
  assert.equal(topicPurpose('pancreatic_cancer'),'pancreatic_cancer')
})
test('optional age, stage and treatment history stay separate and within the API limit',()=>{
  const text=intakeSummary('other','x'.repeat(2000),{age:'39',stage:'IA',pathology:'p'.repeat(320),therapy:'t'.repeat(320)},false)
  assert.deepEqual(text.split('\n').slice(0,2),['Age 39','Reported stage IA'])
  assert.equal(text.split('\n').length,5)
  assert.ok(text.length<=3000)
  assert.equal(birthAge('1990-03-03',new Date(2026,2,2)),'35')
  assert.equal(birthAge('1990-03-03',new Date(2026,2,3)),'36')
})
