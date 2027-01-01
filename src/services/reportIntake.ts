// The label is a consultation topic, never a diagnosis. Keep stable keys
// for analytics, and send the selected topic in the language of the visit.
export const reportTopics = [
  ['joints','关节与骨科','Joints and orthopaedics',[
    ['end_stage_hip_oa','终末期髋骨关节炎','End-stage hip osteoarthritis'],
    ['knee_osteoarthritis','膝骨关节炎','Knee osteoarthritis'],
    ['rheumatoid_arthritis','类风湿关节炎','Rheumatoid arthritis'],
    ['femoral_head_necrosis','股骨头坏死','Avascular necrosis of the femoral head'],
    ['hip_dysplasia','发育性髋关节发育不良','Developmental dysplasia of the hip'],
    ['traumatic_arthritis','创伤性关节炎','Post-traumatic arthritis'],
    ['hip_replacement','全髋关节置换','Total hip replacement'],
    ['knee_replacement','全膝关节置换','Total knee replacement'],
  ]],
  ['spine','脊柱','Spine',[
    ['disc_herniation','腰椎间盘突出','Lumbar disc herniation'],
    ['spinal_stenosis','椎管狭窄','Spinal stenosis'],
    ['lumbar_spondylolisthesis','腰椎滑脱','Spondylolisthesis'],
    ['spine_degeneration','脊柱退变','Spinal degeneration'],
    ['cervical_spondylosis','颈椎病','Cervical spondylosis'],
    ['endoscopic_decompression','椎间孔镜微创减压','Endoscopic transforaminal decompression'],
    ['lumbar_fusion','腰椎融合','Lumbar fusion'],
  ]],
  ['blood','血液疾病与细胞治疗','Blood cancers and cell therapy',[
    ['dlbcl','复发难治弥漫大B细胞淋巴瘤','Relapsed or refractory diffuse large B-cell lymphoma'],
    ['pmbcl','原发纵隔大B细胞淋巴瘤','Primary mediastinal large B-cell lymphoma'],
    ['hgbl','高级别B细胞淋巴瘤','High-grade B-cell lymphoma'],
    ['transformed_fl','滤泡性淋巴瘤转化','Transformed follicular lymphoma'],
    ['b_all','B细胞急性淋巴细胞白血病','B-cell acute lymphoblastic leukemia'],
    ['myeloma','多发性骨髓瘤','Multiple myeloma'],
    ['mantle_cell','套细胞淋巴瘤','Mantle cell lymphoma'],
    ['t_cell','T细胞恶性肿瘤','T-cell malignancy'],
    ['cart','CAR-T细胞治疗','CAR-T cell therapy'],
  ]],
  ['cancer','肿瘤与放疗','Cancer and radiation therapy',[
    ['nasopharyngeal_cancer','鼻咽癌','Nasopharyngeal cancer'],
    ['head_neck','头颈部肿瘤','Head and neck cancer'],
    ['oropharynx','口咽癌','Oropharyngeal cancer'],
    ['prostate','前列腺癌','Prostate cancer'],
    ['breast_cancer','乳腺癌','Breast cancer'],
    ['nsclc','非小细胞肺癌','Non-small cell lung cancer'],
    ['sclc','小细胞肺癌','Small cell lung cancer'],
    ['pancreatic_cancer','胰腺癌','Pancreatic cancer'],
    ['liver_cancer','肝癌','Liver cancer'],
    ['oesophagus','食管癌','Esophageal cancer'],
    ['rectum','直肠癌','Rectal cancer'],
    ['cervix','宫颈癌','Cervical cancer'],
    ['skull_base_chordoma','颅底脊索瘤','Skull base chordoma'],
    ['chondrosarcoma','软骨肉瘤','Chondrosarcoma'],
    ['meningioma','脑膜瘤','Meningioma'],
    ['glioma','胶质瘤','Glioma'],
    ['childhood_cancer','儿童肿瘤','Pediatric cancer'],
    ['proton_therapy','质子治疗','Proton therapy'],
    ['ion_therapy','重离子治疗','Carbon ion therapy'],
  ]],
  ['teeth','种植牙','Dental implants',[
    ['single_implant','单颗种植牙','Single dental implant'],
    ['lower_all_on_4','下颌All-on-4','Lower arch All-on-4'],
    ['lower_all_on_6','下颌All-on-6','Lower arch All-on-6'],
  ]],
] as const
export const topics = new Map<string, readonly string[]>(reportTopics.flatMap(group =>
  group[3].map(row=>[row[0], row] as const)))
export const topicPurpose = (id:string) =>
  ['single_implant','lower_all_on_4','lower_all_on_6'].includes(id) ? 'dental' :
    ['nsclc','sclc'].includes(id) ? 'lung_cancer' : id
export const birthAge = (dob:string,today=new Date())=>{
  const date=new Date(dob+'T00:00:00')
  if(Number.isNaN(date.valueOf()) || date>today)return ''
  const age=today.getFullYear()-date.getFullYear()-
    Number(today.getMonth()<date.getMonth() || today.getMonth()===date.getMonth() && today.getDate()<date.getDate())
  return String(age)
}
export function intakeSummary(purpose:string,history:string,extra:Record<string,string>,zh:boolean) {
  const topic=topics.get(purpose)?.[zh?1:2]
  // Keep the patient's narrative intact. Carry the label only when it is
  // the entire question or the API key is broader than the chosen service.
  const includeTopic=topic && (!history.trim() || topicPurpose(purpose)!==purpose)
  const facts=[
    includeTopic && !history.toLowerCase().includes(topic.toLowerCase()) ? (zh?'咨询方向为':'Consultation topic – ')+topic : '',
    extra.age && (zh?'年龄 '+extra.age+' 岁':'Age '+extra.age),
    extra.stage && (zh?'自述分期 ':'Reported stage ')+extra.stage,
    extra.pathology && (zh?'病理与检测 ':'Pathology and markers – ')+extra.pathology,
    extra.therapy && (zh?'已有治疗 ':'Treatment history – ')+extra.therapy,
    history.trim(),
  ]
  return facts.filter(Boolean).join('\n')
}
