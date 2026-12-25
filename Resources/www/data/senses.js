/* 额外多义项（一词多义 / 多词性 / 同形异音）：与 extended.js 的搭配、词族等信息合并。
 * 每条义项：pos 词性；zh 释义；ex/exZh 例句；core 是否核心义；ipa/pron 用于同形异音（不同读音对应不同音频文件）。
 */
(function () {
  const S = {
    primary: {
      bank: { senses: [
        { pos: 'n.', zh: '银行', ipa: 'bæŋk', ex: 'She saves money in the bank every month.', exZh: '她每个月把钱存进银行。', core: true },
        { pos: 'n.', zh: '河岸；堤岸', ex: 'We walk along the river bank after dinner.', exZh: '晚饭后我们沿着河岸散步。', core: false },
        { pos: 'v.', zh: '把……存入银行', ex: 'He banks half of his salary every month.', exZh: '他每月把一半工资存入银行。', core: false }
      ], collocations: ['bank account', 'river bank'], synonyms: ['shore'], family: ['banker n. 银行家', 'banking n. 银行业'], root: '本义“堤岸/长凳”，后引申为“银行”。' },
      light: { senses: [
        { pos: 'n.', zh: '光；光线；灯', ex: 'Please turn off the light when you leave.', exZh: '离开时请关灯。', core: true },
        { pos: 'adj.', zh: '轻的', ex: 'This bag is light enough for a child to carry.', exZh: '这个包很轻，小孩子也拎得动。', core: false },
        { pos: 'adj.', zh: '明亮的；浅色的', ex: 'The room is light and warm in the morning.', exZh: '早晨这个房间明亮又温暖。', core: false }
      ], collocations: ['turn on the light', 'light blue'], synonyms: ['bright'], antonyms: ['dark', 'heavy'], family: ['lighten v. 减轻；照亮', 'lightly adv. 轻轻地'], root: '名词“光”与形容词“轻的”同形异义（不同词源）。' },
      watch: { senses: [
        { pos: 'v.', zh: '观看；注视；照看', ex: 'We watch the sunset on the beach.', exZh: '我们在海滩上看日落。', core: true },
        { pos: 'n.', zh: '手表', ex: 'My father gave me a watch for my birthday.', exZh: '爸爸送了我一块手表作生日礼物。', core: false }
      ], collocations: ['watch TV', 'watch out'], synonyms: ['observe', 'look at'], family: ['watcher n. 观察者', 'watchful adj. 警惕的'] }
    },
    junior: {
      present: { senses: [
        { pos: 'n.', zh: '礼物', ipa: 'ˈpreznt', ex: 'She gave me a beautiful present on my birthday.', exZh: '她在我生日时送了我一份漂亮的礼物。', core: true, pron: 0 },
        { pos: 'adj.', zh: '出席的；到场的', ipa: 'ˈpreznt', ex: 'All the students were present at the meeting.', exZh: '所有学生都出席了会议。', core: false, pron: 0 },
        { pos: 'adj.', zh: '现在的；当前的', ipa: 'ˈpreznt', ex: 'We should enjoy the present moment.', exZh: '我们应该享受当下。', core: false, pron: 0 },
        { pos: 'v.', zh: '呈现；颁发；介绍', ipa: 'prɪˈzent', ex: 'The headmaster will present the prizes to the winners.', exZh: '校长将为获奖者颁奖。', core: false, pron: 1 }
      ], collocations: ['birthday present', 'be present at', 'present a plan'], synonyms: ['gift', 'current'], antonyms: ['absent', 'past'], family: ['presentation n. 展示；颁发', 'presenter n. 主持人'], root: 'pre-（在前）+ sent（存在）→ 在面前的 → 出席的/现在的/礼物。', usage: '同形异音：名词/形容词读 /ˈpreznt/，动词“呈现、颁发”读 /prɪˈzent/。' },
      record: { senses: [
        { pos: 'n.', zh: '纪录；唱片', ipa: 'ˈrekərd', ex: 'She broke the school record in the 100-meter race.', exZh: '她在百米赛跑中打破了校纪录。', core: true, pron: 0 },
        { pos: 'v.', zh: '记录；录制', ipa: 'rɪˈkɔrd', ex: 'The teacher asked us to record our reading every day.', exZh: '老师让我们每天录下自己的朗读。', core: false, pron: 1 }
      ], collocations: ['break a record', 'record a video'], synonyms: ['document'], family: ['recorder n. 录音机', 'recording n. 录音'], usage: '同形异音：名词读 /ˈrekərd/，动词读 /rɪˈkɔrd/。' },
      live: { senses: [
        { pos: 'v.', zh: '居住；生活', ipa: 'lɪv', ex: 'Many birds live near the lake.', exZh: '许多鸟住在湖边。', core: true, pron: 0 },
        { pos: 'adj.', zh: '现场直播的；活的', ipa: 'laɪv', ex: 'Millions of people watched the live football match.', exZh: '数百万人观看了这场足球直播。', core: false, pron: 1 }
      ], collocations: ['live in', 'live on'], synonyms: ['reside', 'dwell'], family: ['lively adj. 活泼的', 'living adj. 活着的 n. 生计'], usage: '同形异音：动词读 /lɪv/，形容词“现场直播的”读 /laɪv/。' },
      use: { senses: [
        { pos: 'v.', zh: '使用；利用', ipa: 'juz', ex: 'Can you show me how to use this dictionary?', exZh: '你能教我怎样用这本词典吗？', core: true, pron: 0 },
        { pos: 'n.', zh: '使用；用途；用处', ipa: 'jus', ex: 'This old box still has many uses at home.', exZh: '这个旧箱子在家里还有不少用处。', core: false, pron: 1 }
      ], collocations: ['make use of', 'used to'], synonyms: ['employ', 'apply'], antonyms: ['waste'], family: ['useful adj. 有用的', 'useless adj. 无用的', 'user n. 用户'], usage: '同形异音：动词读 /juz/，名词读 /jus/。' },
      object: { senses: [
        { pos: 'n.', zh: '物体；物品', ipa: 'ˈɑbdʒɪkt', ex: 'The strange object in the sky turned out to be a kite.', exZh: '天上那个奇怪的物体原来是一只风筝。', core: true, pron: 0 },
        { pos: 'n.', zh: '目标；宾语', ipa: 'ˈɑbdʒɪkt', ex: 'The object of the game is to score more points.', exZh: '这个游戏的目标是得更多分。', core: false, pron: 0 },
        { pos: 'v.', zh: '反对；不赞成', ipa: 'əbˈdʒekt', ex: 'Many parents object to children playing games too late.', exZh: '许多家长反对孩子太晚玩游戏。', core: false, pron: 1 }
      ], collocations: ['a flying object', 'object to'], synonyms: ['thing', 'oppose'], antonyms: ['agree'], family: ['objective n. 目标 adj. 客观的', 'objection n. 反对'], usage: '同形异音：名词读 /ˈɑbdʒɪkt/，动词“反对”读 /əbˈdʒekt/（object to doing sth）。' },
      cook: { senses: [
        { pos: 'v.', zh: '做饭；烹饪', ex: 'Dad cooks beef noodle soup on Sundays.', exZh: '爸爸周日做牛肉面汤。', core: true },
        { pos: 'n.', zh: '厨师；炊事员', ex: 'My uncle is a cook in a big restaurant.', exZh: '我叔叔是一家大饭店的厨师。', core: false }
      ], collocations: ['cook dinner', 'a good cook'], synonyms: ['chef'], family: ['cooker n. 厨具', 'cooking n. 烹饪'] }
    },
    senior: {
      mean: { senses: [
        { pos: 'v.', zh: '意味着；意思是', ex: 'What does this new word mean in the sentence?', exZh: '这个新单词在句中是什么意思？', core: true },
        { pos: 'v.', zh: '打算；意欲', ex: 'I didn\'t mean to hurt your feelings.', exZh: '我不是有意伤害你的感情。', core: false },
        { pos: 'adj.', zh: '刻薄的；吝啬的', ex: 'It is mean to laugh at others\' mistakes.', exZh: '嘲笑别人的错误是很刻薄的。', core: false }
      ], collocations: ['mean to do sth', 'mean doing sth', 'by no means'], synonyms: ['signify', 'intend', 'unkind'], antonyms: ['kind'], family: ['meaning n. 意思', 'meaningful adj. 有意义的', 'means n. 方法；手段'], usage: 'mean to do 打算做；mean doing 意味着做；means 单复数同形。' },
      date: { senses: [
        { pos: 'n.', zh: '日期；日子', ex: 'Please write the date at the top of your paper.', exZh: '请在试卷顶部写上日期。', core: true },
        { pos: 'n.', zh: '约会；约会对象', ex: 'They went on a first date at a small café.', exZh: '他们在一家小咖啡馆第一次约会。', core: false },
        { pos: 'v.', zh: '注明日期；与……约会', ex: 'Remember to date your essay before handing it in.', exZh: '交作文前记得写上日期。', core: false }
      ], collocations: ['out of date', 'up to date', 'date back to'], family: ['dated adj. 过时的', 'update v. 更新'], usage: 'date back to 追溯到；out of date 过时的。' },
      point: { senses: [
        { pos: 'n.', zh: '要点；观点', ex: 'The teacher pointed out a small mistake in my essay.', exZh: '老师指出了我作文中的一个小错误。', core: true },
        { pos: 'n.', zh: '分数；得分', ex: 'Our team won the game by three points.', exZh: '我们队以三分之差赢得了比赛。', core: false },
        { pos: 'v.', zh: '指向；指出', ex: 'She pointed at the map and showed me the way.', exZh: '她指着地图给我指路。', core: false }
      ], collocations: ['point out', 'to the point', 'point of view'], synonyms: ['idea', 'score'], family: ['pointed adj. 尖锐的', 'pointer n. 指针；提示'] },
      state: { senses: [
        { pos: 'n.', zh: '状态；状况', ex: 'The water is in a solid state after freezing.', exZh: '水结冰后处于固态。', core: true },
        { pos: 'n.', zh: '国家；州', ex: 'California is the largest state on the west coast of the US.', exZh: '加利福尼亚是美国西海岸最大的州。', core: false },
        { pos: 'v.', zh: '陈述；说明', ex: 'Please state your opinion clearly in the first paragraph.', exZh: '请在首段清楚陈述你的观点。', core: false }
      ], collocations: ['state of mind', 'the United States', 'state clearly'], synonyms: ['condition', 'declare'], family: ['statement n. 陈述', 'stateless adj. 无国籍的'] },
      address: { senses: [
        { pos: 'n.', zh: '地址；通讯处', ex: 'Please write your name and address on the envelope.', exZh: '请在信封上写下你的姓名和地址。', core: true },
        { pos: 'n.', zh: '演讲；致辞', ex: 'The president gave a short address to the students.', exZh: '校长向学生们作了简短致辞。', core: false },
        { pos: 'v.', zh: '处理；应对；向……讲话', ex: 'The school is trying to address the problem of bullying.', exZh: '学校正努力解决校园欺凌问题。', core: false }
      ], collocations: ['email address', 'address a problem'], synonyms: ['speech', 'tackle'], family: ['addressee n. 收件人'], usage: 'address 作动词除“写地址”外，常表示“处理（问题）”，是阅读高频熟词僻义。' },
      figure: { senses: [
        { pos: 'n.', zh: '数字；数据', ex: 'The sales figure rose sharply last month.', exZh: '上个月的销售数字急剧上升。', core: true },
        { pos: 'n.', zh: '人物；身材', ex: 'She is a famous figure in the field of education.', exZh: '她是教育界的著名人物。', core: false },
        { pos: 'v.', zh: '认为；弄明白', ex: 'It took me an hour to figure out the answer.', exZh: '我花了一个小时才弄明白答案。', core: false }
      ], collocations: ['figure out', 'a key figure'], synonyms: ['number', 'calculate'], family: ['figurative adj. 比喻的', 'configuration n. 配置'] }
    },
    cet: {
      issue: { senses: [
        { pos: 'n.', zh: '问题；议题', ex: 'The magazine\'s latest issue focuses on green cities.', exZh: '这本杂志最新一期聚焦绿色城市。', core: true },
        { pos: 'n.', zh: '（报刊的）期；号', ex: 'The article appeared in the May issue of the magazine.', exZh: '这篇文章发表在杂志五月刊上。', core: false },
        { pos: 'v.', zh: '发布；发行；签发', ex: 'The school will issue new library cards next week.', exZh: '学校下周将发放新借书证。', core: false }
      ], collocations: ['a key issue', 'issue a statement'], family: ['issuer n. 发行人'] },
      affect: { senses: [
        { pos: 'v.', zh: '影响', ex: 'Lack of sleep can affect your memory and mood.', exZh: '睡眠不足会影响记忆力和情绪。', core: true },
        { pos: 'v.', zh: '感动；打动', ex: 'The old story affected the whole audience deeply.', exZh: '这个古老的故事深深打动了全场观众。', core: false }
      ], collocations: ['be affected by', 'affect the result'], synonyms: ['influence', 'impact'], family: ['effect n. 影响', 'affection n. 喜爱'], root: 'af-（向）+ fect（做）→ 对……起作用 → 影响。', usage: 'affect 是动词“影响”；effect 是名词“影响、效果”：have an effect on。' },
      effect: { senses: [
        { pos: 'n.', zh: '影响；效果；作用', ex: 'The new policy had a positive effect on local schools.', exZh: '新政策对当地学校产生了积极影响。', core: true },
        { pos: 'n.', zh: '结果；后果', ex: 'The medicine took effect within half an hour.', exZh: '药在半小时内起了作用。', core: false }
      ], collocations: ['have an effect on', 'take effect', 'side effect'], synonyms: ['influence', 'result'], antonyms: ['cause'], family: ['effective adj. 有效的', 'effectively adv. 有效地'], usage: 'effect 作名词；affect 作动词。take effect 生效；have an effect on 对……有影响。', confusable: 'affect（动词）vs. effect（名词）；effective（有效的）vs. efficient（高效的）。' },
      novel: { senses: [
        { pos: 'n.', zh: '小说', ex: 'Her first novel became a best-seller last year.', exZh: '她的第一部小说去年成了畅销书。', core: true },
        { pos: 'adj.', zh: '新奇的；新颖的', ex: 'The team came up with a novel idea for the project.', exZh: '团队为这个项目想出了一个新颖的点子。', core: false }
      ], collocations: ['a novel idea', 'write a novel'], synonyms: ['fiction', 'original'], antonyms: ['traditional'], family: ['novelty n. 新奇', 'novelist n. 小说家'], root: 'nov-（新）→ novel 最初指“新奇的”，后指“小说”。' },
      minute: { senses: [
        { pos: 'n.', zh: '分钟；片刻', ipa: 'ˈmɪnɪt', ex: 'Please wait a minute; the manager is coming.', exZh: '请稍等一分钟，经理马上来。', core: true, pron: 0 },
        { pos: 'adj.', zh: '微小的；细致的', ipa: 'maɪˈnut', ex: 'The scientist made a minute study of the rock.', exZh: '科学家对这块岩石做了细致的研究。', core: false, pron: 1 }
      ], collocations: ['in a minute', 'minute details'], synonyms: ['tiny', 'detailed'], antonyms: ['huge'], usage: '作名词读 /ˈmɪnɪt/，作形容词“微小的”读 /maɪˈnut/（同形异音，熟词僻义）。' },
      scale: { senses: [
        { pos: 'n.', zh: '规模；范围', ex: 'The company has grown rapidly in scale.', exZh: '这家公司的规模迅速扩大。', core: true },
        { pos: 'n.', zh: '比例；刻度；天平', ex: 'The map is drawn to a scale of one to ten thousand.', exZh: '这张地图按一万分之一的比例绘制。', core: false },
        { pos: 'v.', zh: '攀登；按比例缩放', ex: 'The climbers plan to scale the north face of the mountain.', exZh: '登山者计划攀登这座山的北壁。', core: false }
      ], collocations: ['on a large scale', 'scale up', 'to scale'], synonyms: ['size', 'climb'], family: ['scaled adj. 缩放的'], usage: 'on a large scale 大规模地；scale 作动词“攀登”是常见熟词僻义。' }
    },
    ielts: {
      trend: { senses: [
        { pos: 'n.', zh: '趋势；倾向', ex: 'The chart shows a clear upward trend in online learning.', exZh: '图表显示了在线学习明显的上升趋势。', core: true },
        { pos: 'n.', zh: '潮流；时尚', ex: 'Short videos have become a new trend among young people.', exZh: '短视频已成为年轻人中的新潮流。', core: false }
      ], collocations: ['a growing trend', 'show a trend'], synonyms: ['tendency', 'fashion'], family: ['trendy adj. 时髦的', 'trending adj. 热门的'] },
      impact: { senses: [
        { pos: 'n.', zh: '影响；作用', ipa: 'ˈɪmpækt', ex: 'Tourism has a strong impact on the local economy.', exZh: '旅游业对当地经济有很大影响。', core: true, pron: 0 },
        { pos: 'v.', zh: '影响；冲击', ipa: 'ɪmˈpækt', ex: 'Rising sea levels will impact coastal cities.', exZh: '海平面上升将影响沿海城市。', core: false, pron: 1 }
      ], collocations: ['have an impact on', 'environmental impact'], synonyms: ['influence', 'effect'], usage: '作名词读 /ˈɪmpækt/，作动词常读 /ɪmˈpækt/；雅思写作常用 have a profound impact on。' },
      factor: { senses: [
        { pos: 'n.', zh: '因素；要素', ex: 'Cost is an important factor when choosing a university.', exZh: '费用是选择大学时的一个重要因素。', core: true },
        { pos: 'n.', zh: '因子；系数', ex: 'The teacher explained how to find a common factor.', exZh: '老师讲解了如何找公因数。', core: false }
      ], collocations: ['a key factor', 'contributing factor'], synonyms: ['element', 'cause'], family: ['factorize v. 因式分解'] },
      growth: { senses: [
        { pos: 'n.', zh: '增长；发展', ex: 'The report notes steady growth in city population.', exZh: '报告指出城市人口稳步增长。', core: true },
        { pos: 'n.', zh: '生长；成长', ex: 'Sunlight and water are necessary for plant growth.', exZh: '阳光和水对植物生长必不可少。', core: false }
      ], collocations: ['economic growth', 'steady growth'], synonyms: ['increase', 'development'], antonyms: ['decline'], family: ['grow v. 生长；增长', 'growing adj. 增长的'], root: 'grow（生长）+ -th（名词后缀）→ 成长、增长。' },
      rate: { senses: [
        { pos: 'n.', zh: '比率；速度', ex: 'The birth rate has fallen in many countries.', exZh: '许多国家的出生率下降了。', core: true },
        { pos: 'n.', zh: '费用；价格', ex: 'The hotel offers a special rate for students in summer.', exZh: '这家酒店夏天为学生提供特惠价格。', core: false },
        { pos: 'v.', zh: '评价；评级；认为', ex: 'Most readers rate the book as a modern classic.', exZh: '大多数读者认为这本书是现代经典。', core: false }
      ], collocations: ['at a high rate', 'birth rate', 'rate as'], synonyms: ['speed', 'ratio', 'evaluate'], family: ['rating n. 评分；收视率'] },
      source: { senses: [
        { pos: 'n.', zh: '来源；出处', ex: 'Solar power is a clean source of energy.', exZh: '太阳能是一种清洁能源。', core: true },
        { pos: 'n.', zh: '消息来源；资料', ex: 'The reporter refused to name the source of the news.', exZh: '记者拒绝透露这条新闻的消息来源。', core: false },
        { pos: 'v.', zh: '（从……）获得；采购', ex: 'The restaurant sources its vegetables from local farms.', exZh: '这家餐厅从当地农场采购蔬菜。', core: false }
      ], collocations: ['a source of energy', 'source material'], synonyms: ['origin'], antonyms: ['destination'], family: ['resource n. 资源', 'source code 源代码'], root: '同源词：resource n. 资源（re- 反复 + source 源泉）。' }
    },
    toefl: {
      matter: { senses: [
        { pos: 'n.', zh: '物质；物品', ex: 'Water is made of tiny particles of matter.', exZh: '水由微小的物质粒子构成。', core: true },
        { pos: 'n.', zh: '事情；问题', ex: 'The teacher discussed the matter with the whole class.', exZh: '老师和全班讨论了这件事。', core: false },
        { pos: 'v.', zh: '要紧；有重大影响', ex: 'It does not matter if you finish last; trying matters.', exZh: '最后一名没关系，重要的是去尝试。', core: false }
      ], collocations: ['no matter what', 'organic matter', 'a matter of'], synonyms: ['substance', 'affair'], family: ['material n. 材料 adj. 物质的'], usage: '作动词“要紧”时常用于 It doesn\'t matter. 与 What matters is...；no matter + 疑问词引导让步状语从句。' },
      current: { senses: [
        { pos: 'adj.', zh: '当前的；现在的', ex: 'The current research focuses on clean energy.', exZh: '当前的研究聚焦清洁能源。', core: true },
        { pos: 'n.', zh: '水流；气流；电流', ex: 'Warm ocean current affects the climate of the coast.', exZh: '暖洋流影响沿海气候。', core: false }
      ], collocations: ['ocean current', 'electric current', 'current affairs'], synonyms: ['present', 'flow'], antonyms: ['outdated', 'past'], family: ['currently adv. 目前', 'currency n. 货币'], usage: 'current 作形容词“当前的”；作名词可指水流、气流、电流与潮流。' },
      mass: { senses: [
        { pos: 'n.', zh: '质量（物理）', ex: 'The mass of the rock was measured in the lab.', exZh: '岩石的质量在实验室被测量。', core: true },
        { pos: 'n.', zh: '大量；群众', ex: 'A mass of dark clouds gathered above the mountain.', exZh: '大团乌云聚集在山顶上方。', core: false },
        { pos: 'adj.', zh: '大规模的；群众的', ex: 'The city introduced a mass transit system last year.', exZh: '这座城市去年引入了大众公交系统。', core: false }
      ], collocations: ['a mass of', 'mass production', 'body mass'], synonyms: ['amount', 'crowd'], family: ['massive adj. 巨大的', 'massively adv. 大量地'], usage: '物理语境中 mass 指“质量”（不可数）；a mass of 表示“大量”。' },
      field: { senses: [
        { pos: 'n.', zh: '领域；学科范围', ex: 'She is a leading expert in the field of ecology.', exZh: '她是生态学领域的顶尖专家。', core: true },
        { pos: 'n.', zh: '田野；场地', ex: 'The farmers are working in the rice field.', exZh: '农民们正在稻田里劳作。', core: false },
        { pos: 'n.', zh: '（磁/引力）场', ex: 'Birds may use the earth\'s magnetic field to find their way.', exZh: '鸟类可能利用地球磁场辨别方向。', core: false }
      ], collocations: ['in the field of', 'field research', 'magnetic field'], synonyms: ['area', 'domain'], family: ['fieldwork n. 实地考察'], usage: 'field 由“田野”引申为“领域、场地、实地”，托福常考 in the field of 与 fieldwork。' },
      pressure: { senses: [
        { pos: 'n.', zh: '压力；压强', ex: 'Deep-sea animals can survive under great pressure.', exZh: '深海动物能在巨大压力下生存。', core: true },
        { pos: 'n.', zh: '（精神/社会）压力', ex: 'Many students feel pressure before important exams.', exZh: '许多学生在重要考试前感到压力。', core: false }
      ], collocations: ['air pressure', 'under pressure', 'peer pressure'], synonyms: ['stress', 'force'], family: ['press v. 按；压 n. 新闻界', 'pressurize v. 加压'], root: 'press（压）+ -ure（名词后缀）→ 压力。' },
      core: { senses: [
        { pos: 'n.', zh: '核心；地核；果核', ex: 'The core of the earth is extremely hot.', exZh: '地核温度极高。', core: true },
        { pos: 'adj.', zh: '核心的；最重要的', ex: 'Reading and writing are core skills for university study.', exZh: '阅读和写作是大学学习的核心技能。', core: false }
      ], collocations: ['the core of', 'core subject', 'core value'], synonyms: ['center', 'heart'], antonyms: ['surface'], family: ['hardcore adj. 铁杆的；硬核的'] }
    }
  };
  for (const bank of Object.keys(S)) {
    window.WORD_EXT[bank] = window.WORD_EXT[bank] || {};
    for (const [en, data] of Object.entries(S[bank])) {
      window.WORD_EXT[bank][en] = Object.assign({}, window.WORD_EXT[bank][en] || {}, data);
    }
  }
})();
