import { SEMANTIC_COLORS } from '../types/data';

export type MeterKey = 'economy' | 'housing' | 'wellbeing' | 'autonomy';

export interface MeterState {
  economy: number;
  housing: number;
  wellbeing: number;
  autonomy: number;
}

export interface MeterMeta {
  key: MeterKey;
  label: string;
  shortDesc: string;
}

export const METER_META: MeterMeta[] = [
  { key: 'economy', label: '經濟餘裕', shortDesc: '收支緩衝與儲蓄能力' },
  { key: 'housing', label: '居住穩定', shortDesc: '空間安全感與租買壓力' },
  { key: 'wellbeing', label: '身心餘裕', shortDesc: '睡眠、工時與情緒負荷' },
  { key: 'autonomy', label: '生活自主', shortDesc: '掌控個人節奏與人生規劃' },
];

export type TendencyKey = 'unwilling' | 'afraid' | 'ready';

export interface TendencyScore {
  unwilling: number;
  afraid: number;
  ready: number;
}

export interface StartingProfile {
  id: 'metro_renter' | 'hometown_worker' | 'high_pressure_pro';
  name: string;
  tagline: string;
  summary: string;
  startingMeters: MeterState;
}

export const STARTING_PROFILES: StartingProfile[] = [
  {
    id: 'metro_renter',
    name: '北漂租屋雙薪族',
    tagline: '27 歲 · 都會區租屋 · 工作機會多但房租吃重',
    summary:
      '與伴侶在都會區合租套房，兩份薪水撐得起日常，卻常在續約與看房之間反覆計算。',
    startingMeters: {
      economy: 50,
      housing: 38,
      wellbeing: 52,
      autonomy: 62,
    },
  },
  {
    id: 'hometown_worker',
    name: '返鄉小鎮上班族',
    tagline: '27 歲 · 住家或近郊 · 居住穩定但薪資天花板低',
    summary:
      '住在家裡附近省下房租與通勤，但當地職缺薪資漲幅有限，逢年過節總少不了親友關切。',
    startingMeters: {
      economy: 44,
      housing: 66,
      wellbeing: 60,
      autonomy: 46,
    },
  },
  {
    id: 'high_pressure_pro',
    name: '高壓專業工作者',
    tagline: '27 歲 · 責任制長工時 · 收入較穩但時間被切割',
    summary:
      '收入足以應付多數開銷，但常態加班與專案排程讓下班後的精力和私人時間所剩無幾。',
    startingMeters: {
      economy: 68,
      housing: 54,
      wellbeing: 38,
      autonomy: 50,
    },
  },
];

export interface GameChoice {
  id: string;
  label: string;
  sublabel: string;
  deltas: Partial<MeterState>;
  tendencyDelta: Partial<TendencyScore>;
  outcomeText: string;
  stanceTag: '偏向個人選擇' | '受現實條件牽動' | '為生育預留條件';
}

export interface GameRound {
  roundNumber: number;
  ageLabel: string;
  stageTitle: string;
  topicLabel: string;
  /** Exact key in research.json topicComparison[group].topics (null for final synthesis round) */
  researchTopicKey:
    | '居住'
    | '經濟'
    | '個人價值'
    | '職場'
    | '婚戀家庭'
    | '政策制度'
    | '育兒教育'
    | null;
  scenario: string;
  /** Verified verbatim comment ID from src/data/anonymousComments.json */
  commentId: string;
  dataTakeaway: string;
  choices: [GameChoice, GameChoice, GameChoice];
}

export const GAME_ROUNDS: GameRound[] = [
  {
    roundNumber: 1,
    ageLabel: '27 歲',
    stageTitle: '租約到期與房價現實',
    topicLabel: '居住',
    researchTopicKey: '居住',
    scenario:
      '房東通知下個月續約要調漲租金。你看了一輪附近能容納未來小家庭的兩房物件，頭期款與房貸試算表讓整個週末都顯得格外安靜。',
    commentId: 'C331',
    dataTakeaway:
      '在研究樣本中，「居住」對不敢生族群的影響顯著高於不想生族群，房價與空間不確定感常是最早浮現的現實門檻。',
    choices: [
      {
        id: 'r1_a',
        label: '續租原本的小空間，把錢留在手邊',
        sublabel: '先保有現金流與彈性，不急著背長債',
        deltas: { economy: 6, housing: -8, wellbeing: 2, autonomy: 6 },
        tendencyDelta: { afraid: 2 },
        outcomeText:
          '你保住了每月可支配的餘裕，但在有限的坪數裡，很難想像再多出一張嬰兒床的位置。',
        stanceTag: '受現實條件牽動',
      },
      {
        id: 'r1_b',
        label: '搬去通勤更遠、坪數更大的蛋白區',
        sublabel: '用每日交通時間換取未來較寬敞的居住空間',
        deltas: { economy: -4, housing: 12, wellbeing: -10, autonomy: -2 },
        tendencyDelta: { ready: 2, afraid: 1 },
        outcomeText:
          '家裡終於有了多一間房的餘裕，但每天來回近兩小時的通勤，正悄悄吞掉下班後的精神。',
        stanceTag: '為生育預留條件',
      },
      {
        id: 'r1_c',
        label: '改租採光好的一人／兩人質感套房，不為「以後」預設空間',
        sublabel: '把居住品質留給此刻的生活',
        deltas: { economy: -6, housing: 4, wellbeing: 8, autonomy: 10 },
        tendencyDelta: { unwilling: 2 },
        outcomeText:
          '空間不大卻剛剛好符合現在的步調，你開始覺得把當下過舒服，比預支十年的焦慮更真實。',
        stanceTag: '偏向個人選擇',
      },
    ],
  },
  {
    roundNumber: 2,
    ageLabel: '28 歲',
    stageTitle: '薪資停滯與生活成本',
    topicLabel: '經濟',
    researchTopicKey: '經濟',
    scenario:
      '年度調薪幅度剛公布，幾乎剛好被外食、水電與醫療保險的漲幅抵銷。你打開記帳軟體，試著估算「如果多養一個孩子，每個月還會剩多少」。',
    commentId: 'C132',
    dataTakeaway:
      '「經濟」是不敢生族群提及率最高的核心議題，反映許多人並非排斥家庭，而是擔心養不起或生活品質劇烈下滑。',
    choices: [
      {
        id: 'r2_a',
        label: '開始嚴格記帳與節流，設立專屬儲蓄帳戶',
        sublabel: '先縮減娛樂與旅行，幫未來累積安全墊',
        deltas: { economy: 10, wellbeing: -6, autonomy: -6 },
        tendencyDelta: { ready: 2, afraid: 1 },
        outcomeText:
          '存款數字慢慢墊高，但每次推掉朋友聚餐時，你也不免自問：需要存到多少才算真的「夠」？',
        stanceTag: '為生育預留條件',
      },
      {
        id: 'r2_b',
        label: '利用下班與週末接案斜槓，拉高收入天花板',
        sublabel: '用休息時間換取額外現金流',
        deltas: { economy: 12, wellbeing: -12, autonomy: -2 },
        tendencyDelta: { afraid: 2 },
        outcomeText:
          '帳戶進帳變多了，卻連續好幾個週末沒好好睡過覺。你意識到「有錢沒體力」本身就是另一種門檻。',
        stanceTag: '受現實條件牽動',
      },
      {
        id: 'r2_c',
        label: '決定不靠過度壓縮生活去迎合未知開銷',
        sublabel: '維持收支平衡，也保留進修與旅行預算',
        deltas: { economy: -2, wellbeing: 8, autonomy: 10 },
        tendencyDelta: { unwilling: 2 },
        outcomeText:
          '你替自己留出喘息與探索的預算，也更清楚自己不願為了尚未確定的計畫犧牲眼前的日常品質。',
        stanceTag: '偏向個人選擇',
      },
    ],
  },
  {
    roundNumber: 3,
    ageLabel: '29 歲',
    stageTitle: '下班後的時間屬於誰？',
    topicLabel: '個人價值',
    researchTopicKey: '個人價值',
    scenario:
      '三十歲前夕，身邊有人剛拍完孕婦寫真，也有人剛辭職去進修、養寵物或安排長途旅行。你難得有整個空閒的星期天，開始認真想：理想中的三十歲應該是什麼模樣？',
    commentId: 'C126',
    dataTakeaway:
      '在不想生樣本中，「個人價值」以超過半數的比例居冠——許多留言直白表達重視自我實現、自由與獨處，而非單純因缺錢卻步。',
    choices: [
      {
        id: 'r3_a',
        label: '明確把自我實現與個人自由排在人生清單最前面',
        sublabel: '照顧好自己、做想做的事，本身就是完整的人生',
        deltas: { wellbeing: 8, autonomy: 12, economy: -2 },
        tendencyDelta: { unwilling: 3 },
        outcomeText:
          '你不再把「有沒有小孩」當成必答題。承認自己喜歡現在的自由，反而讓心裡鬆了一口氣。',
        stanceTag: '偏向個人選擇',
      },
      {
        id: 'r3_b',
        label: '其實喜歡家庭的熱鬧，但也怕失去原本的自己',
        sublabel: '既期待親密陪伴，又擔心時間從此不再屬於自己',
        deltas: { wellbeing: -4, autonomy: 2 },
        tendencyDelta: { afraid: 2, unwilling: 1 },
        outcomeText:
          '兩種渴望同時存在：你不是完全排斥孩子，只是還沒找到在「當父母」與「做自己」之間取得平衡的方法。',
        stanceTag: '受現實條件牽動',
      },
      {
        id: 'r3_c',
        label: '開始調整生活作息，期待未來能和孩子一起探索世界',
        sublabel: '願意把部分個人時間轉化為家庭陪伴',
        deltas: { wellbeing: 4, autonomy: -6, economy: 2 },
        tendencyDelta: { ready: 3 },
        outcomeText:
          '你想像週末帶孩子去公園的畫面，覺得如果條件允許，分享生活也是一種值得期待的風景。',
        stanceTag: '為生育預留條件',
      },
    ],
  },
  {
    roundNumber: 4,
    ageLabel: '30 歲',
    stageTitle: '升遷機會與職場彈性',
    topicLabel: '職場',
    researchTopicKey: '職場',
    scenario:
      '公司釋出管理職缺，升遷後薪資更有餘裕，但也意味著更密集的會議、跨時區訊息與難以請長假的責任。同時，另一家制度較彈性的公司向你遞出邀約，薪資略低卻幾乎準時下班。',
    commentId: 'C227',
    dataTakeaway:
      '職場工時與育兒彈性的拉扯在兩組樣本皆有出現；當日常工作已經耗盡體力，談論生育往往顯得更加遙遠。',
    choices: [
      {
        id: 'r4_a',
        label: '爭取內部升遷，先把職涯籌碼握在手上',
        sublabel: '提高收入與職涯位階，承受更高工時壓力',
        deltas: { economy: 12, wellbeing: -12, autonomy: -4 },
        tendencyDelta: { afraid: 2, unwilling: 1 },
        outcomeText:
          '頭銜與月薪都往上走了一階，但晚上九點才離開辦公室的日常，讓你連顧好三餐都顯得吃力。',
        stanceTag: '受現實條件牽動',
      },
      {
        id: 'r4_b',
        label: '轉往準時下班、請假制度友善的團隊',
        sublabel: '接受薪資微幅停滯，換回夜晚與育兒彈性',
        deltas: { economy: -6, wellbeing: 12, autonomy: 4 },
        tendencyDelta: { ready: 2 },
        outcomeText:
          '六點半就能走出公司大門的感覺久違了。生活重新有了呼吸空間，但每個月的財務計算得更精準。',
        stanceTag: '為生育預留條件',
      },
      {
        id: 'r4_c',
        label: '維持現職並把下班時間留給個人興趣與休養',
        sublabel: '不為升遷過度透支，也不急著為育兒提前轉職',
        deltas: { economy: 2, wellbeing: 6, autonomy: 8 },
        tendencyDelta: { unwilling: 2 },
        outcomeText:
          '你守住了工作與生活的邊界。與其把職涯押注在某種單一劇本，你更重視此刻的身心穩定。',
        stanceTag: '偏向個人選擇',
      },
    ],
  },
  {
    roundNumber: 5,
    ageLabel: '31 歲',
    stageTitle: '親友餐桌與伴侶共識',
    topicLabel: '婚戀家庭',
    researchTopicKey: '婚戀家庭',
    scenario:
      '過年圍爐時，長輩又笑著問起「什麼時候輪到你們？」回到家後，你與伴侶（或與正在思考親密關係的自己）坐下來，第一次把「要不要生、誰來分擔照顧」攤在桌上認真談。',
    commentId: 'C201',
    dataTakeaway:
      '「婚戀家庭」在不想生樣本中占比達兩成，包含還沒遇到適合對象、對親密分工缺乏安全感，或彼此已建立不生育共識等多元處境。',
    choices: [
      {
        id: 'r5_a',
        label: '坦誠表達「目前並不想生」，建立清楚的關係邊界',
        sublabel: '比起迎合長輩期待，更重視雙方誠實對齊',
        deltas: { wellbeing: 6, autonomy: 12 },
        tendencyDelta: { unwilling: 3 },
        outcomeText:
          '把真實想法說出口並不輕鬆，但也少掉了長期的模糊猜測；你知道不必為了交代而做決定。',
        stanceTag: '偏向個人選擇',
      },
      {
        id: 'r5_b',
        label: '盤點家務與照顧分工，卻發現現實仍難完全均攤',
        sublabel: '擔心育兒重擔最終仍集中在單一方肩上',
        deltas: { wellbeing: -6, autonomy: -2, housing: 2 },
        tendencyDelta: { afraid: 3 },
        outcomeText:
          '你們在紙上寫下接送、請假與開銷，越算越覺得「只要有一方撐不住，整個家就會失衡」。',
        stanceTag: '受現實條件牽動',
      },
      {
        id: 'r5_c',
        label: '達成具體分工與儲蓄共識，把生育列為共同目標',
        sublabel: '一起討論育嬰假輪替與日常家務重新分配',
        deltas: { wellbeing: 4, autonomy: -4, housing: 4 },
        tendencyDelta: { ready: 3 },
        outcomeText:
          '雖然前路仍有未知，但知道身旁有願意一起承擔的夥伴，讓原本抽象的焦慮變得具體可談。',
        stanceTag: '為生育預留條件',
      },
    ],
  },
  {
    roundNumber: 6,
    ageLabel: '32 歲',
    stageTitle: '政策補助真的能接住嗎？',
    topicLabel: '政策制度',
    researchTopicKey: '政策制度',
    scenario:
      '新聞播報新的育兒津貼與租金補貼方案，社群上討論熱烈。你順手查了各縣市與中央的申請頁面，把補助條件、發放年限與長期養育成本擺在一起看。',
    commentId: 'C173',
    dataTakeaway:
      '在研究樣本中，談論政策制度的留言多肯定補助立意，卻也反覆提醒一次性給付與長期養育成本之間仍有落差。',
    choices: [
      {
        id: 'r6_a',
        label: '仔細整理可申請的補助與租屋方案，納入財務試算',
        sublabel: '善用現有制度資源，降低初期過渡壓力',
        deltas: { economy: 6, housing: 6, wellbeing: 2 },
        tendencyDelta: { ready: 2 },
        outcomeText:
          '查完條文後你發現部分津貼確實能減輕前幾年的現金壓力，只是後續十多年的支出仍得靠自己規劃。',
        stanceTag: '為生育預留條件',
      },
      {
        id: 'r6_b',
        label: '覺得補助只是杯水車薪，仍不敢把未來押在政策上',
        sublabel: '考量政策可能變動，且核心的工時與房價未解',
        deltas: { economy: 2, wellbeing: -6, autonomy: 2 },
        tendencyDelta: { afraid: 3 },
        outcomeText:
          '關掉政府網站後，你更確信：比起短期津貼，能穩定負擔的居住與友善職場才是讓人安心的關鍵。',
        stanceTag: '受現實條件牽動',
      },
      {
        id: 'r6_c',
        label: '意識到「就算補助再加碼，自己也不會因此想生」',
        sublabel: '生育與否關乎生活樣貌，而非單純的金錢誘因',
        deltas: { wellbeing: 4, autonomy: 10 },
        tendencyDelta: { unwilling: 3 },
        outcomeText:
          '這場試算反而幫你釐清一件事：經濟支持很重要，但它無法替代一個人對人生方向的真實渴望。',
        stanceTag: '偏向個人選擇',
      },
    ],
  },
  {
    roundNumber: 7,
    ageLabel: '34 歲',
    stageTitle: '照顧後援與托育排隊',
    topicLabel: '育兒教育',
    researchTopicKey: '育兒教育',
    scenario:
      '身邊剛生小孩的同事每天都在煩惱公托抽籤、保母媒合與臨時停課請假；而你自己的父母年紀也漸長。你想起一個很現實的問題：如果真的有孩子，平日白天誰來接住？',
    commentId: 'C153',
    dataTakeaway:
      '「育兒教育」在不想生與不敢生族群都接近兩成，從公托名額、教養責任到孩子未來的學習環境，都是跨族群共同的顧慮。',
    choices: [
      {
        id: 'r7_a',
        label: '評估私托、保母與輪流請育嬰假的備案成本',
        sublabel: '提前把雙薪家庭的照顧空窗納入預算',
        deltas: { economy: -8, wellbeing: -4, housing: 4 },
        tendencyDelta: { ready: 2, afraid: 1 },
        outcomeText:
          '把每種備案都列出來後，你看見現實的代價有多高，也更清楚如果要生，就必須先預留完整的後援彈性。',
        stanceTag: '為生育預留條件',
      },
      {
        id: 'r7_b',
        label: '看著排隊名單與育兒高壓，決定暫緩所有計畫',
        sublabel: '在後援不穩的狀態下，不願勉強跨出這一步',
        deltas: { economy: 4, wellbeing: -2, autonomy: 4 },
        tendencyDelta: { afraid: 3 },
        outcomeText:
          '你替同事捏把冷汗，也默默把「再看看吧」往後延了一年——不是討厭孩子，只是真的怕撐不住。',
        stanceTag: '受現實條件牽動',
      },
      {
        id: 'r7_c',
        label: '確認自己不想承擔長達二十年的教養與情緒責任',
        sublabel: '把照顧心力留給自己、伴侶與逐漸年長的父母',
        deltas: { economy: 4, wellbeing: 8, autonomy: 10 },
        tendencyDelta: { unwilling: 3 },
        outcomeText:
          '意識到父母正在變老，你更希望保有餘裕陪伴現有的家人，而不是讓自己陷入三明治世代的長期消耗。',
        stanceTag: '偏向個人選擇',
      },
    ],
  },
  {
    roundNumber: 8,
    ageLabel: '36 歲',
    stageTitle: '十年回望：走到這裡，你的答案是？',
    topicLabel: '綜合選擇',
    researchTopicKey: null,
    scenario:
      '從 27 歲走到 36 歲，你經歷了租屋、薪資、職場、關係與政策的層層權衡。此刻沒有長輩催促，也沒有社群論戰——面對自己真實的條件與心意，你會怎麼定義接下來的路？',
    commentId: 'C197',
    dataTakeaway:
      '在 253 則有效社群樣本中，不想生（83 則）、不敢生（54 則）與兩者並陳（11 則）交織存在——這從來不是單一標準答案，而是每個人與時代條件對話後的結果。',
    choices: [
      {
        id: 'r8_a',
        label: '篤定走向無子人生，把資源與時間投入自己熱愛的生活',
        sublabel: '不生是我主動選擇的生活方式',
        deltas: { wellbeing: 6, autonomy: 10 },
        tendencyDelta: { unwilling: 4 },
        outcomeText:
          '回看這十年，你越來越確定：沒有孩子的人生不是缺席，而是你一步步替自己挑選的風景。',
        stanceTag: '偏向個人選擇',
      },
      {
        id: 'r8_b',
        label: '依然保持開放，但在環境更穩妥前選擇先觀望',
        sublabel: '心裡或許有期待，卻不願在條件吃緊時賭一把',
        deltas: { economy: 2, wellbeing: 2, autonomy: 2 },
        tendencyDelta: { afraid: 4 },
        outcomeText:
          '你把門留著一條縫，也誠實承認：在居住、工時與照顧後援之間，謹慎本身就是一種負責。',
        stanceTag: '受現實條件牽動',
      },
      {
        id: 'r8_c',
        label: '即使無法百分百完美，仍決定迎接新生命加入生活',
        sublabel: '整理好現有條件與夥伴共識，準備踏入下一階段',
        deltas: { economy: -4, wellbeing: 4, housing: 4, autonomy: -4 },
        tendencyDelta: { ready: 4 },
        outcomeText:
          '你知道世界上不存在「完全準備好」的那一天，但在衡量資源與支持後，你選擇勇敢打開另一扇門。',
        stanceTag: '為生育預留條件',
      },
    ],
  },
];

export type EndingId = 'autonomous_no_kids' | 'threshold_hesitant' | 'dual_tug' | 'prepared_parent';

export interface GameEnding {
  id: EndingId;
  code: string;
  title: string;
  subtitle: string;
  accentColor: string;
  linkedViewpoint: '不想生' | '不敢生' | '兩者並陳' | '支持生育／審慎規劃';
  summary: string;
  reflection: string;
  reportBridge: string;
}

export const GAME_ENDINGS: Record<EndingId, GameEnding> = {
  autonomous_no_kids: {
    id: 'autonomous_no_kids',
    code: 'PATH A',
    title: '篤定的個人生活路徑',
    subtitle: '偏向研究中的「不想生」脈絡 · 重視生活自主與自我實現',
    accentColor: SEMANTIC_COLORS.不想生,
    linkedViewpoint: '不想生',
    summary:
      '在這十年的關鍵路口裡，你反覆把「生活品質、時間自主與自我實現」放在核心位置。對你而言，不生育不是被迫放棄，而是一種經過思考後的主動選擇。',
    reflection:
      '這與本專題「不想生」樣本（83 則）中超過半數（57.8%）談論個人價值的現象相互呼應：當代青年對人生的想像，早已不再只有單一劇本。',
    reportBridge:
      '社會需要的不是說服每個人都走向生育，而是讓選擇不生育的人，同樣能被理解並安心過好自己的人生。',
  },
  threshold_hesitant: {
    id: 'threshold_hesitant',
    code: 'PATH B',
    title: '被現實門檻拉扯的觀望路徑',
    subtitle: '偏向研究中的「不敢生」脈絡 · 經濟、居住與後援牽動每一步',
    accentColor: SEMANTIC_COLORS.不敢生,
    linkedViewpoint: '不敢生',
    summary:
      '你並不一定排斥家庭與孩子，但在房價、薪資、工時與托育排隊的連環考驗下，每一次試算都讓你停下腳步——謹慎觀望成了保護自己與家人的現實回應。',
    reflection:
      '這呼應了本專題「不敢生」樣本（54 則）的結構特徵：經濟（57.4%）與居住（25.9%）占比突出，且負向情緒比例達 74.1%，反映沉重的結構壓力。',
    reportBridge:
      '對這群人而言，單次發放的津貼未必足以消弭不安；能接住生活日常的居住、工時與照顧制度，才是降低「不敢」門檻的關鍵。',
  },
  dual_tug: {
    id: 'dual_tug',
    code: 'PATH C',
    title: '拉扯中的雙重考量路徑',
    subtitle: '偏向研究中的「兩者並陳」脈絡 · 個人渴望與現實壓力同時在場',
    accentColor: SEMANTIC_COLORS.兩者並陳,
    linkedViewpoint: '兩者並陳',
    summary:
      '你的十年旅程沒有非黑即白的答案：你既珍惜下班後的自由與自我空間，也深切感受到房租、工時與教養成本的重量。「不想」與「不敢」在你身上彼此疊加。',
    reflection:
      '在本專題的「兩者並陳」樣本（11 則）裡，負向情緒比例高達 90.9%——這提醒我們，現實中的生育抉擇往往同時交織著價值觀與結構門檻。',
    reportBridge:
      '少子化討論若只簡化成「年輕人太愛玩」或「給錢就會生」，都會錯過這群在多重拉力間反覆權衡的真實處境。',
  },
  prepared_parent: {
    id: 'prepared_parent',
    code: 'PATH D',
    title: '逐步備妥條件的生育路徑',
    subtitle: '審慎評估資源、彈性與伴侶分工 · 在現實中為新生命騰出空間',
    accentColor: '#202522',
    linkedViewpoint: '支持生育／審慎規劃',
    summary:
      '面對十年間的各種考題，你選擇提早調整居住、職涯彈性、儲蓄與關係分工，一步步為迎接孩子預留餘裕。即使過程伴隨取捨，你仍願意走向家庭的新階段。',
    reflection:
      '你在過程中經歷的每一次取捨——用通勤換空間、用薪資換下班時間——正說明了即使是有意願生育的人，也高度依賴友善的職場、托育與政策後援。',
    reportBridge:
      '讓想生的人不必獨自承擔過高的生活代價，正是公共政策與社會支持最應該回應的方向。',
  },
};

export function clampMeter(value: number): number {
  return Math.max(0, Math.min(100, Math.round(value)));
}

export function getMeterStatusLabel(value: number): {
  label: '充裕' | '平穩' | '吃緊' | '警訊';
  colorClass: string;
  barColor: string;
} {
  if (value >= 68) {
    return { label: '充裕', colorClass: 'text-[#508BA2]', barColor: '#508BA2' };
  }
  if (value >= 45) {
    return { label: '平穩', colorClass: 'text-[#202522]', barColor: '#202522' };
  }
  if (value >= 26) {
    return { label: '吃緊', colorClass: 'text-[#CE8351]', barColor: '#CE8351' };
  }
  return { label: '警訊', colorClass: 'text-[#B44A2D]', barColor: '#B44A2D' };
}

export function resolveEnding(tendency: TendencyScore, meters: MeterState): EndingId {
  const { unwilling, afraid, ready } = tendency;

  // Clear dual-tug when both unwilling and afraid are prominent and close
  if (
    unwilling >= 6 &&
    afraid >= 6 &&
    Math.abs(unwilling - afraid) <= 3 &&
    unwilling + afraid > ready * 1.4
  ) {
    return 'dual_tug';
  }

  // If ready is highest and not severely constrained across economy+housing
  if (ready >= unwilling && ready >= afraid) {
    if (meters.economy < 25 && meters.housing < 25 && afraid >= ready - 2) {
      return 'threshold_hesitant';
    }
    return 'prepared_parent';
  }

  if (unwilling > afraid && unwilling - afraid >= 3) {
    return 'autonomous_no_kids';
  }

  if (afraid > unwilling && afraid - unwilling >= 3) {
    return 'threshold_hesitant';
  }

  return 'dual_tug';
}
