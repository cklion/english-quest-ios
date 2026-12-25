/* 扩展学习数据：
 *  - extras：每个词库追加的「一词多义 / 同形异音 / 不规则变形」词条（每库 6 条，共 36 条，总词量 876）
 *  - ext：对已有词条的义项升级（多词性/多义项）、词形变化不规则表、搭配、同反义词、词族、词根、用法与辨析
 * 行格式同 bank-*.js：英文|IPA|词性|中文释义|英文例句|例句翻译|搭配
 */
window.WORD_EXTRAS = {
  primary: {
    lines: `
bank|bæŋk|n.|银行；河岸|We walk along the river bank after dinner.|晚饭后我们沿着河岸散步。|river bank / bank account
light|lait|n.|光；灯；adj. 轻的；明亮的|Please turn off the light when you leave.|离开时请关灯。|turn on the light
watch|wɑtʃ|v.|观看；注视；n. 手表|My father gave me a watch for my birthday.|爸爸送了我一块手表作生日礼物。|watch TV
child|tʃaɪld|n.|孩子；儿童|Every child in the class received a small gift.|班里每个孩子都收到了一份小礼物。|a clever child
mouse|maʊs|n.|老鼠；鼠标|The little mouse hides behind the box.|小老鼠躲在箱子后面。|a computer mouse
tooth|tuθ|n.|牙齿|The dentist asked me to brush every tooth carefully.|牙医让我仔细刷每一颗牙。|brush your teeth
`
  },
  junior: {
    lines: `
present|ˈpreznt|n.|礼物；现在；adj. 出席的；现在的|She gave me a beautiful present on my birthday.|她在我生日时送了我一份漂亮的礼物。|a birthday present
record|ˈrekərd|n.|纪录；唱片；v. 记录|She broke the school record in the 100-meter race.|她在百米赛跑中打破了校纪录。|break a record
live|lɪv|v.|居住；生活；adj. 现场直播的|Many birds live near the lake.|许多鸟住在湖边。|live in
use|juz|v.|使用；n. 用途；使用|Can you show me how to use this dictionary?|你能教我怎样用这本词典吗？|make use of
object|ˈɑbdʒɪkt|n.|物体；目标；v. 反对|The strange object in the sky turned out to be a kite.|天上那个奇怪的物体原来是一只风筝。|a flying object
cook|kʊk|v.|做饭；烹饪；n. 厨师|My uncle is a cook in a big restaurant.|我叔叔是一家大饭店的厨师。|cook dinner
`
  },
  senior: {
    lines: `
mean|min|v.|意味着；打算；adj. 刻薄的；吝啬的|What does this new word mean in the sentence?|这个新单词在句中是什么意思？|mean to do sth
date|deɪt|n.|日期；约会；v. 注明日期；约会|Please write the date at the top of your paper.|请在试卷顶部写上日期。|out of date
point|pɔɪnt|n.|要点；分数；观点；v. 指向|The teacher pointed out a small mistake in my essay.|老师指出了我作文中的一个小错误。|point out
state|steɪt|n.|状态；国家；州；v. 陈述；说明|The water is in a solid state after freezing.|水结冰后处于固态。|state clearly
address|ˈædres|n.|地址；演讲；v. 处理；致辞|Please write your name and address on the envelope.|请在信封上写下你的姓名和地址。|email address
figure|ˈfɪɡjər|n.|数字；人物；身材；v. 认为；计算|The sales figure rose sharply last month.|上个月的销售数字急剧上升。|figure out
`
  },
  cet: {
    lines: `
issue|ˈɪʃu|n.|问题；议题；期号；v. 发布；发行|The magazine's latest issue focuses on green cities.|这本杂志最新一期聚焦绿色城市。|a key issue
affect|əˈfekt|v.|影响；感动|Lack of sleep can affect your memory and mood.|睡眠不足会影响记忆力和情绪。|be affected by
effect|ɪˈfekt|n.|影响；效果；作用|The new policy had a positive effect on local schools.|新政策对当地学校产生了积极影响。|have an effect on
novel|ˈnɑvəl|n.|小说；adj. 新奇的；新颖的|Her first novel became a best-seller last year.|她的第一部小说去年成了畅销书。|a novel idea
minute|ˈmɪnɪt|n.|分钟；片刻；adj. 微小的|Please wait a minute; the manager is coming.|请稍等一分钟，经理马上来。|in a minute
scale|skeɪl|n.|规模；比例；刻度；天平|The company has grown rapidly in scale.|这家公司的规模迅速扩大。|on a large scale
`
  },
  ielts: {
    lines: `
trend|trend|n.|趋势；潮流|The chart shows a clear upward trend in online learning.|图表显示了在线学习明显的上升趋势。|a growing trend
impact|ˈɪmpækt|n.|影响；冲击；v. 影响|Tourism has a strong impact on the local economy.|旅游业对当地经济有很大影响。|have an impact on
factor|ˈfæktər|n.|因素；要素|Cost is an important factor when choosing a university.|费用是选择大学时的一个重要因素。|a key factor
growth|ɡroʊθ|n.|增长；成长|The report notes steady growth in city population.|报告指出城市人口稳步增长。|economic growth
rate|reɪt|n.|比率；速度；费用；v. 评价|The birth rate has fallen in many countries.|许多国家的出生率下降了。|at a high rate
source|sɔrs|n.|来源；出处；消息人士|Solar power is a clean source of energy.|太阳能是一种清洁能源。|a source of
`
  },
  toefl: {
    lines: `
matter|ˈmætər|n.|物质；事情；v. 要紧；有重大影响|Water is made of tiny particles of matter.|水由微小的物质粒子构成。|no matter what
current|ˈkɜrənt|adj.|当前的；流通的；n. 水流；电流|Warm ocean current affects the climate of the coast.|暖洋流影响沿海气候。|ocean current
mass|mæs|n.|质量；大量；群众；adj. 大规模的|The mass of the rock was measured in the lab.|岩石的质量在实验室被测量。|a mass of
field|fild|n.|领域；田野；场地|She is a leading expert in the field of ecology.|她是生态学领域的顶尖专家。|in the field of
pressure|ˈpreʃər|n.|压力；压强|Deep-sea animals can survive under great pressure.|深海动物能在巨大压力下生存。|air pressure
core|kɔr|n.|核心；地核；果核；adj. 核心的|The core of the earth is extremely hot.|地核温度极高。|the core of
`
  }
};

window.WORD_EXT = {
  primary: {
    close: { senses: [
      { pos: 'v.', zh: '关上；关闭', ipa: 'kloʊz', ex: 'Please close the door quietly.', exZh: '请轻轻把门关上。', core: true, pron: 0 },
      { pos: 'adj.', zh: '近的；亲密的', ipa: 'kloʊs', ex: 'Our school is close to the park.', exZh: '我们学校离公园很近。', core: false, pron: 1 }
    ], collocations: ['close the door', 'a close friend'], synonyms: ['shut', 'near'], antonyms: ['open', 'far'], family: ['closed adj. 关闭的', 'closely adv. 紧密地'], root: '同形异音：动词 /kloʊz/，形容词 /kloʊs/。', usage: 'close to 表示“离……很近”；be close to sb 还可表示“与某人关系亲密”。', confusable: 'close 与 shut 都表示“关”，close 更正式、通用。' },
    clean: { senses: [
      { pos: 'v.', zh: '打扫；弄干净', ex: 'I clean my desk every Sunday.', exZh: '我每个星期天打扫书桌。', core: true },
      { pos: 'adj.', zh: '干净的；清洁的', ex: 'The classroom is bright and clean.', exZh: '教室明亮又干净。', core: false }
    ], collocations: ['clean the room', 'clean water'], synonyms: ['tidy'], antonyms: ['dirty'], family: ['cleaner n. 清洁工', 'cleanliness n. 清洁'] },
    book: { senses: [
      { pos: 'n.', zh: '书；书本', ex: 'This book has many colorful pictures.', exZh: '这本书有很多彩色插图。', core: true },
      { pos: 'v.', zh: '预订', ex: 'We should book the hotel rooms early.', exZh: '我们应该早点预订酒店房间。', core: false }
    ], collocations: ['read a book', 'book a ticket'], synonyms: ['reserve'], family: ['bookshop n. 书店', 'booking n. 预订'] },
    spring: { senses: [
      { pos: 'n.', zh: '春天', ex: 'Many flowers come out in spring.', exZh: '春天许多花开了。', core: true },
      { pos: 'n.', zh: '泉水；泉', ex: 'The spring water in the mountain is cool and sweet.', exZh: '山里的泉水清凉甘甜。', core: false },
      { pos: 'n.', zh: '弹簧', ex: 'The toy car runs with a small spring.', exZh: '这辆玩具车靠一个小弹簧跑动。', core: false }
    ], collocations: ['in spring', 'hot spring'], synonyms: ['fountain'], family: ['springtime n. 春季'] },
    water: { senses: [
      { pos: 'n.', zh: '水', ex: 'Please drink more water after running.', exZh: '跑步后请多喝水。', core: true },
      { pos: 'v.', zh: '浇水；给……浇水', ex: 'She waters the flowers every morning.', exZh: '她每天早上给花浇水。', core: false }
    ], collocations: ['drink water', 'water the flowers'] },
    run: { senses: [
      { pos: 'v.', zh: '跑；奔跑', ex: 'I run in the park every Saturday.', exZh: '我每周六在公园跑步。', core: true },
      { pos: 'v.', zh: '经营；管理', ex: 'My aunt runs a small bakery near the station.', exZh: '我姑姑在车站附近经营一家小面包店。', core: false }
    ], collocations: ['run fast', 'run a shop'], synonyms: ['jog', 'manage'], family: ['runner n. 跑步者', 'running n. 跑步'] },
    play: { senses: [
      { pos: 'v.', zh: '玩；踢（球）', ex: 'The boys play football after school.', exZh: '男孩们放学后踢足球。', core: true },
      { pos: 'v.', zh: '演奏；弹奏', ex: 'She can play the piano very well.', exZh: '她钢琴弹得很好。', core: false },
      { pos: 'n.', zh: '戏剧；话剧', ex: 'The class put on a short play for the parents.', exZh: '全班为家长演了一出短剧。', core: false }
    ], collocations: ['play games', 'play the piano', 'a short play'], synonyms: ['perform'], antonyms: ['work'], family: ['player n. 运动员', 'playground n. 操场'] }
  },
  junior: {
    dream: { senses: [
      { pos: 'n.', zh: '梦想；梦', ex: 'Her dream is to become a doctor.', exZh: '她的梦想是成为一名医生。', core: true },
      { pos: 'v.', zh: '做梦；梦想', ex: 'Many children dream of traveling in space.', exZh: '许多孩子梦想去太空旅行。', core: false }
    ], collocations: ['realize one\'s dream', 'dream of'], family: ['dreamer n. 梦想家', 'dreamy adj. 梦幻的'] },
    change: { senses: [
      { pos: 'v.', zh: '改变；变化', ex: 'The city has changed a lot in recent years.', exZh: '近年来这座城市变化很大。', core: true },
      { pos: 'n.', zh: '变化；零钱', ex: 'Keep the change, please.', exZh: '零钱不用找了。', core: false }
    ], collocations: ['change one\'s mind', 'small change'], synonyms: ['alter', 'shift'], family: ['changeable adj. 易变的'] },
    practice: { senses: [
      { pos: 'v.', zh: '练习', ex: 'I practice speaking English every day.', exZh: '我每天练习说英语。', core: true },
      { pos: 'n.', zh: '练习；惯例', ex: 'Daily practice is the key to good pronunciation.', exZh: '每天练习是好发音的关键。', core: false }
    ], collocations: ['practice doing sth', 'daily practice'], confusable: 'practice（美式）作名词和动词；英式拼写：名词 practice，动词 practise。' },
    experience: { senses: [
      { pos: 'n.', zh: '经历；经验', ex: 'The trip to the farm was a wonderful experience.', exZh: '那次农场之旅是一次美妙的经历。', core: true },
      { pos: 'v.', zh: '经历；体验', ex: 'Students can experience farm life during the holiday.', exZh: '学生们假期可以体验农场生活。', core: false }
    ], collocations: ['work experience', 'experience life'], family: ['experienced adj. 有经验的'] },
    hope: { senses: [
      { pos: 'v.', zh: '希望', ex: 'I hope you can come to my birthday party.', exZh: '我希望你能来参加我的生日派对。', core: true },
      { pos: 'n.', zh: '希望；期望', ex: 'Never lose hope when things get difficult.', exZh: '遇到困难时永远不要失去希望。', core: false }
    ], collocations: ['hope to do sth', 'lose hope'], synonyms: ['wish', 'expect'], antonyms: ['despair'], family: ['hopeful adj. 充满希望的', 'hopeless adj. 绝望的'] },
    support: { senses: [
      { pos: 'v.', zh: '支持；支撑', ex: 'My friends always support my decisions.', exZh: '我的朋友们总是支持我的决定。', core: true },
      { pos: 'n.', zh: '支持；支撑物', ex: 'Thank you for your support during the hard time.', exZh: '感谢你在困难时期给予的支持。', core: false }
    ], collocations: ['support each other', 'in support of'], synonyms: ['back', 'help'], antonyms: ['oppose'], family: ['supporter n. 支持者', 'supportive adj. 支持的'] }
  },
  senior: {
    conduct: { senses: [
      { pos: 'v.', zh: '进行；实施（实验、调查等）', ipa: 'kənˈdʌkt', ex: 'Students conduct experiments in the science lab.', exZh: '学生们在科学实验室做实验。', core: true, pron: 0 },
      { pos: 'n.', zh: '行为；举止', ipa: 'ˈkɑndʌkt', ex: 'Good conduct is expected in every classroom.', exZh: '每间教室都要求良好的行为举止。', core: false, pron: 1 }
    ], collocations: ['conduct a survey', 'code of conduct'], synonyms: ['carry out', 'behavior'], family: ['conductor n. 指挥；导体'] }
  },
  cet: {
    affect: { collocations: ['be affected by', 'affect the result'], usage: 'affect 是动词“影响”；effect 是名词“影响、效果”：have an effect on。', root: 'af-（向）+ fect（做）→ 对……起作用 → 影响。' },
    effect: { collocations: ['have an effect on', 'side effect'], usage: 'effect 常作名词；作动词时意为“实现、促成”（正式）。' },
    issue: { family: ['issue v./n. 发行；议题'] },
    novel: { root: 'nov-（新）→ novel 最初指“新奇的”，后指“小说”。', family: ['novelty n. 新奇', 'novelist n. 小说家'] },
    minute: { usage: '作名词读 /ˈmɪnɪt/，作形容词“微小的”读 /maɪˈnut/（同形异音）。', synonyms: ['tiny'], antonyms: ['huge'] },
    scale: { collocations: ['on a large scale', 'scale up'], usage: 'scale 作名词有“规模、比例、刻度、天平”等义，语境决定含义。' },
    assimilate: null
  },
  ielts: {
    trend: { collocations: ['a growing trend', 'show a trend'], synonyms: ['tendency'], family: ['trendy adj. 时髦的'] },
    impact: { collocations: ['have an impact on', 'environmental impact'], synonyms: ['influence', 'effect'], usage: '作名词读 /ˈɪmpækt/，作动词读 /ɪmˈpækt/ 或 /ˈɪmpækt/，美式常两读皆可。' },
    factor: { collocations: ['a key factor', 'contributing factor'], synonyms: ['element'] },
    growth: { root: 'grow（生长）+ -th（名词后缀）→ 成长、增长。', family: ['grow v. 生长', 'growing adj. 增长的'] },
    rate: { collocations: ['at a high rate', 'birth rate'], synonyms: ['speed', 'ratio'], usage: 'rate 作名词指“比率、速度”；作动词意为“评价、评级”（rate A as B）。' },
    source: { collocations: ['a source of energy', 'source material'], synonyms: ['origin'], antonyms: ['destination'], root: '同源词：resource n. 资源（re- 反复 + source 源泉）。' }
  },
  toefl: {
    matter: { collocations: ['no matter what', 'organic matter'], usage: 'matter 作名词指“物质、事情”；作动词表示“要紧”，常用于 It doesn\'t matter. 和 What matters is...。', synonyms: ['substance', 'affair'], antonyms: ['spirit'], family: ['material n. 材料 adj. 物质的'] },
    current: { collocations: ['ocean current', 'electric current', 'current affairs'], synonyms: ['present', 'flow'], antonyms: ['outdated'], family: ['currently adv. 目前', 'currency n. 货币'], usage: 'current 作形容词“当前的”；作名词可指“水流、气流、电流、潮流”。' },
    mass: { collocations: ['a mass of', 'mass production', 'body mass'], synonyms: ['amount', 'crowd'], family: ['massive adj. 巨大的', 'massively adv. 大量地'], usage: 'mass 作物理术语指“质量”（不可数）；a mass of 表示“大量”。' },
    field: { collocations: ['in the field of', 'field research', 'magnetic field'], synonyms: ['area', 'domain'], usage: 'field 由“田野”引申为“领域、场地、实地（fieldwork）”。' },
    pressure: { collocations: ['air pressure', 'under pressure', 'peer pressure'], synonyms: ['stress', 'force'], family: ['press v. 按；压 n. 新闻界', 'pressurize v. 加压'], root: 'press（压）+ -ure（名词后缀）→ 压力。' },
    core: { collocations: ['the core of', 'core subject', 'core value'], synonyms: ['center', 'heart'], antonyms: ['surface'], family: ['core adj. 核心的'] }
  }
};

// 高频核心词的扩展学习补充（搭配 / 同反义词 / 词族 / 记忆提示），不覆盖义项
window.WORD_EXT.more = {
  primary: {
    happy: { synonyms: ['glad', 'joyful'], antonyms: ['sad', 'unhappy'], family: ['happiness n. 快乐', 'happily adv. 快乐地'], collocations: ['a happy family', 'be happy about'] },
    good: { synonyms: ['fine', 'nice'], antonyms: ['bad'], family: ['better adj. 更好的', 'best adj. 最好的', 'goodness n. 善良'], usage: 'be good at 擅长；be good for 对……有益；be good to 对……友好。' },
    big: { synonyms: ['large', 'huge'], antonyms: ['small', 'tiny'], family: ['bigger adj. 更大的', 'biggest adj. 最大的'] },
    small: { synonyms: ['little', 'tiny'], antonyms: ['big', 'large'] },
    friend: { synonyms: ['pal', 'buddy'], antonyms: ['enemy'], family: ['friendly adj. 友好的', 'friendship n. 友谊'], collocations: ['make friends', 'a close friend'] },
    family: { family: ['familiar adj. 熟悉的（同源：family → familiar）'], collocations: ['family photo', 'family member'] },
    run: { family: ['runner n. 跑步者', 'running n. 跑步'] },
    read: { forms: [{ label: '第三人称单数', value: 'reads', rule: '规则 +s' }, { label: '过去式', value: 'read', rule: '不规则：拼写不变，读音变为 /red/' }, { label: '过去分词', value: 'read', rule: '不规则：拼写不变，读音 /red/' }, { label: '现在分词', value: 'reading', rule: '规则 +ing' }], family: ['reader n. 读者', 'reading n. 阅读'] }
  },
  junior: {
    important: { synonyms: ['significant', 'key'], antonyms: ['unimportant', 'minor'], family: ['importance n. 重要性', 'importantly adv. 重要地'], collocations: ['be important to', 'play an important role'] },
    improve: { synonyms: ['better', 'enhance'], antonyms: ['worsen'], family: ['improvement n. 改进', 'improved adj. 改良的'], collocations: ['improve one\'s English', 'improve skills'] },
    decide: { synonyms: ['determine', 'choose'], family: ['decision n. 决定', 'decisive adj. 果断的'], collocations: ['decide to do sth', 'make a decision'] },
    protect: { synonyms: ['guard', 'defend'], antonyms: ['harm', 'damage'], family: ['protection n. 保护', 'protective adj. 保护的'], collocations: ['protect...from...', 'protect the environment'] },
    environment: { synonyms: ['surroundings'], family: ['environmental adj. 环境的', 'environmentally adv. 环保地'], root: 'en-（使）+ environ（包围）+ -ment → 周围的环境。', collocations: ['protect the environment', 'a healthy environment'] },
    honest: { synonyms: ['truthful', 'sincere'], antonyms: ['dishonest'], family: ['honesty n. 诚实', 'honestly adv. 诚实地'] }
  },
  senior: {
    achieve: { synonyms: ['accomplish', 'attain'], antonyms: ['fail'], family: ['achievement n. 成就', 'achievable adj. 可实现的'], collocations: ['achieve a goal', 'achieve success'] },
    advantage: { synonyms: ['benefit', 'strength'], antonyms: ['disadvantage'], family: ['advantageous adj. 有利的'], collocations: ['take advantage of', 'have an advantage over'] },
    challenge: { synonyms: ['difficulty', 'test'], family: ['challenging adj. 有挑战性的'], collocations: ['face a challenge', 'meet the challenge'] },
    contribute: { synonyms: ['donate', 'add'], family: ['contribution n. 贡献', 'contributor n. 贡献者'], collocations: ['contribute to', 'make a contribution'], root: 'con-（共同）+ tribute（给予）→ 共同给予 → 贡献。' },
    efficient: { synonyms: ['effective', 'productive'], antonyms: ['inefficient'], family: ['efficiency n. 效率', 'efficiently adv. 高效地'], confusable: 'efficient 强调“效率高、不浪费时间”；effective 强调“有效果、达到目的”。' },
    significant: { synonyms: ['important', 'major'], antonyms: ['insignificant', 'minor'], family: ['significance n. 重要性', 'significantly adv. 显著地'], root: 'sign（标记）+ -ific（使……的）→ 值得标记的 → 重要的。' }
  },
  cet: {
    abandon: { synonyms: ['give up', 'desert'], antonyms: ['keep', 'continue'], family: ['abandonment n. 放弃'] },
    absorb: { synonyms: ['take in', 'soak up'], family: ['absorption n. 吸收', 'absorbed adj. 全神贯注的'], collocations: ['be absorbed in', 'absorb water'] },
    advantage: { collocations: ['take advantage of', 'competitive advantage'] },
    analyze: { synonyms: ['examine', 'study'], family: ['analysis n. 分析', 'analyst n. 分析师', 'analytical adj. 分析的'], collocations: ['analyze data', 'analyze the causes'] },
    approach: { synonyms: ['method', 'way'], family: ['approachable adj. 平易近人的'], collocations: ['an approach to', 'a new approach'] },
    benefit: { synonyms: ['advantage', 'profit'], antonyms: ['harm'], family: ['beneficial adj. 有益的', 'beneficiary n. 受益人'], collocations: ['benefit from', 'for the benefit of'] },
    complex: { synonyms: ['complicated'], antonyms: ['simple'], family: ['complexity n. 复杂性'], collocations: ['a complex problem'] },
    concept: { synonyms: ['idea', 'notion'], family: ['conceptual adj. 概念上的'], collocations: ['the concept of', 'a basic concept'] },
    crucial: { synonyms: ['vital', 'essential'], antonyms: ['minor'], family: ['crucially adv. 关键地'], collocations: ['play a crucial role', 'be crucial to'] },
    demonstrate: { synonyms: ['show', 'prove'], family: ['demonstration n. 演示；示威'], collocations: ['demonstrate that', 'demonstrate how to'] },
    essential: { synonyms: ['vital', 'necessary'], antonyms: ['optional'], family: ['essentially adv. 本质上', 'essence n. 本质'], collocations: ['be essential to/for'] },
    establish: { synonyms: ['found', 'set up'], family: ['establishment n. 建立；机构'], collocations: ['establish a system', 'establish contact'] },
    evaluate: { synonyms: ['assess', 'judge'], family: ['evaluation n. 评价'], collocations: ['evaluate the result'] },
    expand: { synonyms: ['enlarge', 'extend'], antonyms: ['shrink', 'reduce'], family: ['expansion n. 扩张', 'expansive adj. 广阔的'], collocations: ['expand one\'s horizons'] },
    flexible: { synonyms: ['adaptable'], antonyms: ['rigid', 'fixed'], family: ['flexibility n. 灵活性'], collocations: ['flexible working hours'] },
    generate: { synonyms: ['produce', 'create'], family: ['generation n. 一代；产生', 'generator n. 发电机'], collocations: ['generate electricity', 'generate ideas'] },
    identify: { synonyms: ['recognize', 'spot'], family: ['identification n. 识别；身份证明', 'identity n. 身份'], collocations: ['identify with', 'identify the problem'] },
    influence: { synonyms: ['impact', 'affect'], family: ['influential adj. 有影响力的'], collocations: ['have an influence on', 'under the influence of'] },
    maintain: { synonyms: ['keep', 'preserve'], family: ['maintenance n. 维护', 'maintainable adj. 可维护的'], collocations: ['maintain a balance', 'maintain contact'] },
    motivate: { synonyms: ['inspire', 'encourage'], family: ['motivation n. 动机', 'motivated adj. 有动力的'], collocations: ['motivate sb to do sth'] },
    negative: { synonyms: ['harmful', 'unfavorable'], antonyms: ['positive'], family: ['negatively adv. 负面地', 'neglect v. 忽视（形近）'], collocations: ['negative effect', 'negative attitude'] },
    opportunity: { synonyms: ['chance'], family: ['opportune adj. 恰好的'], collocations: ['take the opportunity', 'a golden opportunity'] },
    participate: { synonyms: ['take part in', 'join'], family: ['participation n. 参与', 'participant n. 参与者'], collocations: ['participate in'] },
    reduce: { synonyms: ['decrease', 'cut'], antonyms: ['increase', 'raise'], family: ['reduction n. 减少'], collocations: ['reduce pollution', 'reduce the risk'] },
    reflect: { synonyms: ['mirror', 'show'], family: ['reflection n. 反射；反思', 'reflective adj. 反思的'], collocations: ['reflect on', 'reflect the truth'] },
    sustainable: { synonyms: ['green', 'eco-friendly'], antonyms: ['unsustainable'], family: ['sustain v. 维持', 'sustainability n. 可持续性'], collocations: ['sustainable development'] }
  },
  ielts: {
    abundant: { synonyms: ['plentiful', 'rich'], antonyms: ['scarce'], family: ['abundance n. 丰富'], collocations: ['be abundant in'] },
    beneficial: { synonyms: ['helpful', 'advantageous'], antonyms: ['harmful'], family: ['benefit n./v. 益处；受益'], collocations: ['be beneficial to'] },
    conservation: { synonyms: ['protection', 'preservation'], family: ['conserve v. 保护；节约', 'conservationist n. 环保人士'], collocations: ['energy conservation', 'wildlife conservation'] },
    consumption: { synonyms: ['use', 'intake'], antonyms: ['production'], family: ['consume v. 消耗', 'consumer n. 消费者'], collocations: ['energy consumption', 'domestic consumption'] },
    controversial: { synonyms: ['debatable', 'contentious'], family: ['controversy n. 争议'], collocations: ['a controversial issue'] },
    correlation: { synonyms: ['link', 'connection'], family: ['correlate v. 相关联', 'correlated adj. 相关的'], collocations: ['a correlation between', 'positive correlation'] },
    diversity: { synonyms: ['variety'], family: ['diverse adj. 多样的', 'diversify v. 使多样化'] },
    expenditure: { synonyms: ['spending', 'expense'], antonyms: ['income', 'revenue'], family: ['expend v. 花费'], collocations: ['public expenditure', 'government expenditure'] },
    mitigate: { synonyms: ['reduce', 'ease'], antonyms: ['worsen', 'exacerbate'], family: ['mitigation n. 缓解'], collocations: ['mitigate the effects of'] },
    prevalent: { synonyms: ['widespread', 'common'], antonyms: ['rare'], family: ['prevalence n. 普遍'], collocations: ['be prevalent among'] },
    rural: { synonyms: ['countryside'], antonyms: ['urban'], family: ['rural area'], collocations: ['rural areas', 'rural life'] },
    worsen: null
  },
  toefl: {
    adapt: null,
    abundant: null,
    accumulate: { synonyms: ['gather', 'collect'], family: ['accumulation n. 积累', 'cumulative adj. 累积的'], collocations: ['accumulate knowledge'] },
    adjacent: null,
    alter: null,
    ancestor: null,
    arbitrary: { synonyms: ['random', 'unreasonable'], antonyms: ['reasonable'], family: ['arbitrarily adv. 武断地'], collocations: ['an arbitrary decision'] },
    assess: { synonyms: ['evaluate', 'judge'], family: ['assessment n. 评估'], collocations: ['assess the impact'] },
    assume: { synonyms: ['suppose', 'presume'], family: ['assumption n. 假设'], collocations: ['assume that', 'assume responsibility'] },
    comprise: { synonyms: ['consist of', 'constitute'], family: ['comprised adj. 由……组成'], collocations: ['be comprised of'] },
    constitute: { synonyms: ['form', 'make up'], family: ['constitution n. 宪法；构成'], collocations: ['constitute a threat'] },
    derive: { synonyms: ['originate', 'obtain'], family: ['derivation n. 起源；派生', 'derivative n. 派生词'], collocations: ['derive from', 'derive pleasure from'] },
    evolve: { synonyms: ['develop', 'change'], family: ['evolution n. 进化', 'evolutionary adj. 进化的'], collocations: ['evolve from', 'evolve into'] },
    hypothesis: { synonyms: ['theory', 'assumption'], family: ['hypothesize v. 假设', 'hypothetical adj. 假设的'], collocations: ['test a hypothesis'] },
    interpret: { synonyms: ['explain', 'understand'], family: ['interpretation n. 解释', 'interpreter n. 口译员'], collocations: ['interpret data'] },
    nutrient: { synonyms: ['nourishment'], family: ['nutritious adj. 有营养的', 'nutrition n. 营养'], collocations: ['essential nutrients'] },
    organism: { synonyms: ['living thing'], family: ['organic adj. 有机的', 'organ n. 器官'], collocations: ['a living organism'] },
    phenomenon: { synonyms: ['occurrence', 'event'], family: ['phenomenal adj. 非凡的', 'phenomena n. 现象（复数）'], collocations: ['a natural phenomenon'] },
    predator: { synonyms: ['hunter'], antonyms: ['prey'], family: ['predatory adj. 捕食性的', 'prey n. 猎物'], collocations: ['natural predator'] },
    sediment: { synonyms: ['deposit'], family: ['sedimentary adj. 沉积的'], collocations: ['sediment layers'] },
    species: { forms: [{ label: '复数', value: 'species', rule: '单复数同形' }], family: ['specimen n. 标本'], collocations: ['endangered species'] },
    thrive: { synonyms: ['flourish', 'prosper'], antonyms: ['decline'], family: ['thriving adj. 繁荣的'], collocations: ['thrive on'] }
  }
};
