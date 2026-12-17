/* 数据类型取值速查：str / list / tuple / dict / set / 数值 / 迭代器 —— 怎么取、取不到怎么办 */
window.MODULES = window.MODULES || [];

MODULES.push({
  id: 'data-access', name: '数据类型取值', icon: '🎣', category: '文件与系统',
  doc: 'https://docs.python.org/zh-cn/3/library/stdtypes.html',
  desc: '内置数据类型的常见取值方法：索引切片、拆分查找、字典与解包、安全取值（取不到不报错）、取前 N 个。',
  install: false,
  aliases: ['取值', '取数', '索引', '下标', '切片', '解包', '安全取值', '字典取值', 'data-access'],
  tips: [
    '取值前先想清楚三件事：<b>按位置还是按键</b>、<b>取一个还是一组</b>、<b>取不到时要报错还是给默认值</b>。',
    '坑几乎都出在"取不到的时候"：有的抛异常（下标越界、d[k]、.index），有的悄悄返回 None / 空 / -1（.get、切片、find）——下面各表都写明了取不到时的行为。',
    'NumPy 数组和 DataFrame 的取值（arr[i, j] / .loc / .iloc / .at / 布尔筛选）见「NumPy vs Pandas」对比页的「取数与索引对照」；字符串拆分、格式化见「内置函数速查」。',
  ],
  entries: [
    {
      name: '取值总览',
      sig: '各类型取值方式速览：按位置 / 按键 / 按条件 / 遍历 / 取不到时',
      brief: '一张表看全：每种数据类型能怎么取、不能怎么取、取不到时是报错还是悄悄给空值。',
      table: {
        title: '内置数据类型取值方式总览',
        head: ['数据类型', '按位置取', '按键 / 条件取', '遍历取全部', '取不到时'],
        code: [1, 2, 3, 4],
        w: [11, 23, 25, 19, 22],
        rows: [
          ['str', "s[0] / s[-1] / s[1:4]", "s.split(',')[1] / s.find('x')", 'for ch in s', '下标越界 IndexError；切片越界得空串；find 得 -1'],
          ['list', "lst[0] / lst[-2:] / lst[::2]", "lst.index(v) / next(x for x in lst if 条件)", 'for x in lst / enumerate(lst)', 'IndexError；.index 找不到 ValueError'],
          ['tuple', 't[0] / a, b = t', '同 list', 'for x in t', '同 list'],
          ['dict', 'list(d)[0]（先转列表）', "d[k] / d.get(k, 默认) / k in d", 'for k in d / for k, v in d.items()', "d[k] 抛 KeyError；.get 返回默认值"],
          ['set', '不支持（无序）', 'x in s / s & t', 'for x in s', 'in 返回 False；下标取值 TypeError'],
          ['数值', '—', 'int(x) / round(x, n) / divmod(a, b)', '—', "int('abc') 抛 ValueError；除零 ZeroDivisionError"],
          ['生成器 / 迭代器', '不支持（不能切片）', 'next(it, 默认)', 'for x in it', 'next(it) 抛 StopIteration；只能遍历一次'],
        ],
      },
      examples: [
        { title: '', code: `s = 'abcdef'
lst = [10, 20, 30]
d = {'Si': 45.7, 'Ca': 8.3}
st = {2, 1, 3}

s[0], s[-2:]                 # -> ('a', 'ef')        按位置
lst[1], lst[::-1]            # -> (20, [30, 20, 10])
d['Si'], d.get('Fe', 0)      # -> (45.7, 0)          按键, 取不到给默认值
2 in st                      # -> True               集合只回答"有没有"` },
      ],
      pitfalls: [
        '能按下标取的只有<b>序列</b>（str / list / tuple / bytes）：dict 按键取、set 只能判断存在不存在、生成器只能 <code>next()</code>。',
        '下标从 0 数，负数从末尾数（-1 是最后一个）；<b>切片越界不报错</b>，拿不到就给空序列。',
      ],
      related: ['索引与切片', '列表查找取值', '字典取值', '常用对象取值入口'],
      tags: ['取值', '索引', '总览'],
    },
    {
      name: '索引与切片',
      aliases: ['slice', '下标', '负索引', '倒序'],
      sig: "s[i] / s[-1] / s[start:stop:step]   —— str、list、tuple 共用一套下标写法",
      brief: '按位置取：取第几个、取最后几个、隔一个取一个、倒序。',
      table: {
        title: '下标与切片写法（以 s = abcdef 为例）',
        head: ['写法', '含义', '示例', '结果'],
        code: [0, 2, 3],
        w: [16, 30, 30, 24],
        rows: [
          ['s[0]', '第 1 个', 's[0]', "'a'"],
          ['s[-1]', '最后 1 个', 's[-1]', "'f'"],
          ['s[1:4]', '下标 1 到 3（左闭右开）', 's[1:4]', "'bcd'"],
          ['s[:3]', '开头 3 个', 's[:3]', "'abc'"],
          ['s[-3:]', '末尾 3 个', 's[-3:]', "'def'"],
          ['s[::2]', '每隔一个取一个', 's[::2]', "'ace'"],
          ['s[::-1]', '倒序', 's[::-1]', "'fedcba'"],
          ['s[3:0:-1]', '倒着取下标 3 到 1', 's[3:0:-1]', "'dcb'"],
          ['s[4:100]', '切片越界不报错，有多少给多少', 's[4:100]', "'ef'"],
          ['s[10]', '下标越界', 's[10]', 'IndexError'],
          ['s[-0]', '陷阱：-0 就是 0', 's[-0]', "'a'（不是最后一个）"],
        ],
      },
      examples: [
        { title: '基础取法', code: `s = 'abcdef'
lst = [0, 1, 2, 3, 4, 5]

s[0], s[-1]                  # -> ('a', 'f')
s[1:4], s[:3], s[-3:]        # -> ('bcd', 'abc', 'def')
s[::2], s[::-1]              # -> ('ace', 'fedcba')
lst[1:4]                     # -> [1, 2, 3]
lst[-2:]                     # -> [4, 5]
lst[::2]                     # -> [0, 2, 4]

lst[:10]                     # -> [0, 1, 2, 3, 4, 5]   列表不够长也不报错` },
        { title: '切片是浅拷贝；列表还能切片赋值', code: `# 切片得到新对象: 外层是新的, 内层元素仍然共享
a = [[1], [2]]
b = a[:]                     # 等价于 a.copy() / list(a)
b[0].append(9)
a                            # -> [[1, 9], [2]]        a 也跟着变了

# 列表支持切片赋值(原地替换, 长度可变); 字符串、元组不可变, 不支持
x = [0, 1, 2, 3, 4]
x[1:3] = ['x']
x                            # -> [0, 'x', 3, 4]` },
      ],
      pitfalls: [
        '<b>左闭右开</b>：<code>s[1:4]</code> 取下标 1、2、3；<code>s[i:i+n]</code> 取 n 个。',
        '下标越界抛 IndexError，但<b>切片越界不报错</b>、有多少给多少——用 <code>lst[:5]</code> 取"前 5 个"时不会因为列表短而报错。',
        '<code>s[-0]</code> 等于 <code>s[0]</code>（-0 就是 0），不是最后一个。',
        '步长为负（倒着取）时起点要在终点右边：<code>s[1:3:-1]</code> 得到空串。',
        '切片是<b>浅拷贝</b>：嵌套的子列表仍然共享；字符串、元组不能 <code>s[0] = "x"</code>（TypeError）。',
      ],
      related: ['取值总览', '字符串取段', '取前N与排行'],
      tags: ['索引', '切片', '下标', '倒序'],
    },
    {
      name: '字符串取段',
      aliases: ['split', 'partition', 'find', '取第几段', '正则提取'],
      sig: "s.split(sep, maxsplit)[i] / s.partition(sep) / s[i:j] / s.find(sub) / re.search(p, s).group(n)",
      brief: '从字符串里取一段：按分隔符取第几段、取两个标记之间的内容、按固定宽度取、正则提取。',
      table: {
        title: '按需求取字符串（以 f = 2026-12-17_report_v2.txt 为例）',
        head: ['需求', '写法', '结果'],
        code: [1, 2],
        w: [26, 38, 36],
        rows: [
          ['按分隔符拆开取第 1 段', "f.split('_')[0]", "'2026-12-17'"],
          ['取最后一段', "f.rsplit('_', 1)[-1]", "'v2.txt'"],
          ['只拆一次，取后半部分', "f.split('_', 1)[1]", "'report_v2.txt'"],
          ['拆成（前 / 分隔符 / 后）三段', "f.partition('_')", "('2026-12-17', '_', 'report_v2.txt')"],
          ['按位置取（年 / 月 / 日）', 'f[:4], f[5:7], f[8:10]', "'2026', '12', '17'"],
          ['去掉扩展名', "f.rsplit('.', 1)[0]", "'2026-12-17_report_v2'"],
          ['找子串的位置', "f.find('report') / f.rfind('_')", '11 / 17'],
          ['取两个标记之间的内容', "t[t.find('(') + 1:t.find(')')]   # t = 'ab(cd)ef'", "'cd'"],
          ['正则提取（有格式时首选）', "re.search(r'v(\\d+)', f).group(1)", "'2'"],
          ['正则提取全部数字', "re.findall(r'\\d+', f)", "['2026', '12', '17', '2']"],
          ['键值对文本转字典', "dict(p.split('=') for p in 'a=1,b=2'.split(','))", "{'a': '1', 'b': '2'}"],
        ],
      },
      examples: [
        { title: '常用取法', code: `f = '2026-12-17_report_v2.txt'

f.split('_')                      # -> ['2026-12-17', 'report', 'v2.txt']
f.split('_', 1)[1]                # -> 'report_v2.txt'
f.rsplit('_', 1)[-1]              # -> 'v2.txt'
f.partition('_')[2]               # -> 'report_v2.txt'
f[:4], f[5:7], f[8:10]            # -> ('2026', '12', '17')

import re
re.search(r'v(\\d+)', f).group(1)          # -> '2'
re.findall(r'\\d+', f)                    # -> ['2026', '12', '17', '2']` },
        { title: '取不到时的三种"静默"表现（坑）', code: `t = 'ab(cd)ef'
t[t.find('(') + 1:t.find(')')]    # -> 'cd'

'abc'.find('x')                   # -> -1          找不到给 -1, 不报错
'abcd'[:'abcd'.find('x')]         # -> 'abc'       -1 被当成"倒数第一个之前", 悄悄切错
'abc'.split('x')                  # -> ['abc']     找不到分隔符也不报错
'abc'.split('x')[1]               # -> IndexError  取第 2 段时才报错` },
      ],
      pitfalls: [
        '<b><code>find</code> 找不到返回 -1、<code>split</code> 找不到分隔符不报错</b>（返回只含原串的列表）：拿 -1 去切片会悄悄切错，取第 2 段 <code>[1]</code> 才 IndexError。先判断 <code>if i >= 0</code> 或 <code>len(parts)</code>。',
        '要"找不到就报错"的版本是 <code>str.index</code>（找不到抛 ValueError）——和列表的 <code>.index</code> 行为一致，但和 <code>str.find</code> 不一致。',
        '文件名的各部分别手写切片：<code>pathlib.Path</code> 的 <code>.stem / .suffix / .parent</code> 更稳（见 pathlib 模块）。',
        '格式稍有规律就用正则 <code>re.search(...).group(1)</code>；匹配失败返回 None，直接 <code>.group()</code> 会 AttributeError。',
      ],
      related: ['索引与切片', '列表查找取值', '常用对象取值入口'],
      tags: ['字符串', 'split', 'partition', 'find', '正则'],
    },
    {
      name: '列表查找取值',
      aliases: ['index', '查找', '筛选', '条件取值', 'max key'],
      sig: "lst.index(v) / next((x for x in lst if 条件), 默认) / [x for x in lst if 条件] / max(lst, key=)",
      brief: '按值或按条件从列表里取：取下标、取第一个满足的、取所有满足的、取最大的一项。',
      table: {
        title: '按需求取列表（以 lst = [10, 20, 30, 20, 40] 为例）',
        head: ['需求', '写法', '取不到时'],
        code: [1, 2],
        w: [28, 50, 22],
        rows: [
          ['取某个值的下标（第一个）', 'lst.index(20)   # -> 1', 'ValueError'],
          ['从下标 2 往后找', 'lst.index(20, 2)   # -> 3', 'ValueError'],
          ['取所有匹配的下标', '[i for i, x in enumerate(lst) if x == 20]   # -> [1, 3]', '返回 []'],
          ['取第一个满足条件的元素', 'next((x for x in lst if x > 25), None)   # -> 30', '返回给的默认值'],
          ['取所有满足条件的元素', '[x for x in lst if x > 25]   # -> [30, 40]', '返回 []'],
          ['取满足条件的下标', 'next((i for i, x in enumerate(lst) if x > 25), None)   # -> 2', '返回默认值'],
          ['取最大值 / 最小值', 'max(lst) / min(lst)   # -> 40 / 10', '空列表 ValueError（可给 default=）'],
          ['按某字段取最大的一项', "max(rows, key=lambda r: r['value'])", '空列表 ValueError'],
          ['把某字段取成一列', "[r['name'] for r in rows]", '返回 []'],
          ['出现次数', 'lst.count(20)   # -> 2', '返回 0，不报错'],
          ['是否存在', '30 in lst   # -> True', 'False'],
          ['取出并移除（末尾 / 指定位置）', 'lst.pop() / lst.pop(0)', '空列表或越界 IndexError'],
        ],
      },
      examples: [
        { title: '对象列表：取一列、按字段找、按字段取最大', code: `rows = [
    {'name': 'SiO2', 'value': 45.7},
    {'name': 'CaO', 'value': 8.3},
    {'name': 'Fe2O3', 'value': 3.1},
]

[r['name'] for r in rows]                     # -> ['SiO2', 'CaO', 'Fe2O3']

# 按字段找第一条 (找不到给 None, 不报错)
next((r for r in rows if r['name'] == 'CaO'), None)
# -> {'name': 'CaO', 'value': 8.3}
next((r['value'] for r in rows if r['name'] == 'K'), None)    # -> None

# 取某字段最大的一项
max(rows, key=lambda r: r['value'])           # -> {'name': 'SiO2', 'value': 45.7}` },
        { title: '普通列表：下标 / 条件 / 极值', code: `lst = [10, 20, 30, 20, 40]

lst.index(20)                     # -> 1            第一个匹配
lst.index(20, 2)                  # -> 3            从下标 2 往后
[i for i, x in enumerate(lst) if x == 20]   # -> [1, 3]   所有匹配的下标

[x for x in lst if x > 25]        # -> [30, 40]
next((x for x in lst if x > 25), None)   # -> 30     只第一个
next((i for i, x in enumerate(lst) if x > 25), None)   # -> 2   第一个的下标

max(lst), min(lst)                # -> (40, 10)
max([], default=0)                # -> 0            空列表不报错
lst.count(20)                     # -> 2` },
      ],
      pitfalls: [
        '<code>lst.index(v)</code> 只返回<b>第一个</b>匹配，找不到抛 ValueError（不是 -1）；要所有下标用 <code>[i for i, x in enumerate(lst) if x == v]</code>。',
        '<code>next(生成器)</code> 不带默认值时，找不到会抛 StopIteration；日常一律写 <code>next(..., None)</code>。',
        '<code>max([])</code> / <code>min([])</code> 抛 ValueError，可给 <code>max(lst, default=0)</code>。',
        '<code>in</code> 对列表是逐个比较（O(n)）：成员判断非常频繁时先把列表转成 set。',
      ],
      related: ['取值总览', '字符串取段', '取前N与排行', '集合与去重'],
      tags: ['列表', 'index', '查找', '筛选', '条件取值'],
    },
    {
      name: '字典取值',
      aliases: ['dict', 'get', 'setdefault', '按键取值', '默认值'],
      sig: "d[k] / d.get(k, 默认) / d.setdefault(k, 默认) / d.pop(k) / d.items() / k in d",
      brief: '按键取值、给默认值、取出并删除、按键或按值查找、合并——重点看"键不存在"时的几种处理。',
      table: {
        title: '字典取值写法（以 d = {Si: 45.7, Ca: 8.3} 为例）',
        head: ['写法', '含义', '键不存在时'],
        code: [0],
        w: [30, 40, 30],
        rows: [
          ["d['Si']   # -> 45.7", '按键取值', '抛 KeyError'],
          ["d.get('Fe')", '按键取值', '返回 None'],
          ["d.get('Fe', 0)   # -> 0", '取值，没有就用默认值（不写入字典）', '返回默认值'],
          ["d.setdefault('Fe', 0)   # -> 0", '有则取原值；没有则<b>写入</b>默认值再返回', '返回默认值，并新增该键'],
          ["'Fe' in d   # -> False", '判断键是否存在', 'False'],
          ["d.pop('Fe', None)   # -> None", '取值并删除该键', '返回默认值（不给默认值则 KeyError）'],
          ["next(iter(d))   # -> 'Si'", '第一个键（按插入顺序）', '空字典抛 StopIteration'],
          ['d.items() / d.keys() / d.values()', '全部键值对 / 键 / 值', '空视图，不报错'],
          ['d | d2   # 3.9+', '合并成新字典（d2 覆盖同名键）', '—'],
        ],
      },
      examples: [
        { title: '按键取、判断存在、按值反查', code: `d = {'Si': 45.7, 'Ca': 8.3, 'Fe': 3.1}

d['Si'], d.get('Ca')             # -> (45.7, 8.3)
d.get('K', 0)                    # -> 0      没有这个键: 给默认值, 不报错也不写入
'K' in d                         # -> False

for k, v in d.items():           # 遍历键值对
    print(k, v)

# 按值反查键 (值不唯一时取第一个)
next(k for k, v in d.items() if v == 8.3)          # -> 'Ca'
next((k for k, v in d.items() if v == 99), None)   # -> None` },
        { title: '计数与分组：get 不写回，setdefault 会写回', code: `cnt = {}
for w in ['a', 'b', 'a']:
    cnt[w] = cnt.get(w, 0) + 1
cnt                              # -> {'a': 2, 'b': 1}

grp = {}
for k, x in [('a', 1), ('b', 2), ('a', 3)]:
    grp.setdefault(k, []).append(x)
grp                              # -> {'a': [1, 3], 'b': [2]}` },
      ],
      pitfalls: [
        '<code>d.get(k)</code> 返回 None 时分不清是"没有这个键"还是"值本来就是 None"；要区分用 <code>k in d</code>，或拿一个哨兵对象当默认值：<code>MISSING = object(); v = d.get(k, MISSING)</code>。',
        '<b><code>for k, v in d</code> 是错的</b>：遍历字典拿到的是键，要写 <code>d.items()</code>；键恰好是两个字符的字符串时甚至"能跑但结果错"。',
        '<code>d.get(k, 0)</code> 不写入字典，<code>d.setdefault(k, 0)</code> 会写入——只是读值用 get；计数 / 分组用 setdefault，或直接上 collections 的 Counter / defaultdict。',
      ],
      related: ['取值总览', '嵌套与安全取值', '解包取值', '常用对象取值入口'],
      tags: ['字典', 'dict', 'get', 'setdefault', '默认值'],
    },
    {
      name: '嵌套与安全取值',
      aliases: ['JSON 取值', 'dig', '链式 get', '取第一个元素', '不报错'],
      sig: "d['a'][0]['b'] / d.get('a', {}).get('b') / next(iter(x), None) / try-except (KeyError, TypeError)",
      brief: '多层 dict / list（如 JSON、配置）逐层取值，以及"可能为空、可能缺键"时的不报错写法。',
      table: {
        title: '嵌套取值与不报错写法（以 cfg = {db: {host: 10.0.0.1, port: 5432}} 为例）',
        head: ['场景', '写法', '说明'],
        code: [1],
        w: [26, 46, 28],
        rows: [
          ['逐层取嵌套值', "cfg['db']['host']", '任何一层缺失就 KeyError'],
          ['中间层可能缺失', "cfg.get('db', {}).get('host', 'localhost')", '中间层是 None / list 时仍会报错'],
          ['通用安全取值函数', 'dig(cfg, "db", "host", default="?")', '见示例：逐层下探，类型不对就返回默认值'],
          ['取第一个元素（可能为空）', 'next(iter(lst), None)', 'list / dict / set / 生成器通用'],
          ['统一兜底', "try: v = cfg['db']['host']", 'except (KeyError, TypeError): v = 默认值'],
          ['嵌套 JSON 取值', "data['list'][1]['id']", 'JSON 的对象是 dict、数组是 list，方括号混用'],
        ],
      },
      examples: [
        { title: '链式 get 能防什么、不能防什么', code: `cfg = {'db': {'host': '10.0.0.1', 'port': 5432}, 'debug': False}

cfg['db']['host']                              # -> '10.0.0.1'
cfg['cache']['host']                           # !! KeyError: 'cache'
cfg.get('cache', {}).get('host', 'localhost')  # -> 'localhost'   不报错

# 但中间层"存在却不是字典"时, 链式 get 照样报错:
{'db': None}.get('db', {}).get('host')         # !! AttributeError
{'db': []}.get('db', {})['host']               # !! TypeError` },
        { title: '通用安全取值函数 dig：缺失 / 越界 / 类型不对都返回默认值', code: `def dig(obj, *keys, default=None):
    """逐层取值: 任何一层缺失、越界或类型不对都返回 default"""
    for k in keys:
        if isinstance(obj, (dict, list, tuple)):
            try:
                obj = obj[k]
            except (KeyError, IndexError, TypeError):
                return default
        else:
            return default
    return obj


dig(cfg, 'db', 'host')                         # -> '10.0.0.1'
dig(cfg, 'cache', 'host', default='?')         # -> '?'
dig({'db': None}, 'db', 'host', default='?')   # -> '?'
dig({'rows': [{'id': 7}]}, 'rows', 0, 'id')    # -> 7
dig({'rows': []}, 'rows', 0, 'id')             # -> None` },
        { title: '可能为空时取第一个', code: `[3, 1][0]                  # -> 3    确定非空时最直接
next(iter([]), None)        # -> None 可能是空容器: 取不到给默认值
next(iter([]))              # !! StopIteration   不带默认值且为空 -> 报错` },
      ],
      pitfalls: [
        '链式 <code>.get()</code> 只防"键不存在"，不防"中间值是 None / list"：<code>{"db": None}.get("db", {}).get("host")</code> 抛 AttributeError。',
        '<code>next(iter(空容器))</code> 不带默认值会抛 StopIteration（在生成器函数里还会被转成 RuntimeError）——一律写 <code>next(iter(x), None)</code>。',
        '<code>x = d.get("port") or 8080</code>：port 为 0 时也会变成 8080（or 把 0、空串、False 都当假）。只想在 None 时兜底就分开写：<code>v = d.get("port"); port = 8080 if v is None else v</code>。',
      ],
      related: ['字典取值', '列表查找取值', '迭代器与生成器取值', '常用对象取值入口'],
      tags: ['嵌套', 'JSON', '安全取值', '默认值', 'dig'],
    },
    {
      name: '解包取值',
      aliases: ['unpack', '星号解包', '交换变量', '多变量赋值'],
      sig: 'a, b = seq / first, *rest = lst / a, b = b, a / for k, v in d.items() / f(*args, **kwargs)',
      brief: '一次性把容器里的多个值拆给多个变量：取首尾、交换、循环里拆键值对、把列表 / 字典摊成函数参数。',
      table: {
        title: '解包写法一览',
        head: ['写法', '作用', '示例 -> 结果'],
        code: [0, 2],
        w: [26, 32, 42],
        rows: [
          ['a, b = seq', '按位置拆开', 'x, y = (3, 4)   ->   x=3, y=4'],
          ['a, b = b, a', '交换两个变量', 'x, y = y, x'],
          ['a, *rest = seq', '取第一个，其余收进列表', 'h, *t = [1, 2, 3]   ->   h=1, t=[2, 3]'],
          ['*init, z = seq', '取最后一个', '*init, z = [1, 2, 3]   ->   z=3'],
          ['a, *_, z = seq', '只留首尾，中间丢弃', 'a=1, z=3'],
          ['a, = seq', '单元素序列拆成单个值', '(a,) = (5,)   ->   a=5（逗号不能少）'],
          ['for k, v in d.items()', '循环里直接拆键值对', '—'],
          ['for i, x in enumerate(lst)', '循环里同时拿序号和值', '—'],
          ['f(*lst) / f(**d)', '列表摊成位置参数 / 字典摊成关键字参数', 'list(range(*[1, 10, 2]))   ->   [1, 3, 5, 7, 9]'],
          ['[*a, *b] / {**a, **b}', '合并列表 / 合并字典', '字典同名键后者覆盖'],
          ['q, r = divmod(a, b)', '接收函数返回的多个值', 'q, r = divmod(7, 2)   ->   q=3, r=1'],
        ],
      },
      examples: [
        { title: '取首尾、丢弃中间、交换', code: `h, *t = [1, 2, 3, 4]          # h=1, t=[2, 3, 4]
*init, z = [1, 2, 3, 4]       # init=[1, 2, 3], z=4
a, *_, last = [1, 2, 3, 4]    # a=1, last=4
(h, t, init, z, a, last)      # -> (1, [2, 3, 4], [1, 2, 3], 4, 1, 4)

x, y = 3, 4
x, y = y, x                   # 交换
(x, y)                        # -> (4, 3)` },
        { title: '循环里解包、摊开成参数', code: `d = {'Si': 45.7, 'Ca': 8.3}
for k, v in d.items():        # 每轮拿到一对 (键, 值)
    print(k, v)

list(range(*[1, 10, 2]))      # -> [1, 3, 5, 7, 9]      等价于 range(1, 10, 2)
a, b = {'x': 1, 'y': 2}       # 解包字典得到的是键
(a, b)                        # -> ('x', 'y')` },
      ],
      pitfalls: [
        '个数对不上直接 <b>ValueError</b>（too many / not enough values to unpack）；元素个数不确定用 <code>*</code> 收集或先切片。',
        '一条赋值里 <code>*</code> 只能出现一次（<code>*a, *b = lst</code> 是语法错误）；用不到的值按惯例丢给 <code>_</code>。',
        '<code>a, = [5]</code> 和 <code>a = [5]</code> 不一样：前者 a 是 5，后者 a 是列表。',
        '解包字典得到的是<b>键</b>：<code>a, b = {"x": 1, "y": 2}</code> 得到 "x"、"y"；循环里要键值对写 <code>.items()</code>。',
      ],
      related: ['索引与切片', '字典取值', '取值总览'],
      tags: ['解包', 'unpack', '星号', '交换变量', 'enumerate'],
    },
    {
      name: '集合与去重',
      aliases: ['set', '去重', '交集', '并集', '差集'],
      sig: 'set(lst) / x in s / a & b | - ^ / list(dict.fromkeys(lst))',
      brief: '集合负责"有没有、重复不重复、两堆元素的交并差"；它没有下标，取单个元素没有意义。',
      table: {
        title: '集合常用写法（a = {1, 2, 3}，b = {2, 3, 4}，lst = [3, 1, 3, 2, 1]）',
        head: ['需求', '写法', '结果 / 说明'],
        code: [1, 2],
        w: [26, 40, 34],
        rows: [
          ['去重', 'set(lst)   # -> {1, 2, 3}', '结果无序'],
          ['去重且保留原顺序', 'list(dict.fromkeys(lst))   # -> [3, 1, 2]', '3.7+ 字典保序'],
          ['不重复的个数', 'len(set(lst))   # -> 3', '—'],
          ['是否存在', '2 in a   # -> True', 'O(1)，比列表快'],
          ['交集 / 并集', 'a & b   # -> {2, 3}', 'a | b   ->   {1, 2, 3, 4}'],
          ['差集（a 有 b 没有）', 'a - b   # -> {1}', '—'],
          ['对称差（只在其中一边）', 'a ^ b   # -> {1, 4}', '—'],
          ['是否子集', '{1} <= a   # -> True', '—'],
          ['对象列表按字段去重', 'uniq.setdefault(r["name"], r)', '见示例：同名字典只留第一条'],
        ],
      },
      examples: [
        { title: '', code: `lst = [3, 1, 3, 2, 1]
a, b = {1, 2, 3}, {2, 3, 4}

set(lst)                     # -> {1, 2, 3}
list(dict.fromkeys(lst))     # -> [3, 1, 2]     去重且保留出现顺序
len(set(lst))                # -> 3            不重复的个数

a & b, a | b                 # -> ({2, 3}, {1, 2, 3, 4})
a - b, a ^ b                 # -> ({1}, {1, 4})

# 对象列表按某个字段去重 (保留第一条)
rows = [{'name': 'Si', 'v': 1}, {'name': 'Ca', 'v': 2}, {'name': 'Si', 'v': 9}]
uniq = {}
for r in rows:
    uniq.setdefault(r['name'], r)
list(uniq.values())          # -> [{'name': 'Si', 'v': 1}, {'name': 'Ca', 'v': 2}]` },
      ],
      pitfalls: [
        '集合<b>无序、不能下标</b>：<code>{1, 2}[0]</code> 抛 TypeError；要"第一个"先 <code>sorted(s)</code> 或 <code>next(iter(s), None)</code>。',
        '元素必须<b>可哈希</b>：列表、字典、集合不能放进集合（TypeError: unhashable type）；元组可以。',
        '<code>set("abc")</code> 得到的是 <code>{"a", "b", "c"}</code>（按字符拆），想放一个整字符串要写 <code>{"abc"}</code> 或 <code>set(["abc"])</code>。',
        '<code>list(set(lst))</code> 的顺序不保证（数字、字符串常"看起来有序"是巧合），需要确定顺序用 <code>sorted(set(lst))</code> 或 <code>dict.fromkeys</code>。',
      ],
      related: ['列表查找取值', '取值总览', '取前N与排行'],
      tags: ['集合', 'set', '去重', '交集', '差集'],
    },
    {
      name: '数值取值',
      aliases: ['整数部分', '小数部分', '四舍五入', '取整', '进制转换', '按位'],
      sig: 'int(x) / round(x, n) / divmod(a, b) / x // 10**k % 10 / int(s, 进制) / ord(c) / chr(n)',
      brief: '从数值里"取"东西：整数部分、小数部分、某一位数字、商和余数、进制与字符编码转换、按位取位。',
      table: {
        title: '数值取值写法与结果',
        head: ['需求', '写法', '示例 -> 结果'],
        code: [1, 2],
        w: [28, 30, 42],
        rows: [
          ['取整数部分（向零截断）', 'int(x) / math.trunc(x)', 'int(3.9) -> 3；int(-3.9) -> -3'],
          ['向下 / 向上取整', 'math.floor(x) / math.ceil(x)', 'math.floor(-3.1) -> -4'],
          ['取小数部分', 'math.modf(x)[0]', 'math.modf(-3.75)   ->   (-0.75, -3.0)'],
          ['保留 n 位小数', 'round(x, n)', 'round(3.14159, 2) -> 3.14'],
          ['舍入到十 / 百 / 千位', 'round(x, -k)', 'round(1234.5678, -2) -> 1200.0'],
          ['商和余数', 'divmod(a, b)', 'divmod(7, 2) -> (3, 1)'],
          ['取某一位数字', 'x // 10**k % 10', '12345 // 10**2 % 10 -> 3（百位）'],
          ['拆成各个数位', '[int(c) for c in str(x)]', '12345   ->   [1, 2, 3, 4, 5]'],
          ['字符串按进制转整数', "int('ff', 16) / int('101', 2)", '255 / 5'],
          ['整数转进制字符串', 'hex(x) / oct(x) / bin(x)', "hex(255) -> '0xff'"],
          ['字符与编码互转', "ord('A') / chr(65)", "65 / 'A'"],
          ['按位取：第 k 位 / 低 8 位', '(x >> k) & 1 / x & 0xFF', '(0b1011 >> 1) & 1 -> 1；0x1F3 & 0xFF -> 243'],
        ],
      },
      examples: [
        { title: '', code: `import math

int(3.9), int(-3.9)                   # -> (3, -3)          截断, 不是四舍五入
math.floor(-3.1), math.ceil(3.1)      # -> (-4, 4)
math.modf(-3.75)                      # -> (-0.75, -3.0)    (小数部分, 整数部分)
round(3.14159, 2)                     # -> 3.14

divmod(7, 2)                          # -> (3, 1)           商, 余数
n = 12345
n % 10, n // 10**2 % 10, n // 10**4   # -> (5, 3, 1)        个位, 百位, 万位
[int(c) for c in str(n)]              # -> [1, 2, 3, 4, 5]

# 字符串 / 进制 / 编码
int('ff', 16), hex(255)               # -> (255, '0xff')
ord('A'), chr(65)                     # -> (65, 'A')

# 状态字按位取: 第 1 位、低 8 位、高 8 位
status = 0x1F3
(status >> 1) & 1, status & 0xFF, status >> 8   # -> (1, 243, 1)` },
      ],
      pitfalls: [
        '<code>int(3.9)</code> 是<b>截断</b>不是四舍五入；<code>round</code> 是银行家舍入（round(2.5)=2，round(3.5)=4），详见「内置函数速查」。',
        '负数的地板除和取模<b>符号跟除数</b>：<code>-7 // 3</code> 得 -3、<code>-7 % 3</code> 得 2；要"向零取余"用 <code>math.fmod(-7, 3)</code>（得 -1.0）。',
        '<code>int("3.5")</code> 抛 ValueError（不会自动截断），要先 <code>float()</code> 再 <code>int()</code>。',
        '浮点有误差：<code>0.1 + 0.2 != 0.3</code>、<code>round(2.675, 2)</code> 得 2.67；金额、精确小数用 <code>decimal.Decimal("0.1")</code>（传字符串，别传 float）。',
      ],
      related: ['字符串取段', '取值总览'],
      tags: ['数值', '取整', '小数部分', '进制', '按位', 'divmod'],
    },
    {
      name: '取前N与排行',
      aliases: ['top N', 'nlargest', 'most_common', '随机抽样', '排行'],
      sig: 'lst[:n] / heapq.nlargest(n, it, key=) / Counter.most_common(n) / random.sample(lst, n)',
      brief: '取前几个、后几个、最大 / 最小的 n 个、出现最多的 n 个、字典按值排行、随机抽 n 个。',
      table: {
        title: '排行与取前 N（以 lst = [40, 10, 30, 20]，d = {Si: 45.7, Ca: 8.3, Fe: 3.1, K: 1.2} 为例）',
        head: ['需求', '写法', '说明'],
        code: [1, 2],
        w: [28, 46, 26],
        rows: [
          ['前 n 个 / 后 n 个', 'lst[:2] / lst[-2:]   # -> [40, 10] / [30, 20]', '不足 n 个有多少给多少'],
          ['最大的 n 个 / 最小的 n 个', 'heapq.nlargest(2, lst)   # -> [40, 30]', 'heapq.nsmallest(2, lst)   ->   [10, 20]'],
          ['第 n 大的值', 'heapq.nlargest(2, lst)[-1]   # -> 30', 'n=1 时即 max(lst)'],
          ['出现最多的 n 个', "Counter('abracadabra').most_common(3)", "[('a', 5), ('b', 2), ('r', 2)]"],
          ['字典按值取前 n 个键', 'heapq.nlargest(2, d, key=d.get)   # -> [Si, Ca]', '只返回键'],
          ['字典按值排行（键值对）', "sorted(d.items(), key=lambda kv: kv[1], reverse=True)[:2]", "->[('Si', 45.7), ('Ca', 8.3)]"],
          ['对象列表按字段取前 n', "heapq.nlargest(2, rows, key=lambda r: r['value'])", '—'],
          ['随机抽 n 个（不重复）', 'random.sample(lst, 2)', 'n 大于长度抛 ValueError'],
          ['随机抽 n 个（可重复）', 'random.choices(lst, k=5)', '—'],
          ['每隔 k 个取一个', 'lst[::2]   # -> [40, 30]', '—'],
        ],
      },
      examples: [
        { title: '', code: `import heapq, random
from collections import Counter

lst = [40, 10, 30, 20]
lst[:2], lst[-2:]                  # -> ([40, 10], [30, 20])
heapq.nlargest(2, lst)             # -> [40, 30]
heapq.nsmallest(2, lst)            # -> [10, 20]
heapq.nlargest(2, lst)[-1]         # -> 30      第 2 大的值

d = {'Si': 45.7, 'Ca': 8.3, 'Fe': 3.1, 'K': 1.2}
heapq.nlargest(2, d, key=d.get)    # -> ['Si', 'Ca']      只要键
dict(sorted(d.items(), key=lambda kv: kv[1], reverse=True)[:2])
# -> {'Si': 45.7, 'Ca': 8.3}        键值对一起要

Counter('abracadabra').most_common(3)   # -> [('a', 5), ('b', 2), ('r', 2)]

random.seed(0)                     # 固定随机种子, 结果可复现
random.sample(lst, 2)              # -> [20, 10]` },
      ],
      pitfalls: [
        '<code>lst[-n:]</code> 在 n = 0 时返回<b>整个列表</b>（-0 就是 0）；n 可能取到 0 时用 <code>lst[len(lst) - n:]</code> 或先判断。',
        '<code>sorted(...)[:n]</code> 是全量排序；n 远小于总长时 <code>heapq.nlargest / nsmallest</code> 更快，且不改动原列表。',
        '<code>random.sample</code> 是<b>不放回</b>抽样，n 大于长度抛 ValueError；允许重复用 <code>random.choices(lst, k=n)</code>。',
        '<code>heapq.nlargest(n, d, key=d.get)</code> 返回的是键；要键值对用 <code>sorted(d.items(), ...)</code>。',
      ],
      related: ['列表查找取值', '索引与切片', '集合与去重'],
      tags: ['排行', 'top N', 'nlargest', 'most_common', '随机抽样'],
    },
    {
      name: '迭代器与生成器取值',
      aliases: ['next', 'islice', 'generator', 'map', 'zip', '一次性'],
      sig: 'next(it, 默认) / list(it) / itertools.islice(it, n) / for x in it',
      brief: '生成器、map / zip / 文件对象这类"一次性的迭代器"：不能下标、不能切片，只能 next 或遍历。',
      table: {
        title: '迭代器取值写法',
        head: ['需求', '写法', '说明'],
        code: [1],
        w: [28, 42, 30],
        rows: [
          ['取下一个', 'next(it)', '耗尽后抛 StopIteration'],
          ['取下一个，耗尽给默认值', 'next(it, None)', '推荐：不用 try'],
          ['全部取出', 'list(it) / tuple(it) / sum(it)', '一次取完即空'],
          ['取前 n 个', 'list(itertools.islice(it, n))', '生成器不能写 it[:n]'],
          ['跳过前 n 个', 'list(itertools.islice(it, n, None))', '—'],
          ['边取边处理（省内存）', 'for x in it', '不一次性载入内存'],
          ['读文件的第一行 / 剩余行', 'next(f) / list(f)', '文件对象也是迭代器'],
        ],
      },
      examples: [
        { title: '', code: `from itertools import islice

gen = (x * x for x in range(10))   # 生成器: 只能往前走, 不能回头

next(gen)                 # -> 0
next(gen, None)           # -> 1                  耗尽时返回 None, 不报错
list(islice(gen, 3))      # -> [4, 9, 16]         取 3 个 (生成器不支持切片)
list(gen)                 # -> [25, 36, 49, 64, 81]   剩下的全部
list(gen)                 # -> []                 已经取空了
next(gen, None)           # -> None

len(gen)                  # !! TypeError: object of type 'generator' has no len()` },
      ],
      pitfalls: [
        '迭代器<b>只能遍历一次</b>：<code>list(gen)</code>、<code>sum(gen)</code>、<code>for</code> 过一遍就空了；要反复用先存成列表。',
        '<code>len()</code>、下标、切片、<code>reversed()</code> 只对序列有效，对生成器都抛 TypeError。',
        '<code>map / zip / filter</code> 的结果和生成器一样是一次性的；<code>dict.keys() / items()</code> 视图则可以反复遍历。',
      ],
      related: ['嵌套与安全取值', '解包取值', '取值总览'],
      tags: ['迭代器', '生成器', 'next', 'islice', 'map', 'zip'],
    },
    {
      name: '常用对象取值入口',
      aliases: ['re Match', 'datetime 取值', 'Path 属性', 'Counter', 'namedtuple', 'bytes', 'Series', 'DataFrame'],
      sig: 're.Match / datetime / Path / Counter / namedtuple / dataclass / bytes / ndarray / Series / DataFrame',
      brief: '内置类型之外的常用对象，取值入口一行一个、点到为止（详细用法见对应模块）。',
      table: {
        title: '常用对象取值入口一览',
        head: ['对象', '取值写法', '示例 -> 结果', '详见'],
        code: [1, 2],
        w: [15, 37, 30, 18],
        rows: [
          ['正则匹配', 'm.group(1) / m.groups() / m.groupdict()', "re.search(r'(\\d+)-(\\d+)', '2026-12').groups()   ->   ('2026', '12')", 're 模块「分组」'],
          ['日期时间', 'dt.year / .month / .day / .hour', 'datetime(2026, 12, 17).month   ->   12', 'datetime 模块'],
          ['路径', 'p.name / p.stem / p.suffix / p.parent', "Path('a/report_v2.txt').stem   ->   'report_v2'", 'pathlib 模块「属性」'],
          ['计数器', "c['a']（缺失返回 0）", "Counter('aab')['z']   ->   0", 'collections 模块「Counter」'],
          ['命名元组', 't.x / t[0] / x, y = t', 'Point(1, 2).x   ->   1', 'collections 模块'],
          ['dataclass', 'obj.字段 / asdict(obj)', "asdict(obj)   ->   {'host': 'localhost', ...}", 'dataclasses 模块'],
          ['bytes', 'b[0] / b.decode()', "b'AB'[0]   ->   65（int，不是 str）", '—'],
          ['环境变量', "os.environ.get('KEY', 默认)", '缺失返回默认值，不报错', 'os 模块「environ」'],
          ['枚举', 'Color.RED.value / .name', 'Color.RED.value   ->   1', '标准库 enum'],
          ['NumPy 数组', 'arr[1, 2] / arr[:, 1] / arr[arr > 3]', 'np.arange(6).reshape(2, 3)[1, 2]   ->   5', 'numpy「索引切片」/ 对比页'],
          ['Series', "s['k'] / .loc['k'] / .iloc[0] / .at['k']", "pd.Series({'a': 1})['a']   ->   1", 'pandas「loc-iloc」/ 对比页'],
          ['DataFrame', "df['列'] / df.loc[行, 列] / df.iloc[行号, 列号] / df.at[行, 列]", "df.loc[1, 'value']   ->   标签为 1 的行、value 列", 'pandas「loc-iloc」/ 对比页'],
        ],
      },
      examples: [
        { title: '', code: `import re
from collections import Counter, namedtuple
from datetime import datetime
from pathlib import Path

re.search(r'(\\d+)-(\\d+)', '2026-12').groups()     # -> ('2026', '12')
datetime(2026, 12, 17).month                      # -> 12
Path('a/report_v2.txt').stem                      # -> 'report_v2'
Counter('aab')['z']                               # -> 0      缺失不报错
Point = namedtuple('Point', 'x y')
Point(1, 2).x                                     # -> 1
b'AB'[0]                                          # -> 65     是整数, 不是 'A'` },
      ],
      pitfalls: [
        '正则匹配失败返回 <b>None</b>，直接 <code>.group()</code> 会 AttributeError：先 <code>if m:</code>。',
        '<code>Counter[缺失键]</code> 返回 0 且<b>不会新增键</b>；<code>defaultdict</code> 访问缺失键则会新增。',
        '<code>b"AB"[0]</code> 得到的是整数 65，不是字符串 "A"；要字符先 <code>b.decode()</code>。',
        'pandas 取单个值用 <code>.at[行标签, 列名]</code> / <code>.iat[行号, 列号]</code>，取多值用 <code>.loc / .iloc</code>（见 pandas 模块）。',
      ],
      related: ['取值总览', '字符串取段', '字典取值', '数值取值'],
      tags: ['入口', 're', 'datetime', 'Path', 'Counter', 'bytes', 'pandas'],
    },
  ],
});
