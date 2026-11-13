// 创造论人口扩散地图 · 数据层
// 年代约定：犹太历 AM 1 = 3761 BCE（Seder Olam Rabbah 传统），无公元 0 年。
//   BCE = 3762 - AM   (AM < 3762)
//   CE  = AM - 3761   (AM >= 3762)
// 证据等级刻意区分「经文说的 / 传统推的 / 历史记的 / 我猜的」，避免把推测画成确定。

export const EPOCH = { bceOffset: 3762, ceOffset: 3761 };

export function amToYear(am) {
  return am < 3762
    ? { era: 'BCE', year: 3762 - am }
    : { era: 'CE', year: am - 3761 };
}

export function formatYear(am) {
  const { era, year } = amToYear(am);
  return era === 'BCE' ? `公元前 ${year}` : `公元 ${year}`;
}

export const BRANCHES = {
  faithful: { name: '亚伯拉罕的后裔', sub: '信上帝的人', color: '#F2564B', glow: '#FF8A80', order: 0 },
  japheth:  { name: '雅弗', sub: '创10:2-5 · 北方与海岛', color: '#6E9BE8', glow: '#9EBEF2', order: 1 },
  ham:      { name: '含',   sub: '创10:6-20 · 南方', color: '#D9B23C', glow: '#EFC97A', order: 2 },
  shem:     { name: '闪',   sub: '创10:21-31 · 中间', color: '#4FC98F', glow: '#8FE0C8', order: 3 },
  adam:     { name: '亚当系', sub: '洪水前 · 尚未分支', color: '#DCD4C0', glow: '#F0EADA', order: 4, preFloodOnly: true },
  cain:     { name: '该隐系', sub: '洪水时断绝', color: '#8A6A48', glow: '#B08A60', order: 5, preFloodOnly: true },
};

export const TIERS = {
  scripture: { mark: '●', label: '经文直述', color: '#E8DCC0', note: '圣经文本明确记载' },
  tradition: { mark: '◐', label: '传统推算', color: '#C9A227', note: '犹太传统 / 历代教会推算' },
  history:   { mark: '◆', label: '历史记载', color: '#9FB4C7', note: '圣经之外的文献与考古' },
  model:     { mark: '○', label: '模型推测', color: '#8A8F98', note: '本图的假设，可调整' },
};

export const AM_NOW = 5787;
export const AM_FLOOD = 1656;
export const AM_BABEL = 1757;

// 地标坐标。EDEN_LOC 用超大陆（洪水前）坐标，其余用现代坐标。
export const EDEN_LOC = [40, 28];
export const BABEL = [44.0, 32.5];
export const ARARAT = [44.0, 39.7];

// ── 时间轴事件桩 ────────────────────────────────────────────────
export const EVENTS = [
  { am: 1,    name: '亚当受造',        tier: 'scripture', ref: '创2:7',        note: '第一个人，伊甸园。地点为推测。' },
  { am: 1,    name: '夏娃',            tier: 'scripture', ref: '创2:22',       note: '众生之母。' },
  { am: 130,  name: '赛特出生',        tier: 'scripture', ref: '创5:3',        note: '亚当130岁生赛特，形像样式和自己相似。红线接续。' },
  { am: 235,  name: '求告耶和华名',    tier: 'scripture', ref: '创4:26',       note: '以挪士出生，「那时候人才求告耶和华的名」。' },
  { am: 622,  name: '以诺出生',        tier: 'scripture', ref: '创5:18',       note: '与神同行三百年，被神接去（创5:24）。' },
  { am: 987,  name: '以诺被接去',      tier: 'scripture', ref: '创5:24',       note: '共365岁，神将他取去，他就不在世了。' },
  { am: 1056, name: '挪亚出生',        tier: 'scripture', ref: '创5:29',       note: '拉麦182岁生挪亚。' },
  { am: 1556, name: '挪亚五百岁',      tier: 'scripture', ref: '创5:32',       note: '挪亚五百岁生了闪、含、雅弗。' },
  { am: 1656, name: '洪水灭世',        tier: 'scripture', ref: '创7:11',       note: '挪亚600岁，二月十七日，大渊的泉源都裂开。全图点阵坍缩到八口。' },
  { am: 1657, name: '方舟停亚拉腊',    tier: 'scripture', ref: '创8:4',        note: '七月十七日，方舟停在亚拉腊山。' },
  { am: 1658, name: '闪生亚法撒',      tier: 'scripture', ref: '创11:10',      note: '洪水后二年，闪100岁生亚法撒。' },
  { am: 1757, name: '巴别 · 地就分裂', tier: 'tradition', ref: '创10:25;11:9', note: '法勒出生，「那时人就分地居住」。传统把巴别变乱口音放在此年。' },
  { am: 1948, name: '亚伯拉罕出生',    tier: 'tradition', ref: '创11:26',      note: '他拉70岁生亚伯兰。犹太传统定为 AM 1948。红线收窄到一个人。' },
  { am: 2023, name: '亚伯兰蒙召',      tier: 'scripture', ref: '创12:4',       note: '75岁出哈兰，往迦南。' },
  { am: 2048, name: '以撒出生',        tier: 'scripture', ref: '创21:5',       note: '亚伯拉罕100岁。应许之子。' },
  { am: 2108, name: '雅各出生',        tier: 'scripture', ref: '创25:26',      note: '以撒60岁。后名以色列。' },
  { am: 2238, name: '雅各下埃及',      tier: 'tradition', ref: '创47:9',       note: '雅各130岁，全家70人下埃及歌珊地。' },
  { am: 2448, name: '出埃及',          tier: 'tradition', ref: '出12:40-41',   note: '犹太传统 AM 2448。以色列人出埃及。' },
  { am: 2488, name: '进迦南',          tier: 'tradition', ref: '书4:19',       note: '旷野四十年后过约旦河。' },
  { am: 3040, name: '北国被掳',        tier: 'history',   ref: '王下17:6',     note: '公元前722年，亚述掳以色列十个支派。' },
  { am: 3176, name: '南国被掳',        tier: 'history',   ref: '王下25:8-9',   note: '公元前586年，巴比伦毁耶路撒冷圣殿。' },
  { am: 3225, name: '回归重建',        tier: 'history',   ref: '拉1:1-3',      note: '公元前537年，古列下诏，犹太人回归。' },
  { am: 3761, name: '耶稣降生前后',    tier: 'history',   ref: '太1:1',        note: '亚伯拉罕的后裔、大卫的子孙。红线进入新约。' },
  { am: 3794, name: '五旬节 · 教会',   tier: 'scripture', ref: '徒2:1-4',      note: '公元33年前后，圣灵降临。红线从一族扩展到万国。' },
  { am: 4094, name: '罗马帝国',        tier: 'history',   ref: '—',            note: '公元333年前后，福音遍及地中海世界。' },
  { am: 4761, name: '中世纪',          tier: 'history',   ref: '—',            note: '公元1000年。' },
  { am: 5287, name: '宗教改革',        tier: 'history',   ref: '—',            note: '公元1526年前后。' },
  { am: 5303, name: '沙勿略赴东方',    tier: 'history',   ref: '—',            note: '公元1542年沙勿略抵果阿，此后百年红线铺到日本、菲律宾、越南与中国。' },
  { am: 5561, name: '近代宣教',        tier: 'history',   ref: '—',            note: '公元1792年克里《研究人类义务用何种手段使他人归信的探究》起，一百余年间差会把红线推向印度、中国、日韩、南洋、太平洋岛国、非洲与拉美。' },
  { am: 5787, name: '今天',            tier: 'model',     ref: '—',            note: '公元2026年，AM 5787。' },
];

// ── 圣经人物：一人一点，始终标人名；parent/mother 构成谱系 ─────────
// faithful=true 表示属于「信上帝的人」这条红线（来11章的信心见证人）。
// 生卒年：经文有数的用经文，其余标 ◐传统 / ○推测。地点除注明外均为示意。
const P = (id, name, en, born, died, loc, branch, opts = {}) => ({
  id, name, en, kind: 'person', born, died, loc, branch,
  parent: opts.parent || null, mother: opts.mother || null, family: opts.family || null,
  tier: opts.tier || 'scripture', ref: opts.ref || '', note: opts.note || '',
  faithful: !!opts.faithful, spread: opts.spread || 0,
});

export const PEOPLE = [
  // ── 亚当 → 洪水前 ──
  P('adam', '亚当', 'Adam', 1, 930, [44.0, 33.0], 'adam',
    { ref: '创2:7;3:23;5:4-5', tier: 'tradition', faithful: true, note: '受造于 AM 1，共930岁。犯罪后被逐出伊甸园，在园外耕种、生养众多儿女（创5:4），随即开始迁徙繁衍——全人类由此一人而出，并非在园内繁衍。伊甸园位置属推测。' }),
  P('eve', '夏娃', 'Eve', 1, 900, [44.3, 33.2], 'adam',
    { ref: '创2:22;3:20;3:23;5:4', tier: 'tradition', faithful: true, note: '众生之母。与亚当一同被逐出伊甸园，在园外生养众多儿女。寿数圣经未记，此处为示意。' }),
  P('abel', '亚伯', 'Abel', 20, 120, [44.6, 33.5], 'faithful',
    { ref: '创4:2-8;来11:4', parent: 'adam', mother: 'eve', faithful: true, tier: 'tradition', note: '牧羊的，因信献祭蒙神悦纳。被该隐所杀，无后裔。生卒年为推测。' }),
  P('cain', '该隐', 'Cain', 15, 800, [47.5, 32.0], 'cain',
    { ref: '创4:1-17', parent: 'adam', mother: 'eve', tier: 'tradition', note: '种地的。杀弟后流离到伊甸东边的挪得之地，在那里娶自己的姐妹为妻，建城，以儿子以诺命名。生卒年为推测。' }),
  P('cain-wife', '该隐妻（亚当长女）', 'Awan', 20, 780, [47.6, 32.1], 'cain',
    { ref: '创4:17;5:4', parent: 'adam', mother: 'eve', tier: 'tradition', note: '圣经未记其名。既然全人类都出于亚当夏娃，她只能是二人的女儿、该隐的姐妹（犹太传统名『亚玟』）。生于伊甸园外，随家园迁徙，AM 约130 与该隐同往挪得之地。' }),
  P('enoch-cain', '以诺（该隐子）', '', 145, 700, [47.8, 32.3], 'cain',
    { ref: '创4:17-18', parent: 'cain', mother: 'cain-wife', tier: 'tradition', note: '该隐建城，按此子名命名。与创5的以诺不是同一人。' }),
  P('irad', '以拿', 'Irad', 205, 760, [48.0, 32.4], 'cain',
    { ref: '创4:18', parent: 'enoch-cain', tier: 'tradition', note: '该隐系第三代。生卒为推测。' }),
  P('mehujael', '米户雅利', 'Mehujael', 260, 820, [48.1, 32.5], 'cain',
    { ref: '创4:18', parent: 'irad', tier: 'tradition', note: '该隐系第四代。生卒为推测。' }),
  P('methushael', '玛土撒利', 'Methushael', 310, 880, [48.2, 32.6], 'cain',
    { ref: '创4:18', parent: 'mehujael', tier: 'tradition', note: '该隐系第五代。生卒为推测。' }),
  P('lamech-cain', '拉麦（该隐系）', '', 365, 950, [48.0, 32.5], 'cain',
    { ref: '创4:19-24', parent: 'methushael', tier: 'tradition', note: '该隐系第六代，多妻，作「剑歌」。与创5的拉麦不是同一人。' }),
  P('adah', '亚大', 'Adah', 370, 950, [48.3, 32.3], 'cain',
    { ref: '创4:19-23', tier: 'tradition', note: '拉麦之妻，雅八、犹八之母。圣经未记其世系——按全人类出于亚当的前提，她同为亚当夏娃的后裔。' }),
  P('zillah', '洗拉', 'Zillah', 375, 960, [48.4, 32.7], 'cain',
    { ref: '创4:19-23', tier: 'tradition', note: '拉麦之妻，土八该隐、拿玛之母。同为亚当夏娃的后裔（圣经未记世系）。' }),
  P('jabal', '雅八', '', 425, 1000, [48.2, 32.2], 'cain',
    { ref: '创4:20', parent: 'lamech-cain', mother: 'adah', tier: 'tradition', note: '住帐棚牧养牲畜之人的祖师。' }),
  P('jubal', '犹八', '', 427, 1000, [48.4, 32.6], 'cain',
    { ref: '创4:21', parent: 'lamech-cain', mother: 'adah', tier: 'tradition', note: '弹琴吹箫之人的祖师。' }),
  P('tubalcain', '土八该隐', '', 430, 1000, [48.6, 32.4], 'cain',
    { ref: '创4:22', parent: 'lamech-cain', mother: 'zillah', tier: 'tradition', note: '打造各样铜铁利器的。' }),
  P('naamah', '拿玛', 'Naamah', 433, 1010, [48.5, 32.8], 'cain',
    { ref: '创4:22', parent: 'lamech-cain', mother: 'zillah', tier: 'tradition', note: '土八该隐的妹子。洪水前少数被记名的女性。' }),

  // ── 赛特系红线：亚当 → 挪亚（创5）──
  P('seth', '赛特', 'Seth', 130, 1042, [44.2, 33.4], 'faithful',
    { ref: '创5:3-8', parent: 'adam', mother: 'eve', faithful: true, note: '亚当130岁生，共912岁。神另立一子代替亚伯。红线由此接续。' }),
  P('enosh', '以挪士', 'Enosh', 235, 1140, [44.4, 33.6], 'faithful',
    { ref: '创5:6-11;4:26', parent: 'seth', faithful: true, note: '赛特105岁生，共905岁。「那时候人才求告耶和华的名」。' }),
  P('kenan', '该南', 'Kenan', 325, 1235, [44.6, 33.8], 'faithful',
    { ref: '创5:9-14', parent: 'enosh', faithful: true, note: '以挪士90岁生，共910岁。' }),
  P('mahalalel', '玛勒列', 'Mahalalel', 395, 1290, [44.8, 34.0], 'faithful',
    { ref: '创5:12-17', parent: 'kenan', faithful: true, note: '该南70岁生，共895岁。' }),
  P('jared', '雅列', 'Jared', 460, 1422, [45.0, 34.2], 'faithful',
    { ref: '创5:15-20', parent: 'mahalalel', faithful: true, note: '玛勒列65岁生，共962岁。' }),
  P('enoch', '以诺', 'Enoch', 622, 987, [45.2, 34.4], 'faithful',
    { ref: '创5:18-24;来11:5', parent: 'jared', faithful: true, note: '雅列162岁生。与神同行三百年，共365岁，神将他取去。' }),
  P('methuselah', '玛土撒拉', 'Methuselah', 687, 1656, [45.4, 34.6], 'faithful',
    { ref: '创5:21-27', parent: 'enoch', faithful: true, note: '以诺65岁生，共969岁，圣经中最长寿的人。卒年正是洪水之年。' }),
  P('lamech', '拉麦', 'Lamech', 874, 1651, [45.6, 34.8], 'faithful',
    { ref: '创5:25-31', parent: 'methuselah', faithful: true, note: '玛土撒拉187岁生，共777岁。豫言儿子挪亚必使人得安慰。' }),
  P('noah', '挪亚', 'Noah', 1056, 2006, [45.8, 35.0], 'faithful',
    { ref: '创5:28-32;6:9;彼后2:5', parent: 'lamech', faithful: true, note: '拉麦182岁生，共950岁。「挪亚是个义人，在当时的世代是个完全人，与神同行」，作传义道的。' }),
  P('noah-wife', '挪亚妻', '', 1100, 2000, [45.9, 35.1], 'faithful',
    { ref: '创7:7', faithful: true, tier: 'tradition', note: '圣经未记其名。洪水时与挪亚同进方舟的八口之一。' }),

  // ── 方舟八口：挪亚三子 ──
  P('japheth', '雅弗', 'Japheth', 1556, 2156, [44.0, 39.5], 'japheth',
    { ref: '创5:32;9:27;10:2', parent: 'noah', tier: 'tradition', note: '传统认为是长子。其后裔分居北方与海岛（创10:5）。生年为推算。' }),
  P('japheth-wife', '雅弗妻', '', 1560, 2150, [44.1, 39.6], 'japheth',
    { ref: '创7:7', tier: 'tradition', note: '八口之一，圣经未记其名。' }),
  P('shem', '闪', 'Shem', 1558, 2158, [44.5, 35.5], 'shem',
    { ref: '创10:21;11:10-11', parent: 'noah', faithful: true, note: '洪水后二年100岁生亚法撒，共600岁。「耶和华闪的神是应当称颂的」（创9:26）——红线经他延续到亚伯拉罕。' }),
  P('shem-wife', '闪妻', '', 1562, 2150, [44.6, 35.6], 'shem',
    { ref: '创7:7', tier: 'tradition', note: '八口之一。' }),
  P('ham', '含', 'Ham', 1560, 2160, [43.0, 33.0], 'ham',
    { ref: '创9:22;10:6', parent: 'noah', tier: 'tradition', note: '传统认为是幼子。看见父亲赤身，其子迦南受咒诅。生年为推算。' }),
  P('ham-wife', '含妻', '', 1564, 2150, [43.1, 33.1], 'ham',
    { ref: '创7:7', tier: 'tradition', note: '八口之一。' }),

  // ── 创11 红线列祖：闪 → 亚伯拉罕 ──
  P('arpachshad', '亚法撒', 'Arpachshad', 1658, 2096, [44.3, 34.0], 'shem',
    { ref: '创11:10-13', parent: 'shem', faithful: true, note: '闪100岁生，共438岁。' }),
  P('shelah', '沙拉', 'Shelah', 1693, 2126, [44.1, 33.8], 'shem',
    { ref: '创11:12-15', parent: 'arpachshad', faithful: true, note: '亚法撒35岁生，共433岁。' }),
  P('eber', '希伯', 'Eber', 1723, 2187, [43.5, 34.2], 'shem',
    { ref: '创10:24-25;11:14-17', parent: 'shelah', faithful: true, note: '沙拉30岁生，共464岁。「希伯来人」一词传统认为源于他。' }),
  P('peleg', '法勒', 'Peleg', 1757, 2096, [44.0, 32.5], 'shem',
    { ref: '创10:25;11:16-19', parent: 'eber', faithful: true, note: '希伯34岁生，共239岁。「因为那时人就分地居住」——巴别分散的传统锚点。' }),
  P('reu', '拉吴', 'Reu', 1787, 2126, [43.8, 33.0], 'shem',
    { ref: '创11:18-21', parent: 'peleg', faithful: true, note: '法勒30岁生，共239岁。' }),
  P('serug', '西鹿', 'Serug', 1819, 2119, [43.5, 33.5], 'shem',
    { ref: '创11:20-23', parent: 'reu', faithful: true, note: '拉吴32岁生，共230岁。' }),
  P('nahor', '拿鹤', 'Nahor', 1849, 2047, [42.5, 34.5], 'shem',
    { ref: '创11:22-25', parent: 'serug', faithful: true, note: '西鹿30岁生，共148岁。' }),
  P('terah', '他拉', 'Terah', 1878, 2083, [40.0, 36.5], 'shem',
    { ref: '创11:24-32', parent: 'nahor', note: '拿鹤29岁生，共205岁。带亚伯兰出迦勒底的吾珥，往迦南，住在哈兰。' }),
  P('haran', '哈兰（他拉子）', 'Haran', 1900, 1970, [46.1, 31.0], 'shem',
    { ref: '创11:26-28', parent: 'terah', tier: 'tradition', note: '他拉之子，罗得之父，死在吾珥。与地名哈兰不同。生卒为推测。' }),
  P('nahor-ii', '拿鹤（他拉子）', 'Nahor', 1905, 2050, [39.0, 36.8], 'shem',
    { ref: '创11:27;22:20-24;24:10', parent: 'terah', tier: 'tradition', note: '亚伯拉罕之弟，住在哈兰城。其孙女利百加嫁以撒。生卒为推测。' }),
  P('lot', '罗得', 'Lot', 1930, 2060, [35.5, 31.3], 'shem',
    { ref: '创11:27;12:4;19:29', parent: 'haran', tier: 'tradition', note: '随亚伯拉罕出吾珥。后迁所多玛，天使救他出城。生卒为推测。' }),

  // ── 列祖：亚伯拉罕 → 以撒 → 雅各 ──
  P('abraham', '亚伯拉罕', 'Abraham', 1948, 2123, [35.2, 31.8], 'faithful',
    { ref: '创12:1-4;17:5;罗4:11-16;加3:7', parent: 'terah', faithful: true, tier: 'tradition',
      note: '他拉70岁生，共175岁。信心之父。「那以信为本的人，就是亚伯拉罕的子孙」（加3:7）——红色由此从血脉转为信仰身份。' }),
  P('sarah', '撒拉', 'Sarah', 1958, 2085, [35.1, 31.7], 'faithful',
    { ref: '创17:15;23:1;来11:11', faithful: true, tier: 'tradition', note: '亚伯拉罕之妻，共127岁。' }),
  P('hagar', '夏甲', 'Hagar', 1970, 2080, [34.5, 30.5], 'ham',
    { ref: '创16;21:9-21', tier: 'tradition', note: '撒拉的埃及使女，以实玛利之母。生卒为推测。' }),
  P('ishmael', '以实玛利', 'Ishmael', 2009, 2146, [38.0, 28.0], 'shem',
    { ref: '创16:16;21:20;25:17', parent: 'abraham', mother: 'hagar', tier: 'tradition', note: '亚伯拉罕86岁生，共137岁。十二族长之父，传统认为阿拉伯人先祖。' }),
  P('midian', '米甸', 'Midian', 2050, 2180, [37.0, 28.5], 'shem',
    { ref: '创25:1-2', parent: 'abraham', tier: 'tradition', note: '基土拉所生。米甸人先祖。生卒为推测。' }),
  P('isaac', '以撒', 'Isaac', 2048, 2228, [34.9, 31.4], 'faithful',
    { ref: '创21:3-5;35:28', parent: 'abraham', mother: 'sarah', faithful: true, note: '亚伯拉罕100岁生，共180岁。应许之子。' }),
  P('rebekah', '利百加', 'Rebekah', 2065, 2200, [35.0, 31.9], 'faithful',
    { ref: '创24:67;25:21-26', faithful: true, tier: 'tradition', note: '拿鹤的孙女，以撒之妻。生卒为推测。' }),
  P('esau', '以扫（以东）', 'Esau', 2108, 2240, [35.8, 30.5], 'shem',
    { ref: '创25:25-26;36:1', parent: 'isaac', mother: 'rebekah', tier: 'tradition', note: '雅各的孪生兄。以东人先祖。生卒为推测。' }),
  P('jacob', '雅各（以色列）', 'Jacob', 2108, 2255, [35.0, 32.0], 'faithful',
    { ref: '创25:26;32:28;47:28', parent: 'isaac', mother: 'rebekah', faithful: true, note: '以撒60岁生，共147岁。毗努伊勒摔跤后改名以色列，十二支派之父。' }),
  P('leah', '利亚', 'Leah', 2125, 2240, [35.0, 31.9], 'faithful',
    { ref: '创29:16-35;49:31', faithful: true, tier: 'tradition', note: '雅各之妻，六子一女之母。生卒为推测。' }),
  P('rachel', '拉结', 'Rachel', 2130, 2195, [35.2, 31.8], 'faithful',
    { ref: '创29:17;35:19', faithful: true, tier: 'tradition', note: '雅各爱妻，约瑟、便雅悯之母。卒于伯利恒路上。生卒为推测。' }),

  // ── 十二支派之父（雅各众子）──
  P('reuben', '流便', 'Reuben', 2171, 2300, [31.8, 30.6], 'shem',
    { ref: '创29:32;49:3-4', parent: 'jacob', mother: 'leah', family: 'jacob-sons', tier: 'tradition', note: '长子。支派居约旦河东。生卒为推测。' }),
  P('simeon', '西缅', 'Simeon', 2172, 2300, [31.8, 30.6], 'shem',
    { ref: '创29:33', parent: 'jacob', mother: 'leah', family: 'jacob-sons', tier: 'tradition', note: '支派后并入犹大。生卒为推测。' }),
  P('levi', '利未', 'Levi', 2173, 2310, [31.8, 30.6], 'shem',
    { ref: '创29:34;出6:16', parent: 'jacob', mother: 'leah', family: 'jacob-sons', faithful: true, tier: 'tradition', note: '祭司支派之祖。共137岁。摩西、亚伦出其系。' }),
  P('judah-patriarch', '犹大（支派祖）', 'Judah', 2174, 2310, [35.1, 31.5], 'shem',
    { ref: '创29:35;49:10', parent: 'jacob', mother: 'leah', family: 'jacob-sons', faithful: true, tier: 'tradition', note: '君王支派之祖。「圭必不离犹大」——大卫与基督由此而出。生卒为推测。' }),
  P('dan', '但', 'Dan', 2176, 2305, [31.8, 30.6], 'shem',
    { ref: '创30:6', parent: 'jacob', mother: 'bilhah', family: 'jacob-sons', tier: 'tradition', note: '辟拉所生。生卒为推测。' }),
  P('naphtali', '拿弗他利', 'Naphtali', 2177, 2305, [31.8, 30.6], 'shem',
    { ref: '创30:8', parent: 'jacob', mother: 'bilhah', family: 'jacob-sons', tier: 'tradition', note: '辟拉所生。生卒为推测。' }),
  P('gad', '迦得', 'Gad', 2178, 2305, [31.8, 30.6], 'shem',
    { ref: '创30:11', parent: 'jacob', mother: 'zilpah', family: 'jacob-sons', tier: 'tradition', note: '悉帕所生。生卒为推测。' }),
  P('asher', '亚设', 'Asher', 2179, 2305, [31.8, 30.6], 'shem',
    { ref: '创30:13', parent: 'jacob', mother: 'zilpah', family: 'jacob-sons', tier: 'tradition', note: '悉帕所生。生卒为推测。' }),
  P('issachar', '以萨迦', 'Issachar', 2180, 2310, [31.8, 30.6], 'shem',
    { ref: '创30:18', parent: 'jacob', mother: 'leah', family: 'jacob-sons', tier: 'tradition', note: '利亚所生。生卒为推测。' }),
  P('zebulun', '西布伦', 'Zebulun', 2181, 2310, [31.8, 30.6], 'shem',
    { ref: '创30:20', parent: 'jacob', mother: 'leah', family: 'jacob-sons', tier: 'tradition', note: '利亚所生。生卒为推测。' }),
  P('dinah', '底拿', 'Dinah', 2182, 2310, [35.0, 32.2], 'shem',
    { ref: '创30:21;34', parent: 'jacob', mother: 'leah', family: 'jacob-sons', tier: 'tradition', note: '雅各之女。生卒为推测。' }),
  P('joseph', '约瑟', 'Joseph', 2184, 2294, [31.8, 30.6], 'faithful',
    { ref: '创30:24;37;50:26', parent: 'jacob', mother: 'rachel', family: 'jacob-sons', faithful: true, tier: 'tradition', note: '拉结所生，共110岁。被卖到埃及，后作宰相，保全全家。红线经犹大而非约瑟到基督。' }),
  P('benjamin', '便雅悯', 'Benjamin', 2190, 2320, [35.2, 31.8], 'shem',
    { ref: '创35:18', parent: 'jacob', mother: 'rachel', family: 'jacob-sons', tier: 'tradition', note: '拉结临终所生，生于伯利恒路上。生卒为推测。' }),
  P('bilhah', '辟拉', 'Bilhah', 2140, 2260, [31.8, 30.6], 'shem',
    { ref: '创30:3-7', tier: 'tradition', note: '拉结的使女，但、拿弗他利之母。生卒为推测。' }),
  P('zilpah', '悉帕', 'Zilpah', 2142, 2260, [31.8, 30.6], 'shem',
    { ref: '创30:9-12', tier: 'tradition', note: '利亚的使女，迦得、亚设之母。生卒为推测。' }),
  P('ephraim', '以法莲', 'Ephraim', 2225, 2350, [31.8, 30.6], 'shem',
    { ref: '创41:52;48:19', parent: 'joseph', tier: 'tradition', note: '约瑟次子，生于埃及。雅各立他大于玛拿西。生卒为推测。' }),
  P('manasseh', '玛拿西', 'Manasseh', 2223, 2350, [31.8, 30.6], 'shem',
    { ref: '创41:51', parent: 'joseph', tier: 'tradition', note: '约瑟长子，生于埃及。生卒为推测。' }),

  // ── 约伯与麦基洗德：列祖时代的信心见证 ──
  P('job', '约伯', 'Job', 2050, 2190, [37.0, 30.0], 'faithful',
    { ref: '伯1:1;42:16', faithful: true, tier: 'tradition', note: '乌斯地人，「完全正直，敬畏神，远离恶事」。苦境转回后活140年。年代为推测，可能在列祖时代。' }),
  P('melchizedek', '麦基洗德', 'Melchizedek', 1950, 2100, [35.2, 31.8], 'faithful',
    { ref: '创14:18-20;来7:1-3', faithful: true, tier: 'tradition', note: '撒冷王，至高神的祭司，为亚伯兰祝福。「无父、无母、无族谱」——基督祭司职分的预表。生卒为推测。' }),

  // ── 犹大 → 大卫：君王谱系（得4:18-22;太1:3-6）──
  P('tamar', '他玛', 'Tamar', 2200, 2320, [35.0, 31.6], 'shem',
    { ref: '创38', tier: 'tradition', note: '犹大之媳，法勒斯、谢拉之母。生卒为推测。' }),
  P('perez', '法勒斯', 'Perez', 2228, 2350, [35.0, 31.5], 'shem',
    { ref: '创38:29;得4:18', parent: 'judah-patriarch', mother: 'tamar', faithful: true, tier: 'tradition', note: '犹大之子，大卫先祖。生卒为推测。' }),
  P('hezron', '希斯伦', 'Hezron', 2260, 2380, [31.8, 30.6], 'shem',
    { ref: '得4:18-19;创46:12', parent: 'perez', tier: 'tradition', note: '随雅各下埃及（创46:12）。生卒为推测。' }),
  P('ram', '兰', 'Ram', 2295, 2415, [31.8, 30.6], 'shem',
    { ref: '得4:19', parent: 'hezron', tier: 'tradition', note: '又名亚兰。生卒为推测。' }),
  P('amminadab', '亚米拿达', 'Amminadab', 2325, 2445, [31.8, 30.6], 'shem',
    { ref: '得4:19;出6:23', parent: 'ram', tier: 'tradition', note: '其女以利沙巴嫁亚伦。生卒为推测。' }),
  P('nahshon', '拿顺', 'Nahshon', 2380, 2500, [34.0, 29.5], 'shem',
    { ref: '得4:20;民1:7', parent: 'amminadab', tier: 'tradition', note: '出埃及时犹大支派的首领。生卒为推测。' }),
  P('salmon', '撒门', 'Salmon', 2450, 2570, [35.0, 31.5], 'shem',
    { ref: '得4:20-21;太1:5', parent: 'nahshon', tier: 'tradition', note: '娶喇合，生波阿斯。生卒为推测。' }),
  P('rahab', '喇合', 'Rahab', 2460, 2580, [35.2, 31.8], 'faithful',
    { ref: '书2;6:25;来11:31;雅2:25', faithful: true, tier: 'tradition', note: '耶利哥妓女，因信接待探子，全家得救。入基督谱系（太1:5）。生卒为推测。' }),
  P('boaz', '波阿斯', 'Boaz', 2520, 2640, [35.2, 31.7], 'faithful',
    { ref: '得2-4', parent: 'salmon', mother: 'rahab', faithful: true, tier: 'tradition', note: '伯利恒财主，赎路得为妻。「大能的勇士」。生卒为推测。' }),
  P('ruth', '路得', 'Ruth', 2540, 2660, [35.2, 31.7], 'faithful',
    { ref: '得1-4', faithful: true, tier: 'tradition', note: '摩押女子，「你的国就是我的国，你的神就是我的神」。大卫的曾祖母。生卒为推测。' }),
  P('obed', '俄备得', 'Obed', 2590, 2710, [35.2, 31.7], 'shem',
    { ref: '得4:21-22', parent: 'boaz', mother: 'ruth', tier: 'tradition', note: '耶西之父，大卫之祖父。生卒为推测。' }),
  P('jesse', '耶西', 'Jesse', 2660, 2780, [35.2, 31.7], 'shem',
    { ref: '得4:22;撒上16:1', parent: 'obed', tier: 'tradition', note: '伯利恒人，大卫之父。「从耶西的本必发一条」（赛11:1）。生卒为推测。' }),

  // ── 出埃及：利未 → 摩西 ──
  P('kohath', '哥辖', 'Kohath', 2230, 2363, [31.8, 30.6], 'shem',
    { ref: '创46:11;出6:18', parent: 'levi', tier: 'tradition', note: '利未之子，随雅各下埃及。共133岁。' }),
  P('amram', '暗兰', 'Amram', 2300, 2437, [31.8, 30.6], 'shem',
    { ref: '出6:20', parent: 'kohath', tier: 'tradition', note: '哥辖之子，摩西、亚伦、米利暗之父。共137岁。' }),
  P('jochebed', '约基别', 'Jochebed', 2310, 2440, [31.8, 30.6], 'faithful',
    { ref: '出6:20;民26:59', faithful: true, tier: 'tradition', note: '暗兰之妻（也是其姑母），摩西之母。因信藏子三个月（来11:23）。生卒为推测。' }),
  P('miriam', '米利暗', 'Miriam', 2358, 2488, [34.0, 29.5], 'faithful',
    { ref: '出15:20;民20:1', parent: 'amram', mother: 'jochebed', faithful: true, tier: 'tradition', note: '女先知，摩西之姐。过红海后击鼓赞美。卒于旷野。生年为推测。' }),
  P('aaron', '亚伦', 'Aaron', 2365, 2487, [34.0, 29.5], 'faithful',
    { ref: '出7:7;民33:39', parent: 'amram', mother: 'jochebed', faithful: true, note: '摩西之兄，第一任大祭司。共123岁，卒于何珥山。' }),
  P('moses', '摩西', 'Moses', 2368, 2488, [34.0, 29.5], 'faithful',
    { ref: '出2;申34:7;来11:24-29', parent: 'amram', mother: 'jochebed', faithful: true, tier: 'tradition', note: '利未系。领以色列人出埃及，传律法。共120岁，卒于尼波山。生年按出埃及2448减80推算。' }),
  P('joshua', '约书亚', 'Joshua', 2408, 2518, [35.2, 31.8], 'faithful',
    { ref: '出17:9;书24:29', parent: 'nun', faithful: true, tier: 'tradition', note: '嫩的儿子，以法莲支派。继摩西领民进迦南。共110岁。生年为推测。' }),
  P('caleb', '迦勒', 'Caleb', 2409, 2510, [35.0, 31.4], 'faithful',
    { ref: '民13:30;书14:7-14', parent: 'jephunneh', faithful: true, tier: 'tradition', note: '耶孚尼之子，犹大支派。与约书亚同报美地。85岁仍求山地为业。生年为推测。' }),

  // ── 士师与王国 ──
  P('samson', '参孙', 'Samson', 2620, 2660, [34.9, 31.7], 'shem',
    { ref: '士13-16', parent: 'manoah', tier: 'tradition', note: '但支派，拿细耳人，士师二十年。生卒为推测。' }),
  P('samuel', '撒母耳', 'Samuel', 2690, 2760, [35.2, 31.9], 'faithful',
    { ref: '撒上1-25', parent: 'elkanah', faithful: true, tier: 'tradition', note: '以利加拿之子，最后一位士师，膏扫罗与大卫。生卒为推测。' }),
  P('saul', '扫罗', 'Saul', 2700, 2752, [35.2, 32.0], 'shem',
    { ref: '撒上9-31', parent: 'kish', tier: 'tradition', note: '基士之子，以色列第一位王。战死于基利波山。生年为推测。' }),
  P('david', '大卫', 'David', 2722, 2792, [35.2, 31.8], 'faithful',
    { ref: '撒上16;撒下5:4;太1:6', parent: 'jesse', faithful: true, tier: 'tradition', note: '耶西之子，合神心意的人。30岁登基，在位40年，共70岁。大卫之约的承载者，基督按肉体说是他的子孙。' }),
  P('bathsheba', '拔示巴', 'Bathsheba', 2745, 2820, [35.2, 31.8], 'shem',
    { ref: '撒下11-12;王上1', tier: 'tradition', note: '大卫之妻，所罗门之母。生卒为推测。' }),
  P('solomon', '所罗门', 'Solomon', 2766, 2831, [35.2, 31.8], 'faithful',
    { ref: '王上1-11;太1:6-7', parent: 'david', mother: 'bathsheba', faithful: true, tier: 'tradition', note: '大卫之子，建第一圣殿，智慧超群。在位40年。生年为推算。' }),
  P('rehoboam', '罗波安', 'Rehoboam', 2790, 2848, [35.2, 31.8], 'shem',
    { ref: '王上12;14:21', parent: 'solomon', tier: 'tradition', note: '所罗门之子。十支派叛离，国分为二。生卒为推算。' }),
  P('elijah', '以利亚', 'Elijah', 2880, 2930, [35.0, 32.5], 'faithful',
    { ref: '王上17-王下2', faithful: true, tier: 'tradition', note: '提斯比人，先知。迦密山降火，乘火车火马升天。生卒为推测。' }),
  P('elisha', '以利沙', 'Elisha', 2900, 2980, [35.2, 32.2], 'faithful',
    { ref: '王上19:19-21;王下2-13', parent: 'shaphat', faithful: true, tier: 'tradition', note: '沙法之子，继以利亚作先知。生卒为推测。' }),
  P('hezekiah', '希西家', 'Hezekiah', 3022, 3093, [35.2, 31.8], 'faithful',
    { ref: '王下18-20', parent: 'ahaz', faithful: true, tier: 'tradition', note: '犹大王，行耶和华眼中看为正的事。蒙增寿15年。生卒按在位年推算。' }),
  P('isaiah', '以赛亚', 'Isaiah', 3000, 3080, [35.2, 31.8], 'faithful',
    { ref: '赛1:1;6', parent: 'amoz', faithful: true, tier: 'tradition', note: '亚摩斯之子，大先知。豫言童女怀孕生子、受苦仆人。传统认为被玛拿西锯死。生卒为推测。' }),
  P('josiah', '约西亚', 'Josiah', 3114, 3153, [35.2, 31.8], 'faithful',
    { ref: '王下22-23', parent: 'amon', faithful: true, tier: 'tradition', note: '8岁登基，修圣殿得律法书，大行改革。战死于米吉多。' }),
  P('jeremiah', '耶利米', 'Jeremiah', 3110, 3180, [35.2, 31.8], 'faithful',
    { ref: '耶1:1-5', parent: 'hilkiah', faithful: true, tier: 'tradition', note: '希勒家之子，流泪的先知。豫言新约（耶31:31）。生卒为推测。' }),

  // ── 被掳与回归 ──
  P('daniel', '但以理', 'Daniel', 3161, 3235, [44.4, 32.5], 'faithful',
    { ref: '但1:6;6;10', faithful: true, tier: 'tradition', note: '犹大王室少年，被掳巴比伦。狮子坑中蒙保守。生卒为推测。' }),
  P('ezekiel', '以西结', 'Ezekiel', 3135, 3205, [44.4, 32.5], 'faithful',
    { ref: '结1:1-3', parent: 'buzi', faithful: true, tier: 'tradition', note: '布西之子，祭司兼先知，被掳中见异象。生卒为推测。' }),
  P('esther', '以斯帖', 'Esther', 3250, 3320, [52.0, 32.0], 'faithful',
    { ref: '斯2:7;4:14', parent: 'abihail', faithful: true, tier: 'tradition', note: '亚比孩之女，波斯王后。「焉知你得了王后的位分不是为现今的机会吗？」生卒为推测。' }),
  P('mordecai', '末底改', 'Mordecai', 3220, 3300, [52.0, 32.0], 'faithful',
    { ref: '斯2:5-7', parent: 'jair', faithful: true, tier: 'tradition', note: '睚珥之子，便雅悯人，以斯帖的堂兄。生卒为推测。' }),
  P('jeconiah', '耶哥尼雅', 'Jeconiah', 3147, 3210, [44.4, 32.5], 'shem',
    { ref: '王下24:8-15;太1:11-12', parent: 'jehoiakim', tier: 'tradition', note: '约雅斤，被掳巴比伦。大卫王系经他入被掳谱系。生卒为推算。' }),
  P('shealtiel', '撒拉铁', 'Shealtiel', 3180, 3245, [44.4, 32.5], 'shem',
    { ref: '太1:12;拉3:2', parent: 'jeconiah', tier: 'tradition', note: '耶哥尼雅之子（或侄），所罗巴伯之父。生卒为推测。' }),
  P('zerubbabel', '所罗巴伯', 'Zerubbabel', 3210, 3280, [35.2, 31.8], 'faithful',
    { ref: '拉1-3;该2:23', parent: 'shealtiel', faithful: true, tier: 'tradition', note: '大卫后裔，领首批回归重建圣殿根基。生卒为推测。' }),
  P('ezra', '以斯拉', 'Ezra', 3280, 3350, [35.2, 31.8], 'faithful',
    { ref: '拉7:1-10', parent: 'seraiah', faithful: true, tier: 'tradition', note: '西莱雅之子，祭司兼文士，定志考究遵行律法。生卒为推测。' }),
  P('nehemiah', '尼希米', 'Nehemiah', 3290, 3360, [35.2, 31.8], 'faithful',
    { ref: '尼1-2', parent: 'hacaliah', faithful: true, tier: 'tradition', note: '哈迦利亚之子，波斯王酒政，归回重建耶路撒冷城墙。生卒为推测。' }),

  // ── 大卫王系 → 基督（太1:6-16 选段）──
  P('zadok-nt', '撒督（谱系）', 'Zadok', 3450, 3520, [35.2, 31.8], 'shem',
    { ref: '太1:14', parent: 'azor', tier: 'tradition', note: '马太谱系中亚撒之子。生卒为推测。' }),
  P('matthan', '玛但', 'Matthan', 3680, 3745, [35.2, 31.8], 'shem',
    { ref: '太1:15', parent: 'eleazar', tier: 'tradition', note: '以利亚撒之子，雅各之父。生卒为推测。' }),
  P('jacob-mt', '雅各（太1谱系）', 'Jacob', 3710, 3775, [35.2, 31.8], 'shem',
    { ref: '太1:15-16', parent: 'matthan', tier: 'tradition', note: '玛但之子，约瑟之父。与列祖雅各不是同一人。生卒为推测。' }),
  P('joseph-nt', '约瑟（马利亚夫）', 'Joseph', 3740, 3795, [35.3, 32.7], 'faithful',
    { ref: '太1:16-20;路2:4', parent: 'jacob-mt', faithful: true, tier: 'tradition', note: '大卫后裔，马利亚之夫，耶稣按律法上的父亲。义人，梦中蒙天使指示。生卒为推测。' }),
  P('mary', '马利亚', 'Mary', 3745, 3810, [35.3, 32.7], 'faithful',
    { ref: '路1:26-38;2:19', faithful: true, tier: 'tradition', note: '拿撒勒童女，圣灵感孕生耶稣。「我是主的使女，情愿照你的话成就在我身上。」生卒为推测。' }),
  P('jesus', '耶稣基督', 'Jesus Christ', 3761, 3794, [35.2, 31.8], 'faithful',
    { ref: '太1:1;路3:23-38;约1:1-14;罗9:5', parent: 'joseph-nt', mother: 'mary', faithful: true,
      note: '亚伯拉罕的后裔、大卫的子孙（太1:1）。道成肉身，约33岁受难复活。红线从亚当一路到此，再从五旬节直到万国。生年按本图年代约定。' }),

  // ── 新约：施洗约翰、使徒、保罗 ──
  P('john-baptist', '施洗约翰', 'John the Baptist', 3760, 3792, [35.5, 31.9], 'faithful',
    { ref: '路1:5-17;太3;14:1-12', parent: 'zechariah', faithful: true, tier: 'tradition', note: '祭司撒迦利亚之子，旷野呼声，为耶稣预备道路。被希律斩首。生卒为推测。' }),
  P('peter', '彼得', 'Peter', 3765, 3828, [12.5, 41.9], 'faithful',
    { ref: '太4:18;约21;徒2', parent: 'jonah', faithful: true, tier: 'tradition', note: '约翰之子，加利利渔夫，十二使徒之首。五旬节讲道三千人悔改。传统认为在罗马倒钉十架。生卒为推测。' }),
  P('andrew', '安得烈', 'Andrew', 3768, 3825, [25.0, 38.5], 'faithful',
    { ref: '约1:40-42', parent: 'jonah', faithful: true, tier: 'tradition', note: '彼得之弟，先跟从施洗约翰。传统认为在黑海一带殉道。生卒为推测。' }),
  P('james-zebedee', '雅各（西庇太子）', 'James', 3770, 3806, [35.2, 31.8], 'faithful',
    { ref: '太4:21;徒12:2', parent: 'zebedee', faithful: true, tier: 'tradition', note: '约翰之兄，「雷子」。公元44年被希律亚基帕一世所杀，首位殉道使徒。生年为推测。' }),
  P('john-apostle', '约翰（使徒）', 'John', 3772, 3861, [27.3, 37.9], 'faithful',
    { ref: '太4:21;约13:23;启1:9', parent: 'zebedee', faithful: true, tier: 'tradition', note: '耶稣所爱的门徒。晚年居以弗所，写约翰福音与启示录。传统认为寿终。生卒为推测。' }),
  P('philip', '腓利（使徒）', 'Philip', 3770, 3830, [35.3, 32.7], 'faithful',
    { ref: '约1:43;14:8', faithful: true, tier: 'tradition', note: '伯赛大人。传统认为在弗吕家殉道。生卒为推测。' }),
  P('bartholomew', '巴多罗买', 'Bartholomew', 3770, 3830, [44.5, 40.0], 'faithful',
    { ref: '约1:45-49;徒1:13', faithful: true, tier: 'tradition', note: '传统认为即拿但业，在亚美尼亚殉道。生卒为推测。' }),
  P('matthew', '马太（利未）', 'Matthew', 3770, 3840, [35.3, 32.7], 'faithful',
    { ref: '太9:9;10:3', parent: 'alphaeus', faithful: true, tier: 'tradition', note: '税吏蒙召，写马太福音。传统认为在埃塞俄比亚殉道。生卒为推测。' }),
  P('thomas', '多马', 'Thomas', 3770, 3835, [78.0, 12.0], 'faithful',
    { ref: '约11:16;20:24-29', faithful: true, tier: 'tradition', note: '「低土马」。怀疑到认信「我的主！我的神！」。传统认为远赴印度传道殉道。生卒为推测。' }),
  P('james-alphaeus', '雅各（亚勒腓子）', 'James', 3772, 3830, [35.2, 31.8], 'faithful',
    { ref: '太10:3', parent: 'alphaeus', faithful: true, tier: 'tradition', note: '十二使徒之一，「小雅各」。生卒为推测。' }),
  P('thaddaeus', '达太', 'Thaddaeus', 3772, 3830, [36.2, 36.2], 'faithful',
    { ref: '太10:3;约14:22', faithful: true, tier: 'tradition', note: '又名犹大（不是加略人）。传统认为在波斯殉道。生卒为推测。' }),
  P('simon-zealot', '奋锐党的西门', 'Simon the Zealot', 3772, 3830, [35.2, 31.8], 'faithful',
    { ref: '路6:15;徒1:13', faithful: true, tier: 'tradition', note: '十二使徒之一。生卒为推测。' }),
  P('judas-iscariot', '加略人犹大', 'Judas Iscariot', 3770, 3794, [35.2, 31.8], 'shem',
    { ref: '太10:4;26:14-16;27:3-5', parent: 'simon-iscariot', tier: 'tradition', note: '管钱囊，以三十块钱卖主，后吊死。职分由马提亚接替（徒1:26）。生年为推测。' }),
  P('matthias', '马提亚', 'Matthias', 3770, 3830, [35.2, 31.8], 'faithful',
    { ref: '徒1:21-26', faithful: true, tier: 'tradition', note: '摇签选出，接替犹大列于十二使徒。生卒为推测。' }),
  P('stephen', '司提反', 'Stephen', 3770, 3796, [35.2, 31.8], 'faithful',
    { ref: '徒6-7', faithful: true, tier: 'tradition', note: '初代教会七执事之一，首位殉道者。「求主耶稣接收我的灵魂」。生年为推测。' }),
  P('paul', '保罗（扫罗）', 'Paul', 3770, 3828, [12.5, 41.9], 'faithful',
    { ref: '徒9;13-28;罗1:1', faithful: true, tier: 'tradition', note: '大数人，便雅悯支派，法利赛人。大马士革路上蒙召，作外邦人的使徒，三次宣教旅程。传统认为在罗马殉道。生卒为推测。' }),
  P('barnabas', '巴拿巴', 'Barnabas', 3765, 3820, [33.0, 35.0], 'faithful',
    { ref: '徒4:36-37;9:27;13-15', faithful: true, tier: 'tradition', note: '利未人，居比路。「劝慰子」，接待保罗，同赴第一次宣教。生卒为推测。' }),
  P('timothy', '提摩太', 'Timothy', 3790, 3855, [27.3, 37.9], 'faithful',
    { ref: '徒16:1-3;提后1:5', faithful: true, tier: 'tradition', note: '路司得人，保罗属灵的儿子。其信心先住在母亲友尼基、外祖母罗以心里。生卒为推测。' }),
  P('luke', '路加', 'Luke', 3780, 3845, [25.0, 38.5], 'faithful',
    { ref: '西4:14;提后4:11', faithful: true, tier: 'tradition', note: '医生，保罗同工，写路加福音与使徒行传。生卒为推测。' }),
  P('mary-magdalene', '抹大拉的马利亚', 'Mary Magdalene', 3770, 3830, [35.2, 31.8], 'faithful',
    { ref: '路8:2;约20:1-18', faithful: true, tier: 'tradition', note: '耶稣赶出七鬼。十字架下、坟墓旁，复活清晨的头一位见证人。生卒为推测。' }),
];

// 谱系中出现但未单独列传的人物名（仅用于面板显示父/母名）。
export const EXTRA_NAMES = {
  nun: '嫩', jephunneh: '耶孚尼', manoah: '玛挪亚', elkanah: '以利加拿', kish: '基士',
  zechariah: '撒迦利亚', jonah: '约拿', zebedee: '西庇太', alphaeus: '亚勒腓',
  'simon-iscariot': '西门（加略人）', seraiah: '西莱雅', hacaliah: '哈迦利亚',
  hilkiah: '希勒家', amoz: '亚摩斯', shaphat: '沙法', buzi: '布西', abihail: '亚比孩',
  jair: '睚珥', jehoiakim: '约雅敬', ahaz: '亚哈斯', amon: '亚们',
  eleazar: '以利亚撒', azor: '亚撒',
};

// ── 洪水前：分族而居 ────────────────────────────────────────────
// 人不是凭空出现的。每一个族居点都有：从谁的家族出来（parent）、谁带过去的（founder）、
// 哪一年动身、走多少年（migrateYears）、落脚在哪（loc）。人口只在落脚之后才开始长。
// 经文只点名了挪得之地与以诺城，其余支系的位置与年代均为 ○ 模型推测。
// loc / parent 用超大陆坐标（paleoFixed，不做板块平移）。
const CL = (id, name, en, branch, parent, loc, born, migrateYears, spread, w, opts = {}) => ({
  id, name, en, kind: 'clan', branch, parent, loc, born, migrateYears, spread, w,
  faithShare: opts.faithShare ?? 0, founder: opts.founder || null,
  tier: opts.tier || 'model', ref: opts.ref || '', note: opts.note || '',
});

export const PRE_FLOOD_CLANS = [
  // 第 0 层：被逐出伊甸 → 园外第一个家（创3:23；5:4）
  CL('cl-home', '亚当家园', 'Home of Adam', 'adam', 'eden', [50, 24], 6, 6, 2.6, 3.0,
    { founder: 'adam', faithShare: 0.5, ref: '创3:23-24;5:4',
      note: '亚当夏娃被逐出伊甸后在这园外之地耕种、生养众多儿女。全人类第一个族居，其余诸族都由这里分出。' }),

  // 第 1 层：亚当众儿女儿的四散（创5:4「亚当生儿养女之后」——圣经未记其名，○ 按支系分居）
  CL('cl-east', '东方诸族', 'Sons East', 'adam', 'cl-home', [63, 22], 260, 60, 4.0, 5.0,
    { faithShare: 0.03, ref: '创5:4', note: '亚当向东迁徙的儿女一支，与后来该隐的东行同向。名与数圣经均未记。' }),
  CL('cl-south', '南方诸族', 'Sons South', 'adam', 'cl-home', [49, 13], 340, 70, 4.2, 4.5,
    { faithShare: 0.03, ref: '创5:4', note: '向南逐水草而居的一支。' }),
  CL('cl-west', '西方诸族', 'Sons West', 'adam', 'cl-home', [40, 22], 420, 80, 3.6, 3.6,
    { faithShare: 0.05, ref: '创5:4', note: '回到伊甸故地以西一带繁衍的一支——离园最近，却已无人记得园子。' }),
  CL('cl-sea', '海边诸族', 'Sons of the Shore', 'adam', 'cl-home', [72, 8], 500, 110, 3.4, 3.0,
    { faithShare: 0.05, ref: '创5:4', note: '南下远至海滨的一支，路程最长，故迁移动辄百年。' }),

  // 第 1 层：该隐系（创4:16-24）——经文中唯一有地名的一段
  CL('cl-nod', '挪得之地', 'Nod', 'cain', 'cl-home', [78, 20], 132, 28, 2.8, 2.4,
    { founder: 'cain', ref: '创4:16-17',
      note: '该隐杀亚伯后离开耶和华的面，东迁住在伊甸东边的挪得之地，在那里娶自己的姐妹为妻。● 经文有地名，○ 坐标为推测。' }),
  CL('cl-enoch-city', '以诺城', 'City of Enoch', 'cain', 'cl-nod', [84, 16], 175, 25, 1.8, 2.0,
    { founder: 'enoch-cain', ref: '创4:17',
      note: '该隐与妻子同房，她生了以诺；该隐建了一座城，按他儿子的名字给城起名。人类第一座城，不在伊甸、不在方舟之后，而在该隐系。' }),
  CL('cl-herd', '雅八的牧营', 'Tents of Jabal', 'cain', 'cl-enoch-city', [88, 24], 470, 60, 5.0, 1.8,
    { founder: 'jabal', ref: '创4:20',
      note: '「住帐棚牧养牲畜之人的祖师」——游牧不定居，所以这一族的散布半径最大。' }),
  CL('cl-tent', '犹八的帐幕', 'Tent of Jubal', 'cain', 'cl-enoch-city', [80, 27], 480, 40, 2.0, 1.0,
    { founder: 'jubal', ref: '创4:21', note: '「弹琴吹箫之人的祖师」。乐声在此起家，不在圣殿。' }),
  CL('cl-forge', '铜铁坊', 'Forge of Tubal-Cain', 'cain', 'cl-enoch-city', [76, 12], 490, 55, 2.0, 1.2,
    { founder: 'tubalcain', ref: '创4:22', note: '「打造各样铜铁利器的」。该隐系的最后一支技艺；三百年后他们的刀剑成了「强暴」的道具（创6:11）。' }),

  // 第 1–7 层：赛特系红线，每一代另立家业（创4:26；5:6-31）
  CL('cl-seth', '赛特的家', 'House of Seth', 'adam', 'cl-home', [55, 28], 240, 30, 2.2, 1.4,
    { founder: 'seth', faithShare: 0.4, ref: '创5:3-8',
      note: '亚当130岁生赛特，「形像样式和自己相似」，代替被杀的亚伯。红线由此接续。' }),
  CL('cl-enosh', '以挪士族', 'Enosh', 'adam', 'cl-seth', [58, 32], 330, 35, 2.2, 1.6,
    { founder: 'enosh', faithShare: 0.6, ref: '创4:26;5:6-11',
      note: '「那时候人才求告耶和华的名」——红线第一次以群体出现，不是一族一国，而是一群人开口求告。' }),
  CL('cl-kenan', '该南族', 'Kenan', 'adam', 'cl-enosh', [62, 35], 420, 45, 2.2, 1.4,
    { founder: 'kenan', faithShare: 0.5, ref: '创5:9-14', note: '以挪士90岁生该南，共910岁。' }),
  CL('cl-mahalalel', '玛勒列族', 'Mahalalel', 'adam', 'cl-kenan', [59, 38], 490, 40, 2.0, 1.2,
    { founder: 'mahalalel', faithShare: 0.5, ref: '创5:12-17', note: '该南70岁生，共895岁。' }),
  CL('cl-jared', '雅列族', 'Jared', 'adam', 'cl-mahalalel', [64, 40], 555, 45, 2.2, 1.2,
    { founder: 'jared', faithShare: 0.55, ref: '创5:15-20', note: '玛勒列65岁生，共962岁。以诺生在这一家。' }),
  CL('cl-enoch-walk', '以诺族', 'Enoch Walked', 'adam', 'cl-jared', [68, 43], 720, 50, 2.0, 1.0,
    { founder: 'enoch', faithShare: 0.8, ref: '创5:21-24',
      note: '「以诺与神同行，神将他取去，他就不在世了。」这一家的年日最短——三百年与神同行，然后被接去。' }),
  CL('cl-methuselah', '玛土撒拉族', 'Methuselah', 'adam', 'cl-enoch-walk', [64, 46], 770, 45, 2.2, 1.2,
    { founder: 'methuselah', faithShare: 0.6, ref: '创5:21-27', note: '共969岁，圣经中最长寿的人。他卒的那一年，就是洪水之年。' }),
  CL('cl-lamech', '拉麦族', 'Lamech', 'adam', 'cl-methuselah', [58, 45], 960, 40, 2.0, 1.0,
    { founder: 'lamech', faithShare: 0.6, ref: '创5:25-31', note: '「这个儿子必为我们的操作和手中的劳苦安慰我们。」挪亚生在这一家。' }),
  CL('cl-noah', '挪亚的家', 'House of Noah', 'adam', 'cl-lamech', [54, 48], 1150, 40, 2.0, 0.9,
    { founder: 'noah', faithShare: 0.9, ref: '创6:8-22;7:1',
      note: '方舟在此预备（○ 推测设在地势较高处）。洪水前最后一家「与神同行」的，就是这八口。' }),
];

// parent → from：来源地的坐标由族表自身推导，避免同一地点写两遍而失配。
(() => {
  const byId = new Map(PRE_FLOOD_CLANS.map((c) => [c.id, c]));
  for (const c of PRE_FLOOD_CLANS) {
    const p = c.parent === 'eden' ? { loc: EDEN_LOC, name: '伊甸园' } : byId.get(c.parent);
    c.from = p.loc;
    c.fromName = p.name;
  }
})();

// ── 洪水后到巴别：方舟八口分成三家，从亚拉腊往下走 ──────────────
export const POST_FLOOD_CLANS = [
  { id: 'cl-japheth', name: '雅弗营', en: 'Camp of Japheth', kind: 'clan', branch: 'japheth',
    parent: 'noah', from: ARARAT, fromName: '亚拉腊山', loc: [44.2, 38.4], born: 1660, migrateYears: 25,
    spread: 4, w: 1.0, faithShare: 0.05, tier: 'model', ref: '创10:2-5', note: '洪水后从方舟下来，向北定居。' },
  { id: 'cl-shem', name: '闪营', en: 'Camp of Shem', kind: 'clan', branch: 'shem',
    parent: 'noah', from: ARARAT, fromName: '亚拉腊山', loc: [44.4, 34.6], born: 1660, migrateYears: 20,
    spread: 4, w: 1.1, faithShare: 0.35, tier: 'model', ref: '创9:26;10:21-31;11:10',
    note: '留在中间地带，「耶和华闪的神」，红线经此到亚伯拉罕。' },
  { id: 'cl-ham', name: '含营', en: 'Camp of Ham', kind: 'clan', branch: 'ham',
    parent: 'noah', from: ARARAT, fromName: '亚拉腊山', loc: [43.2, 32.0], born: 1662, migrateYears: 30,
    spread: 4, w: 1.0, faithShare: 0.05, tier: 'model', ref: '创10:6-20', note: '向南往示拿、埃及、迦南。' },
];

// 一人一点跟着家族走：洪前人物落点 = 他所属族居点的当前位置。
export const CLAN_OF = {
  adam: 'cl-home', eve: 'cl-home', abel: 'cl-home',
  cain: 'cl-nod', 'cain-wife': 'cl-nod',
  'enoch-cain': 'cl-enoch-city', irad: 'cl-enoch-city', mehujael: 'cl-enoch-city',
  methushael: 'cl-enoch-city', 'lamech-cain': 'cl-enoch-city',
  adah: 'cl-enoch-city', zillah: 'cl-enoch-city',
  jabal: 'cl-herd', jubal: 'cl-tent', tubalcain: 'cl-forge', naamah: 'cl-forge',
  seth: 'cl-seth', enosh: 'cl-enosh', kenan: 'cl-kenan', mahalalel: 'cl-mahalalel',
  jared: 'cl-jared', enoch: 'cl-enoch-walk', methuselah: 'cl-methuselah',
  lamech: 'cl-lamech', noah: 'cl-noah', 'noah-wife': 'cl-noah',
  japheth: 'cl-noah', 'japheth-wife': 'cl-noah', shem: 'cl-noah', 'shem-wife': 'cl-noah',
  ham: 'cl-noah', 'ham-wife': 'cl-noah',
};

// 洪水后八口分家（挪亚夫妇另有 PATHS 轨迹，不在此列）。
export const CLAN_OF_AFTER_FLOOD = {
  japheth: 'cl-japheth', 'japheth-wife': 'cl-japheth',
  shem: 'cl-shem', 'shem-wife': 'cl-shem',
  ham: 'cl-ham', 'ham-wife': 'cl-ham',
};

// ── 创世记 10 章 · 七十族 ───────────────────────────────────────
// 雅弗14 + 含30 + 闪26 = 70。地理锚点为传统对应，等级 ◐；具体坐标为 ○。
const N = (id, name, en, branch, lon, lat, spread, w, modern, ref, opts = {}) => ({
  id, name, en, kind: 'nation', branch, born: opts.born ?? AM_BABEL, loc: [lon, lat],
  spread, w, modern, ref, tier: opts.tier || 'tradition',
  faithful: !!opts.faithful, faithShare: opts.faithShare ?? 0,
  note: opts.note || '', from: opts.from || [44.0, 32.5], migrateYears: opts.migrateYears,
});

export const NATIONS = [
  // 雅弗 14 —— 创10:2-5
  N('gomer', '歌篾', 'Gomer', 'japheth', 35, 48, 7, 2.0, '辛梅里安人 / 黑海北岸', '创10:2'),
  N('magog', '玛各', 'Magog', 'japheth', 60, 48, 12, 2.5, '斯基泰 / 中亚草原', '创10:2'),
  N('madai', '玛代', 'Madai', 'japheth', 48, 36, 6, 3.0, '米底亚人 / 伊朗西北', '创10:2'),
  N('javan', '雅完', 'Javan', 'japheth', 23, 39, 6, 3.5, '希腊人 / 爱奥尼亚', '创10:2'),
  N('tubal', '土巴', 'Tubal', 'japheth', 36, 39, 4, 1.5, '塔巴珥 / 安纳托利亚东部', '创10:2'),
  N('meshech', '米设', 'Meshech', 'japheth', 32, 40, 4, 1.5, '穆什基 / 弗里吉亚', '创10:2'),
  N('tiras', '提拉', 'Tiras', 'japheth', 25, 42, 4, 1.2, '色雷斯 / 爱琴海北', '创10:2'),
  N('ashkenaz', '亚实基拿', 'Ashkenaz', 'japheth', 10, 50, 8, 2.0, '犹太传统指日耳曼 / 中欧', '创10:3',
    { note: '中世纪犹太文献用「亚实基拿」指德意志地区。' }),
  N('riphath', '利法', 'Riphath', 'japheth', 15, 47, 5, 1.0, '中欧 / 里法特山', '创10:3'),
  N('togarmah', '陀迦玛', 'Togarmah', 'japheth', 44, 40, 4, 1.5, '亚美尼亚', '创10:3',
    { note: '亚美尼亚传统自认陀迦玛后裔。' }),
  N('elishah', '以利沙', 'Elishah', 'japheth', 30, 36, 4, 1.0, '希腊岛屿 / 伯罗奔尼撒', '创10:4'),
  N('tarshish', '他施', 'Tarshish', 'japheth', -5, 37, 6, 1.5, '西班牙 / 他施施', '创10:4',
    { note: '「他施船只」指远航大船，地点传统认为在西班牙西南。' }),
  N('kittim', '基提', 'Kittim', 'japheth', 33, 35, 3, 1.2, '塞浦路斯', '创10:4'),
  N('dodanim', '多单', 'Dodanim', 'japheth', 28, 36, 3, 0.8, '罗德岛 / 爱琴海岛屿', '创10:4'),

  // 含 30 —— 创10:6-20
  N('cush', '古实', 'Cush', 'ham', 38, 15, 8, 3.0, '埃塞俄比亚 / 努比亚', '创10:6'),
  N('mizraim', '麦西', 'Mizraim', 'ham', 31, 27, 6, 5.0, '埃及（麦西即埃及的闪族语名）', '创10:6'),
  N('put', '弗', 'Put', 'ham', 18, 27, 8, 2.0, '利比亚 / 北非', '创10:6'),
  N('canaan', '迦南', 'Canaan', 'ham', 35.5, 32, 4, 3.0, '迦南地 / 黎凡特', '创10:6',
    { note: '含受咒诅的是迦南这一支（创9:25），不是含的全部后裔。' }),
  N('seba', '西巴', 'Seba', 'ham', 40, 17, 5, 1.2, '努比亚 / 示巴一带', '创10:7'),
  N('havilah-ham', '哈腓拉（含系）', 'Havilah', 'ham', 42, 25, 6, 1.2, '阿拉伯中部', '创10:7'),
  N('sabtah', '撒弗他', 'Sabtah', 'ham', 49, 16, 5, 1.0, '哈德拉毛 / 也门东部', '创10:7'),
  N('raamah', '拉玛', 'Raamah', 'ham', 44, 18, 5, 1.2, '阿拉伯南部', '创10:7'),
  N('sabteca', '撒弗提迦', 'Sabteca', 'ham', 43, 12, 5, 1.0, '非洲之角海岸', '创10:7'),
  N('sheba-ham', '示巴（拉玛子）', 'Sheba', 'ham', 45, 15, 5, 1.8, '示巴王国 / 也门', '创10:7'),
  N('dedan', '底但', 'Dedan', 'ham', 38, 27, 5, 1.2, '阿拉伯北部绿洲', '创10:7'),
  N('nimrod', '宁录', 'Nimrod', 'ham', 44.2, 32.5, 4, 3.0, '巴别 / 示拿，世上英雄之首', '创10:8-12',
    { born: 1700, from: [44.2, 32.5], migrateYears: 0, note: '「他在耶和华面前是个英勇的猎户」，国起头是巴别、以力、甲尼、甲尼，都在示拿地。' }),
  N('sidon', '西顿', 'Sidon', 'ham', 35.4, 33.6, 2, 1.8, '腓尼基 / 西顿城', '创10:15', { note: '迦南的长子。' }),
  N('heth', '赫', 'Heth', 'ham', 34, 39, 5, 2.0, '赫人 / 安纳托利亚', '创10:15'),
  N('jebusite', '耶布斯人', 'Jebusite', 'ham', 35.2, 31.8, 1.5, 0.8, '耶路撒冷原住民族', '创10:16'),
  N('amorite', '亚摩利人', 'Amorite', 'ham', 37, 34, 4, 1.5, '叙利亚 / 迦南山地', '创10:16'),
  N('girgashite', '革迦撒人', 'Girgashite', 'ham', 35.8, 33, 2, 0.6, '迦北一带', '创10:16'),
  N('hivite', '希未人', 'Hivite', 'ham', 35.5, 34, 3, 0.8, '黎巴嫩 / 示剑', '创10:16'),
  N('arkite', '亚基人', 'Arkite', 'ham', 36, 34.5, 1.5, 0.5, '亚基 / 黎巴嫩北部', '创10:17'),
  N('sinite', '西尼人', 'Sinite', 'ham', 36, 34, 1.5, 0.5, '西尼 / 黎巴嫩', '创10:17'),
  N('arvadite', '亚瓦底人', 'Arvadite', 'ham', 35.85, 34.85, 1, 0.5, '亚瓦底岛 / 腓尼基', '创10:18'),
  N('zemarite', '洗玛利人', 'Zemarite', 'ham', 36, 34.3, 1.5, 0.5, '洗玛拉 / 黎巴嫩', '创10:18'),
  N('hamathite', '哈马人', 'Hamathite', 'ham', 36.75, 35.13, 2, 0.8, '哈马 / 叙利亚奥龙特斯河', '创10:18'),
  N('ludim', '路低人', 'Ludim', 'ham', 25, 30, 5, 0.8, '北非（与闪系路德不同）', '创10:13'),
  N('anamim', '亚拿密人', 'Anamim', 'ham', 30, 29, 4, 0.6, '埃及 / 尼罗河下游', '创10:13'),
  N('lehabim', '利哈比人', 'Lehabim', 'ham', 20, 28, 6, 0.8, '利比亚', '创10:13'),
  N('naphtuhim', '拿弗士希人', 'Naphtuhim', 'ham', 31, 30, 3, 0.8, '尼罗河三角洲 / 孟菲斯', '创10:13'),
  N('pathrusim', '帕斯鲁细人', 'Pathrusim', 'ham', 32, 25, 4, 1.0, '上埃及 / 帕斯鲁', '创10:13'),
  N('casluhim', '迦斯路希人', 'Casluhim', 'ham', 33, 30, 3, 0.6, '埃及东部边境', '创10:14', { note: '「非利士人从其中出来」。' }),
  N('caphtorim', '迦斐托人', 'Caphtorim', 'ham', 25, 35, 3, 1.0, '克里特 / 迦斐托', '创10:14', { note: '传统认为即克里特岛，非利士人的来源地。' }),

  // 闪 26 —— 创10:21-31
  N('elam', '以拦', 'Elam', 'shem', 48, 32, 5, 3.0, '以拦 / 波斯西南', '创10:22'),
  N('asshur', '亚述', 'Asshur', 'shem', 43, 36, 5, 4.0, '亚述 / 底格里斯河上游', '创10:22'),
  N('arpachshad-n', '亚法撒', 'Arpachshad', 'shem', 44, 33, 4, 2.0, '迦勒底 / 亚伯拉罕先祖支系', '创10:22',
    { faithful: true, faithShare: 0.5 }),
  N('lud', '路德', 'Lud', 'shem', 28, 38, 4, 1.5, '吕底亚 / 安纳托利亚西部', '创10:22'),
  N('aram', '亚兰', 'Aram', 'shem', 38, 35, 5, 2.5, '亚兰 / 叙利亚', '创10:22'),
  N('uz', '乌斯', 'Uz', 'shem', 37, 30, 4, 1.0, '乌斯地 / 约旦东部', '创10:23', { note: '约伯记的乌斯地。' }),
  N('hul', '户勒', 'Hul', 'shem', 37, 35.5, 3, 0.7, '叙利亚北部', '创10:23'),
  N('gether', '基帖', 'Gether', 'shem', 39, 34, 3, 0.6, '亚兰支系', '创10:23'),
  N('mash', '玛施', 'Mash', 'shem', 41, 35, 3, 0.6, '美索不达米亚', '创10:23'),
  N('shelah-n', '沙拉', 'Shelah', 'shem', 44, 32.5, 3, 1.0, '迦勒底', '创10:24', { faithful: true, faithShare: 0.6 }),
  N('eber-n', '希伯', 'Eber', 'shem', 41, 34, 4, 1.5, '希伯来人先祖', '创10:24',
    { faithful: true, faithShare: 0.8, note: '「希伯来人」传统认为源于希伯。红线经此到亚伯拉罕。' }),
  N('peleg-n', '法勒', 'Peleg', 'shem', 44, 33, 3, 1.0, '「那时人就分地居住」', '创10:25',
    { faithful: true, faithShare: 0.8 }),
  N('joktan', '约坍', 'Joktan', 'shem', 45, 17, 7, 2.0, '阿拉伯南部诸部之父', '创10:25'),
  N('almodad', '亚摩达', 'Almodad', 'shem', 44, 15, 4, 0.8, '也门', '创10:26'),
  N('sheleph', '沙列', 'Sheleph', 'shem', 46, 16, 4, 0.7, '阿拉伯南部', '创10:26'),
  N('hazarmaveth', '哈萨玛非', 'Hazarmaveth', 'shem', 49, 16, 4, 1.0, '哈德拉毛 / 也门东部', '创10:26'),
  N('jerah', '耶拉', 'Jerah', 'shem', 44, 14, 4, 0.6, '也门', '创10:27'),
  N('hadoram', '哈多兰', 'Hadoram', 'shem', 45, 14, 4, 0.6, '阿拉伯南部', '创10:27'),
  N('uzal', '乌萨', 'Uzal', 'shem', 44.2, 15.35, 3, 1.0, '萨那 / 也门古都', '创10:27', { note: '乌萨即今也门萨那的传统对应。' }),
  N('diklah', '第克拉', 'Diklah', 'shem', 46, 17, 4, 0.6, '阿拉伯', '创10:28'),
  N('obal', '俄巴路', 'Obal', 'shem', 43, 16, 4, 0.6, '阿拉伯西南部', '创10:28'),
  N('abimael', '亚比玛利', 'Abimael', 'shem', 45, 16, 4, 0.6, '阿拉伯', '创10:28'),
  N('sheba-shem', '示巴（闪系）', 'Sheba', 'shem', 45.5, 15.5, 5, 2.0, '示巴 / 阿拉伯南部', '创10:28'),
  N('ophir', '阿斐', 'Ophir', 'shem', 58, 20, 7, 1.2, '所罗门运金之地', '创10:29',
    { tier: 'model', note: '地点争议极大：印度、索马里、阿拉伯均有主张。此处取印度西岸说，纯推测。' }),
  N('havilah-shem', '哈腓拉（闪系）', 'Havilah', 'shem', 42, 24, 6, 1.0, '阿拉伯中部', '创10:29', { note: '「那里有金子」，与创2:11的哈腓拉同名。' }),
  N('jobab', '约巴', 'Jobab', 'shem', 47, 18, 4, 0.8, '阿拉伯南部', '创10:29'),
];

// ── 以色列 / 教会：红线在列国时代的载体 ─────────────────────────
// w / wEnd 单位：百万人。wEnd 表示从 w 增长到 wEnd（如七十人→百万口）。
export const COVENANT_GROUPS = [
  { id: 'hebrews', name: '希伯来人', branch: 'faithful', kind: 'nation', born: 2023, died: 2238,
    loc: [35.0, 31.5], spread: 3, w: 0.0001, wEnd: 0.003, faithShare: 1, tier: 'scripture', ref: '创14:13;出1:1',
    note: '亚伯拉罕、以撒、雅各三代在迦南寄居。人数极少，却是全图的红线所在。' },
  { id: 'israel-egypt', name: '以色列人在埃及', branch: 'faithful', kind: 'nation', born: 2238, died: 2448,
    loc: [31.8, 30.6], spread: 2, w: 0.00007, wEnd: 2.0, faithShare: 0.85, tier: 'tradition', ref: '创47:27;出1:7',
    note: '歌珊地。从七十人繁衍到出埃及时约二百万（传统推算）。' },
  { id: 'israel-wilderness', name: '以色列人在旷野', branch: 'faithful', kind: 'nation', born: 2448, died: 2488,
    loc: [34.0, 29.5], spread: 3, w: 2.0, faithShare: 0.85, tier: 'scripture', ref: '出12:37;民1:46',
    note: '四十年旷野。步行的男人约六十万，连同妇孺传统推算约二百万。' },
  { id: 'israel-kingdom', name: '以色列国', branch: 'faithful', kind: 'nation', born: 2488, died: 3040,
    loc: [35.2, 31.8], spread: 3, w: 0.8, wEnd: 1.8, faithShare: 0.6, tier: 'scripture', ref: '书3:17;王上4:20',
    note: '进迦南、士师、统一王国。红色部分是其中忠信的余民。' },
  { id: 'judah', name: '犹大国', branch: 'faithful', kind: 'nation', born: 3040, died: 3176,
    loc: [35.1, 31.4], spread: 2, w: 0.5, faithShare: 0.5, tier: 'scripture', ref: '王下17:18;25:1',
    note: '北国被掳后剩下的南国。大卫之约的承载者，红线由此到基督。' },
  { id: 'jews-exile', name: '被掳的犹太人', branch: 'faithful', kind: 'nation', born: 3176, died: 3225,
    loc: [44.4, 32.5], spread: 4, w: 0.15, faithShare: 0.6, tier: 'scripture', ref: '诗137:1;但1:1',
    note: '巴比伦河边。红线在异邦中仍然存续。' },
  { id: 'jews-second-temple', name: '第二圣殿时期犹太', branch: 'faithful', kind: 'nation', born: 3225, died: 3830,
    loc: [35.2, 31.8], spread: 4, w: 0.5, wEnd: 1.0, faithShare: 0.55, tier: 'history', ref: '拉1:3;太1:1',
    note: '回归、重建圣殿。耶稣基督按肉体说是从这一族出来的（罗9:5）。' },
  { id: 'jews-diaspora', name: '散居的犹太人', branch: 'faithful', kind: 'nation', born: 3830,
    loc: [20, 45], spread: 30, w: 4.0, faithShare: 0.7, tier: 'history', ref: '雅1:1;彼前1:1',
    note: '公元70年圣殿被毁后散居万国。「写信给散居之十二支派」。罗马帝国境内犹太人估计四百万以上（○）。' },
];

// ── 教会扩散：五旬节后红线从一族扩展到万国 ──────────────────────
// 红色不再是血脉，而是「以信为本」的亚伯拉罕子孙（加3:7,29）。
// w ×10：现代民族权重以百万计，教会簇需放大才不至于被淹没（○ 视觉权重）。
const C = (id, name, born, lon, lat, spread, w, ref, tier, note, died) => ({
  id, name, kind: 'church', branch: 'faithful', born, died, loc: [lon, lat], spread, w: w * 10,
  faithShare: 1, tier, ref, note, faithful: true,
});

export const CHURCHES = [
  C('church-jerusalem', '耶路撒冷教会', 3794, 35.2, 31.8, 1.5, 0.05, '徒2:41-47', 'scripture',
    '五旬节三千人受洗。红线第一次以「群体」而非「家族」形态出现。', 3900),
  C('church-antioch', '安提阿教会', 3798, 36.2, 36.2, 2, 0.08, '徒11:19-26', 'scripture',
    '门徒称为「基督徒」是从安提阿起首。向外邦宣教的基地。', 4100),
  C('church-rome', '罗马教会', 3810, 12.5, 41.9, 3, 0.15, '徒28:14-16;罗1:7', 'scripture',
    '保罗达罗马人书。帝国首都的信徒群体。', 4400),
  C('church-greece', '希腊与小亚细亚众教会', 3805, 25, 38.5, 6, 0.15, '徒16-19;启1:4', 'scripture',
    '保罗第二、三次宣教旅程。启示录的七教会都在这一带。', 4400),
  C('church-alexandria', '亚历山大教会', 3820, 30, 31, 4, 0.12, '徒18:24', 'history',
    '亚波罗是亚历山大人。北非神学重镇。', 4500),
  C('church-ethiopia', '埃塞俄比亚教会', 4090, 39, 14, 5, 0.2, '徒8:26-39', 'tradition',
    '腓利给埃提阿伯太监施洗。传统认为埃塞俄比亚在4世纪立为国教。'),
  C('church-armenia', '亚美尼亚教会', 4062, 44.5, 40, 3, 0.1, '—', 'history',
    '公元301年，传统认为亚美尼亚是第一个以基督教为国教的国家。'),
  C('church-nestorian', '景教入华（东方教会）', 4396, 108.9, 34.3, 8, 0.12, '大秦景教流行中国碑', 'history',
    '唐贞观九年（公元635年）阿罗本抵长安，太宗诏准传教。会昌五年（845年）武宗灭佛波及景教，中原渐绝。' +
    '注意：景教入华在唐代而非汉朝；汉代尚无基督教入华的确切记载。', 4606),
  C('church-europe', '欧洲众教会', 4300, 12, 48, 16, 1.2, '—', 'history',
    '罗马帝国晚期至中世纪，福音遍及欧洲。红色与雅弗蓝在地理上重合，但身份不同。'),
  C('church-byzantium', '拜占庭 / 东欧教会', 4700, 30, 50, 12, 0.7, '—', 'history',
    '公元988年罗斯受洗。东正教传统。'),
  C('church-reformation', '更正教 / 宗教改革', 5277, 10, 51, 12, 0.9, '—', 'history',
    '公元1517年起。红色在欧洲内部重新分化。'),
  C('church-americas', '美洲教会', 5260, -80, 15, 25, 1.6, '—', 'history',
    '公元1492年后欧洲殖民与宣教把红线带到美洲。', undefined),
  C('church-africa', '撒哈拉以南非洲教会', 5560, 22, 0, 22, 1.8, '—', 'history',
    '19世纪现代宣教运动。20世纪非洲基督徒人数已超过欧洲。'),
  C('church-asia', '东亚教会', 5570, 110, 32, 18, 1.4, '—', 'history',
    '更正教入华、朝鲜半岛复兴。红色进入闪系与雅弗系地理区域。'),
  C('church-southasia', '南亚教会', 5560, 78, 20, 12, 0.7, '—', 'history',
    '公元1世纪传统认为多马已到印度；近代宣教大规模扩展。'),
  C('church-oceania', '大洋洲教会', 5570, 145, -25, 20, 0.4, '—', 'history',
    '18世纪末起太平洋岛屿宣教。'),
  C('church-global-south', '全球南方教会', 5720, 20, -5, 40, 2.2, '—', 'model',
    '20世纪后期基督教重心南移。今天多数基督徒住在非洲、亚洲、拉丁美洲，而非欧洲。人口分布为模型推测。'),
];

// ── 现代民族：国家级别 + 省级粒度（中国、印度、美国）───────────────
// 数据来自 modern-data.js，包含真实人口估计与行政区域
export { MODERN_PEOPLES, ADMIN1_ALL, ADMIN1_CN, ADMIN1_IN, ADMIN1_US } from './modern-data.js';

// ── 历史区域人口（AM 1757–4081）：七十族时代的区域质量 ─────────────
// 用于填充七十族之外的世界人口（东亚、南亚等），等级 ○ 模型推测
// 锚点数据参考 McEvedy & Jones 历史人口估计。
// born 按距示拿的远近错开：人群是走过去的，不是巴别当天瞬移过去的。
// eraNames：同一块土地随朝代改名（炎黄子孙→夏→商→…→中国）。
const R = (id, name, branch, lon, lat, spread, anchors, note, opts = {}) => ({
  id, name, kind: 'region', branch, born: opts.born ?? 1757, died: 5787,
  loc: [lon, lat], spread, anchors, tier: 'model', ref: '—',
  note: note || '区域人口质量为模型推测，基于历史人口估计。',
  eraNames: opts.eraNames, faithful: false, faithShare: opts.faithShare ?? 0,
});

export const HIST_REGIONS = [
  R('hist-eastasia', '东亚', 'shem', 110, 35, 16,
    [[1757, 500], [1948, 3e5], [2448, 3e6], [3000, 2e7], [3761, 6e7], [4081, 6.5e7], [4721, 1e8], [5129, 1.6e8], [5405, 3e8], [5673, 4.5e8]],
    '中国、日本、朝鲜半岛等。名称随朝代更替。',
    { born: 1810, eraNames: [
      [1757, '炎黄子孙'], [2100, '夏'], [2716, '商'], [3506, '周'], [3541, '秦'], [3560, '汉'],
      [3981, '魏晋'], [4342, '隋'], [4379, '唐'], [4721, '宋'], [5032, '元'], [5129, '明'],
      [5405, '清'], [5673, '中国'],
    ] }),
  R('hist-southasia', '南亚', 'japheth', 78, 22, 14,
    [[1757, 400], [1948, 4e5], [2448, 4e6], [3000, 1.5e7], [3761, 5e7], [4081, 5.5e7]],
    '印度、巴基斯坦、孟加拉等。',
    { born: 1830, eraNames: [
      [1757, '印度河流域'], [2262, '吠陀时代'], [2762, '列国时代'], [3440, '孔雀王朝'],
      [3961, '笈多王朝'], [4522, '德里苏丹'], [5287, '莫卧儿'], [5519, '英属印度'], [5708, '印度'],
    ] }),
  R('hist-europe', '欧洲', 'japheth', 15, 50, 16,
    [[1757, 3e3], [1948, 1e5], [2448, 1.5e6], [3000, 8e6], [3761, 3.5e7], [4081, 4e7]],
    '不含近东的欧洲大陆。',
    { born: 1790, eraNames: [
      [1757, '雅弗诸族'], [2762, '希腊城邦'], [3261, '罗马'], [4130, '蛮族诸国'],
      [4522, '中世纪诸国'], [5287, '近代欧洲'],
    ] }),
  R('hist-seasia-oceania', '东南亚与大洋洲', 'shem', 115, 0, 18,
    [[1757, 300], [1948, 1e5], [2448, 1e6], [3000, 4e6], [3761, 1.2e7], [4081, 1.5e7]],
    '东南亚群岛、澳大利亚、太平洋岛屿。',
    { born: 1880, eraNames: [[1757, '南洋诸族'], [4500, '南岛语族'], [5287, '东南亚与大洋洲']] }),
  R('hist-sahel', '撒哈拉以南非洲', 'ham', 20, 0, 18,
    [[1757, 200], [1948, 3e5], [2448, 2e6], [3000, 5e6], [3761, 1.2e7], [4081, 1.5e7]],
    '不含北非的非洲大陆。',
    { born: 1820, eraNames: [[1757, '含系南方诸族'], [2800, '班图诸族'], [4522, '非洲诸国'], [5519, '撒哈拉以南非洲']] }),
  R('hist-centralasia', '中亚与北亚', 'japheth', 70, 45, 18,
    [[1757, 200], [1948, 5e4], [2448, 3e5], [3000, 1e6], [3761, 3e6], [4081, 4e6]],
    '中亚草原、西伯利亚。',
    { born: 1800, eraNames: [[1757, '草原诸族'], [3000, '斯基泰'], [4300, '突厥汗国'], [4970, '蒙古汗国'], [5519, '中亚与北亚']] }),
  R('hist-americas', '美洲', 'ham', -70, 10, 22,
    [[1757, 0], [1948, 5e4], [2448, 1e6], [3000, 5e6], [3761, 1.2e7], [4081, 1.5e7]],
    '南北美洲原住民。传统认为经白令陆桥迁入，年代为推测。',
    { born: 1950, eraNames: [[1757, '美洲原住民'], [5253, '殖民与新大陆'], [5519, '美洲']] }),
  // 埃及/北非与两河流域/阿拉伯：七十族在 AM 3761–4081 淡出后，由这两块区域
  // 就地接续同名土地的人口，直到近代民族淡入——避免「公元300年后埃及和阿拉伯没人」。
  R('hist-egypt', '埃及与北非', 'ham', 30, 27, 9,
    [[3761, 6.5e6], [4081, 6.5e6], [4402, 7e6], [4761, 8.5e6], [5129, 10e6], [5500, 12e6]],
    '尼罗河三角洲到北非沿岸。麦西诸族故地的延续，红色部分含科普特等古老教会。',
    { born: 3761, faithShare: 0.08, eraNames: [
      [3761, '罗马埃及'], [4156, '拜占庭埃及'], [4402, '早期伊斯兰埃及'],
      [4730, '法蒂玛王朝'], [5011, '马穆鲁克苏丹国'], [5278, '奥斯曼埃及'], [5643, '埃及'],
    ] }),
  R('hist-neareast', '西亚与阿拉伯', 'shem', 42, 27, 12,
    [[3761, 9e6], [4081, 9e6], [4402, 11e6], [4761, 12e6], [5129, 14e6], [5500, 16e6]],
    '黎凡特、两河流域到阿拉伯半岛。闪族诸族故地的延续。',
    { born: 3761, faithShare: 0.05, eraNames: [
      [3761, '罗马东方'], [4156, '拜占庭与萨珊'], [4402, '阿拉伯帝国'],
      [4511, '阿拔斯王朝'], [4832, '塞尔柱与阿尤布'], [4970, '蒙古伊利汗国'],
      [5278, '奥斯曼统治'], [5679, '西亚与阿拉伯'],
    ] }),
];

// ── 历史迁徙路线：路线本身是 annotation，不新增人口 ────────────────
// start/dur 为 AM 年；from→to 画弧线。等级 ◆/○。
const MR = (id, name, branch, from, to, start, dur, tier, ref, note) =>
  ({ id, name, branch, from, to, start, dur, tier, ref, note });

// 宣教路线专用：一律红线（faithful）、等级 ◆，只作注记不增人口。
const MS = (id, name, from, to, start, dur, note) =>
  MR(id, name, 'faithful', from, to, start, dur, 'history', '—', note);

export const MIGRA_ROUTES = [
  // 洪水前的扩散路线由族表（PRE_FLOOD_CLANS）自己的 from→loc 画出，
  // 这里不再重复登记，以免同一段路出现两条弧。
  // 被掳与归回：红线在审判中仍然存续
  MR('mr-exile-israel', '北国以色列被掳亚述', 'faithful', [35.2, 32.2], [43.6, 36.3], 3040, 12, 'scripture', '王下17:6',
    '公元前722年撒玛利亚陷落，以色列人被掳到亚述的哈腊与歌散河边。'),
  MR('mr-exile-judah', '南国犹大被掳巴比伦', 'faithful', [35.2, 31.8], [44.4, 32.5], 3157, 19, 'scripture', '王下25:1-11;但1:1',
    '公元前605/597/586年三次被掳，圣殿被毁，犹大人坐在巴比伦河边（诗137）。'),
  MR('mr-return', '归回重建', 'faithful', [44.4, 32.5], [35.2, 31.8], 3225, 92, 'scripture', '拉1:3;尼2:1',
    '公元前537年所罗巴伯首批归回，至前445年尼希米重建城墙。红线回到应许之地。'),
  MR('mr-aryan', '雅利安人（印度-伊朗）', 'japheth', [48, 36], [72, 30], 2200, 350, 'history', '—',
    '印度-伊朗语族自中亚南下进入印度河流域与伊朗高原。语言学证据，路线为 ○ 推测。'),
  MR('mr-bantu', '班图人扩张', 'ham', [10, 5], [28, -15], 2800, 1300, 'history', '—',
    '自西非喀麦隆一带向中南非洲扩散，携铁器与农耕。'),
  MR('mr-germanic', '日耳曼民族大迁徙', 'japheth', [15, 52], [10, 45], 4130, 180, 'history', '—',
    '西哥特、汪达尔、法兰克诸族涌入罗马帝国。'),
  MR('mr-slavic', '斯拉夫人扩张', 'japheth', [30, 52], [45, 56], 4300, 300, 'history', '—',
    '自普里皮亚季一带向東欧与巴尔干扩散。'),
  MR('mr-arab', '阿拉伯扩张', 'shem', [42, 22], [10, 35], 4390, 130, 'history', '—',
    '伊斯兰兴起后自阿拉伯半岛横扫北非与西亚。'),
  MR('mr-turkic1', '突厥汗国', 'japheth', [90, 48], [60, 42], 4312, 120, 'history', '—',
    '公元552年突厥汗国起于阿尔泰山，控制中亚草原。'),
  MR('mr-turkic2', '突厥人西迁（塞尔柱）', 'japheth', [60, 42], [35, 39], 4800, 120, 'history', '—',
    '塞尔柱突厥人西迁，1071年曼齐刻尔特战役后进入安纳托利亚。'),
  MR('mr-viking', '维京人', 'japheth', [12, 60], [-20, 64], 4630, 100, 'history', '—',
    '北欧海盗殖民冰岛、格陵兰，一度抵达北美。'),
  MR('mr-mongol', '蒙古西征', 'japheth', [105, 47], [40, 48], 4970, 60, 'history', '—',
    '1206年成吉思汗统一蒙古，铁骑横扫欧亚。'),
  MR('mr-polynesian', '波利尼西亚人', 'shem', [125, -5], [-140, -15], 4500, 800, 'history', '—',
    '南岛语族驾独木舟横渡太平洋，定居诸岛。'),
  MR('mr-colonies', '欧洲殖民美洲', 'japheth', [-5, 40], [-70, 10], 5253, 150, 'history', '—',
    '1492年后西班牙、葡萄牙、英法殖民新大陆。'),
  MR('mr-puritan', '清教徒', 'faithful', [-1, 52], [-71, 42], 5381, 30, 'history', '—',
    '1620年五月花号载清教徒抵普利茅斯，为信仰自由建立新英格兰。'),
  // ── 宣教路线：差会差遣 → 工场落地 ──────────────────────────
  // start 为抵达年份（AM = 公元 + 3761），dur 是这段航程在图上推进的示意年数。
  // 起点是差会差遣地，终点是第一批同工落地处；跨太平洋的航段按真实航向取近路。
  MS('mr-xavier-goa', '沙勿略赴印度果阿', [-9.14, 38.72], [74.10, 15.20], 5303, 8,
    '1542年沙勿略（耶稣会）抵果阿，把福音站铺到印度西海岸与捕鱼海岸，1549年东行马六甲。'),
  MS('mr-xavier-japan', '沙勿略赴日本', [102.25, 2.19], [130.56, 31.60], 5310, 8,
    '1549年沙勿略自马六甲抵鹿儿岛，是日本第一位更正教以前的传教士；日本教会在其殉道后仍增长到数万。'),
  MS('mr-augustin-manila', '奥斯定会赴菲律宾', [-9.14, 38.72], [120.98, 14.60], 5326, 8,
    '1565年奥斯定会随船抵宿务，1571年马尼拉成为远东传教总站，并向中国、日本、越南遣人。'),
  MS('mr-ricci-beijing', '利玛窦入北京', [113.26, 23.13], [116.40, 39.90], 5362, 10,
    '1583年利玛窦自澳门入广东肇庆，1601年获准长驻北京，以学术与地图为媒把福音带入士大夫阶层。'),
  MS('mr-mep-tonkin', '外方传教会赴越南', [2.35, 48.85], [105.85, 21.03], 5419, 10,
    '1658年巴黎外方传教会受命赴东京（越南北部），本地教会与教理先生在此后百年顶住禁教。'),
  MS('mr-halle-tranquebar', '哈勒差会赴印度', [12.57, 55.68], [79.85, 11.20], 5467, 8,
    '1706年齐青巴尔格、赞臣在丹麦-哈勒差会差遣下抵坦贾武尔，更正教第一次有组织地向亚洲传教。'),
  MS('mr-carey-india', '克里赴印度', [-0.13, 51.50], [88.29, 22.75], 5554, 10,
    '1793年威廉·克里抵加尔各答—塞兰坡，译经四十余种，办学院与印刷所，近代宣教运动由此展开。'),
  MS('mr-lms-tahiti', '伦敦差会赴塔希提', [-0.13, 51.50], [-149.49, -17.55], 5558, 10,
    '1797年伦敦传差会「达夫号」抵塔希提，太平洋岛国宣教开始；此前岛民无文字，传教士为其造字译经。'),
  MS('mr-lms-tonga', '差会赴汤加', [-149.49, -17.55], [-174.50, -21.10], 5583, 8,
    '1799年利法克岛传教士被杀，1822年差会重返汤加，其后成为波利尼西亚最稳的教会区。'),
  MS('mr-cms-sierra', '英国差会赴西非', [-0.13, 51.50], [-13.00, 8.60], 5565, 8,
    '1804年英国差会（CMS）在弗里敦设站，被释奴与约罗巴人同工把教会带回西非海岸。'),
  MS('mr-morrison-canton', '马礼逊赴广州', [-0.13, 51.50], [113.26, 23.13], 5568, 8,
    '1807年马礼逊抵广州，译出第一部中文全本圣经（1823），米怜在麻六甲办《察世俗每月统记传》。'),
  MS('mr-abcfm-persia', '美部会赴波斯', [-70.90, 42.52], [45.12, 37.55], 5573, 12,
    '1812年美部会（ABCFM）差阿姆斯特朗、菲斯克赴波斯乌尔米耶，向东方亚述教会遗民与犹太人做工。'),
  MS('mr-judson-burma', '贾德逊赴缅甸', [-70.90, 42.52], [96.15, 16.87], 5574, 10,
    '1813年贾德逊夫妇抵仰光，受印于缅甸、译经于克伦族；1846年贾德逊殉于海上归途。'),
  MS('mr-marsden-nz', '马登赴新西兰', [151.21, -33.87], [174.10, -35.28], 5575, 8,
    '1814年马登自悉尼登新西兰岛屿湾，毛利人此后成为太平洋教会最活跃的一支。'),
  MS('mr-lms-madagascar', '差会赴马达加斯加', [-0.13, 51.50], [47.51, -18.91], 5579, 10,
    '1818年伦敦差会抵塔那那利佛，1835-1861年禁教期殉道者众，教会反成全国信徒最多之地。'),
  MS('mr-abcfm-syria', '美部会赴叙利亚', [-71.06, 42.36], [35.50, 33.90], 5580, 10,
    '1819年美部会抵贝鲁特，办叙利亚圣经学院与贝鲁特美国大学，红线回到保罗走过的安提阿路。'),
  MS('mr-hawaiian', '差会赴夏威夷', [-72.56, 42.83], [-155.94, 19.64], 5581, 10,
    '1820年「撒狄斯号」载康涅狄格青年差会抵科纳，两年内夏威夷岛上立起第一座会堂。'),
  MS('mr-methodist-argentina', '卫理公会赴阿根廷', [-0.13, 51.50], [-58.38, -34.60], 5583, 10,
    '1822年前后拉蒂莫尔、威廉斯在布宜诺斯艾利斯建英文礼拜堂，拉丁美洲更正教由此起头。'),
  MS('mr-abcfm-egypt', '美部会赴埃及', [-71.06, 42.36], [29.92, 31.20], 5584, 10,
    '1823年邓普尔顿入亚历山大港，美部会随后沿尼罗河上到开罗与上埃及——古亚历山大学教的故地。'),
  MS('mr-glasgow-safrica', '苏格兰差会赴南非', [-4.25, 55.86], [18.42, -33.93], 5585, 10,
    '1824年苏格兰差会在开普殖民地开教，深入科萨人地区，班图文学与地方教会由此而生。'),
  MS('mr-brantley-siam', '美部会赴暹罗', [-71.06, 42.36], [100.50, 13.75], 5589, 12,
    '1828年布拉特利、马通抵曼谷，办出第一份泰文印刷品与泰文圣经，教会至今存留。'),
  MS('mr-lms-samoa', '伦敦差会赴萨摩亚', [-149.49, -17.55], [-171.75, -13.83], 5591, 10,
    '1830年约翰·威廉姆斯自塔希提到萨摩亚，萨摩亚成为波利尼西亚神学院的母港。'),
  MS('mr-lms-erromango', '差会赴新赫布里底', [-0.13, 51.50], [167.40, -19.50], 5596, 8,
    '1835年差会登埃拉皮岛，1839年约翰·威廉姆斯在此殉道——殉血成为美拉尼西亚教会的种子。'),
  MS('mr-wesleyan-fiji', '卫理公会赴斐济', [151.21, -33.87], [177.95, -17.57], 5597, 10,
    '1835-1836年卫理公会在劳托卡、莱克巴立足，斐济此后是太平洋信徒比例最高之地之一。'),
  MS('mr-basel-indonesia', '巴塞尔差会赴印尼', [7.59, 47.56], [109.33, -0.03], 5604, 12,
    '1843年巴塞尔差会入西加里曼丹（坤甸），华人与达雅克人教会是其果子，印尼更正教源头之一。'),
  MS('mr-chile', '英国差会赴智利', [-0.13, 51.50], [-71.40, -33.00], 5606, 10,
    '1845-1846年特朗布尔等在瓦尔帕莱索设学校与礼拜堂，南美太平洋沿岸的更正教由此开始。'),
  MS('mr-freeschurch-calabar', '自由教会赴尼日利亚', [-4.25, 55.86], [8.33, 4.95], 5607, 10,
    '1846年苏格兰自由教会差瓦德尔抵卡拉巴尔，1857年乘「普莱亚德号」上尼格尔河，非洲内陆教会起头。'),
  MS('mr-abcfm-fuzhou', '美部会赴福州', [-71.06, 42.36], [119.30, 26.08], 5609, 10,
    '1847年底部会尔、鲍文抵福州，五口通商后第一批新教站落地；福建后来成为中国信徒最密的省。'),
  MS('mr-umca-eafrica', '差会赴东非', [-0.13, 51.50], [38.50, -6.50], 5624, 10,
    '1863年英国差会（UMCA）自桑给巴尔渡海在巴加莫约上岸，赎回奴隶建村立校，教会伸入东非内陆。'),
  MS('mr-cim-taiwan', '长老会赴台湾', [-0.13, 51.50], [120.30, 22.75], 5626, 10,
    '1860年李庥先在厦门，1865年马雅各自打狗登陆，英国长老会把教会带到台湾南部平埔族与闽南人中间。'),
  MS('mr-cim-hangzhou', '内地会赴杭州', [-0.13, 51.50], [120.15, 30.28], 5627, 14,
    '1865年戴德生立内地会，1866年「兰茂密尔号」载二十余人入中国内陆，杭州、湖州、扬州相继开站。'),
  MS('mr-methodist-brazil', '监理会赴巴西', [-74.01, 40.71], [-43.17, -22.91], 5628, 12,
    '1867年美国监理会差普尔顿、弗莱彻抵里约，葡语礼拜堂与第一间卫理教会由此而立。'),
  MS('mr-canadian-japan', '加拿大长老会赴日本', [-79.38, 43.65], [139.64, 35.45], 5633, 10,
    '1872年亚历山大抵横滨，明治开禁后日本更正教迅速立起；内村鉴三、植村正久出自这一代。'),
  MS('mr-canadian-manchuria', '加拿大长老会赴东北', [-79.38, 43.65], [123.43, 41.80], 5634, 12,
    '1872-1873年罗约翰、克尔以奉天、营口为站，向满洲与朝鲜侨民传道，朝鲜大复兴的引线在此接上。'),
  MS('mr-korea', '美国长老会赴朝鲜', [-74.01, 40.71], [126.98, 37.57], 5646, 10,
    '1885年施格兰、阿朋齐勒复活节抵汉城，办医院与学校；1907年平壤大复兴，朝鲜成为宣教士派出地。'),
  MS('mr-ng-newguinea', '圣公会赴新几内亚', [151.21, -33.87], [147.18, -9.44], 5647, 10,
    '1885年美拉尼西亚差会在戴阿里开教，美拉尼西亚兄弟团随后遍及巴布亚群岛。'),
];

// ── 地标：会幕、圣殿、巴别与主要教堂，标注出现与消失时间 ─────────
// from/to 为 AM 年；to=null 表示存留至今。等级 ●/◐/◆。
const LM = (id, name, lon, lat, from, to, tier, ref, note, icon = 'temple') =>
  ({ id, name, loc: [lon, lat], from, to, tier, ref, note, icon });

export const LANDMARKS = [
  LM('lm-babel', '巴别城 · 巴别塔', 44.4, 32.5, 1757, 1948, 'scripture', '创11:1-9',
    '「那时天下人的口音言语都是一样。」他们往东边迁移，在示拿地建造城和塔，塔顶通天。耶和华在那里变乱口音，众人就分散在全地。法勒（「分地」之意）即生在这段时期。塔的位置为 ○ 推测。'),
  LM('lm-tabernacle', '会幕 · 示罗', 35.25, 32.05, 2488, 2700, 'scripture', '书18:1;撒上4:3',
    '出旷野后全会众在示罗设立会幕（书18:1）。约柜后被非利士人掳去，示罗废弃。更早的旷野会幕随营地移动（出40）。', 'tabernacle'),
  LM('lm-temple1', '第一圣殿（所罗门）', 35.23, 31.78, 2928, 3176, 'scripture', '王上6:1;王下25:9',
    '出埃及后480年、所罗门在位第四年开工（约公元前966年）。公元前586年被巴比伦焚毁。'),
  LM('lm-temple2', '第二圣殿', 35.23, 31.78, 3246, 3830, 'scripture', '拉6:15;太24:1-2',
    '公元前516年重建完成，希律扩建。公元70年罗马军队焚毁，仅余西墙。耶稣在其中教训人。'),
  LM('lm-hagia-sophia', '圣索菲亚大教堂', 28.98, 41.01, 4298, null, 'history', '—',
    '公元537年查士丁尼建成，君士坦丁堡牧首座堂。1453年后改为清真寺，今为博物馆/清真寺。', 'church'),
  LM('lm-stpeter', '圣彼得大教堂', 12.45, 41.90, 5387, null, 'history', '—',
    '公元1626年重建竣工，罗马天主教中心。原址传为彼得殉道处。', 'church'),
  LM('lm-notredame', '巴黎圣母院', 2.35, 48.85, 5106, null, 'history', '—',
    '公元1345年基本建成，法国哥特式主教座堂。2019年火灾后修复。', 'church'),
  LM('lm-westminster', '威斯敏斯特教堂', -0.13, 51.50, 5030, null, 'history', '—',
    '公元1269年重建祝圣，英国君主加冕与安葬之地。', 'church'),
];

// 现代民族的基督徒比例（○模型推测，用于渲染红色部分）
// 数值为大致区域估计，不是精确统计。
// 注意：MODERN_FAITH_SHARE 现在在 modern-data.js 中直接定义在每个国家的 faithShare 字段
export const MODERN_FAITH_SHARE = {}; // 保留向后兼容，实际数据在 modern-data.js

// ── 世界人口锚点：对数插值，洪水处是唯一的断崖 ──────────────────
// 除洪水前峰值可调外，其余锚点取常用历史估计；全部标 ○模型推测。
export const POP_ANCHORS = [
  { am: 1,    pop: 2 },
  { am: 130,  pop: 60 },
  { am: 400,  pop: 5e3 },
  { am: 800,  pop: 1e5 },
  { am: 1200, pop: 1e6 },
  { am: 1600, pop: null },   // null = 由滑杆决定的洪水前峰值
  { am: 1655, pop: null },
  { am: 1656, pop: 8 },
  { am: 1657, pop: 8 },
  { am: 1700, pop: 300 },
  { am: 1757, pop: 1.5e4 },
  { am: 1948, pop: 2e6 },
  { am: 2448, pop: 2e7 },
  { am: 3000, pop: 6e7 },
  { am: 3761, pop: 2.2e8 },
  { am: 4261, pop: 2.0e8 },
  { am: 4761, pop: 3.0e8 },
  { am: 5261, pop: 5.0e8 },
  { am: 5561, pop: 1.0e9 },
  { am: 5761, pop: 6.1e9 },
  { am: 5787, pop: 8.1e9 },
];

export const FLOOD_PEAK_PRESETS = [
  { label: '保守 · 1千万', value: 1e7 },
  { label: '中等 · 1亿', value: 1e8 },
  { label: '高 · 10亿', value: 1e9 },
  { label: '极高 · 70亿', value: 7e9 },
];