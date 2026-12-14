/* plotly：交互式图表（悬停/缩放/拖动） */
window.MODULES = window.MODULES || [];

MODULES.push({
  id: 'plotly', name: 'plotly', icon: '✨', category: '数据可视化',
  doc: 'https://plotly.com/python/',
  desc: '交互式图表：悬停看值、框选缩放、导出可点击的 HTML；仪表盘(streamlit/gradio)里嵌图首选之一。',
  install: 'pip install plotly',
  aliases: ['交互图', 'express', 'px', 'go', 'graph_objects', '悬停', 'hover', '分面', 'facet', '动画', '热力图', '饼图', '双轴', 'imshow', '组合图', '参考线', '3D', '桑基', '树状图', '日期筛选', 'rangeslider', '联动', '选型'],
  tips: [
    '与 matplotlib/pyecharts 的分工：论文/报告静态图用 matplotlib，网页交互图 plotly 与 pyecharts 二选一。',
    '上手路径：<b>plotly.express</b>（一行一图，吃 DataFrame，自带分面/动画/边缘图）→ 复杂混搭或定制再下探 <code>plotly.graph_objects (go)</code> 与 <code>make_subplots</code>。',
    '修改图表认清三层：<code>update_layout</code> 改整图布局、<code>update_traces</code> 改数据系列样式、<code>update_xaxes/yaxes</code> 改坐标轴。',
  ],
  entries: [
    {
      name: 'express', sig: "import plotly.express as px / px.scatter(df, x=, y=, color=, size=) / fig.show()",
      brief: 'express 快速作图：一行出交互散点/折线/柱状。',
      examples: [
        { title: '', code: `import plotly.express as px

fig = px.scatter(df,
    x='energy', y='counts',
    color='sample',            # 按该列自动分组配色
    size='sigma',              # 点大小映射
    hover_data=['单位'],        # 悬停额外显示的列
    log_y=True,                # 对数轴
    template='plotly_white')   # 白底简洁主题
fig.show()                     # 浏览器打开, 可缩放/框选/导出 PNG` },
      ],
      pitfalls: [
        'express 吃的是<b>长表</b>(tidy)格式：一行一个点、分组靠 color 列，宽表先 melt（宽表多列也能传 <code>y=["col1", "col2"]</code>）。',
        '数据量大(几十万点)交互会卡：先降采样，或 <code>px.scatter(..., render_mode="webgl")</code> 走 GPU 绘制。',
      ],
      related: ['layout', '分面与动画', 'hover悬停定制', 'graph_objects基础'],
      tags: ['交互图', '散点', 'express'],
    },
    {
      name: 'layout', sig: "fig.update_layout(title=, xaxis_title=, legend=) / fig.update_traces(...)",
      brief: '布局与细节调整：标题轴、图例位置、字体。',
      examples: [
        { title: '', code: `fig.update_layout(
    title='XRF 谱图对比',
    xaxis_title='能量 (keV)', yaxis_title='计数',
    legend=dict(orientation='h', y=1.08),      # 图例横排放顶部
    font=dict(size=14, family='Microsoft YaHei'),
    width=900, height=450,
    template='plotly_white',
)
fig.update_traces(marker=dict(opacity=0.7, line=dict(width=0.5)))
fig.update_xaxes(range=[0, 25])                # 固定坐标范围` },
      ],
      pitfalls: [
        'update_layout 改"整图布局"，update_traces 改"数据点/线条样式"，改不生效先确认改的是哪一层。',
        '导出 PNG 时中文变方块是字体问题：给 font.family 指定系统已有的中文字体；HTML 交互无此问题。',
      ],
      related: ['express', '坐标轴与时间轴细节', '渲染器与全局默认'],
      tags: ['布局', '图例', '主题'],
    },
    {
      name: '导出', sig: "fig.write_html('fig.html') / fig.write_image('fig.png', scale=2) / fig.to_html() / fig.to_json()",
      brief: '导出：自带交互的 HTML（单文件或片段）、静态图（需 kaleido + Chrome）以及 JSON 往返序列化。',
      examples: [
        { title: 'HTML / 静态图 / JSON 导出与反序列化', code: `import plotly.io as pio

# 1. 交互 HTML: cdn 版仅约 8 KB(需联网); True 内嵌完整 plotly.js 约 4.8 MB(纯离线)
fig.write_html('fig.html', include_plotlyjs='cdn')
html_div = fig.to_html(full_html=False, include_plotlyjs='cdn')  # 嵌进已有网页的 <div> 片段

# 2. 静态图(需 pip install -U "kaleido>=1" 且系统有 Chrome/Chromium):
# fig.write_image('fig.png', scale=2)      # 高清位图
# fig.write_image('fig.pdf')               # 矢量 PDF, 论文可用

# 3. JSON 存库/前后端传输 + 读回 Figure
s = fig.to_json()
fig2 = pio.from_json(s)` },
      ],
      pitfalls: [
        '<code>write_image</code> 需要 <b>kaleido ≥ 1.0</b>（<code>pip install -U "kaleido>=1"</code>）；Kaleido v1 不再捆绑浏览器，会调用本机 Chrome/Chromium——没有时运行 <code>plotly_get_chrome</code> 或 <code>pio.get_chrome()</code>，也可通过环境变量 <code>BROWSER_PATH</code> 指定路径。',
        'write_html 默认把完整 plotly.js 嵌进文件（约 4.8 MB）：发给网页用 <b>include_plotlyjs="cdn"</b>，离线场景才内嵌；同一网页嵌多张图用 <code>to_html(full_html=False, include_plotlyjs=False)</code> 只在页面头部引一次 js。',
        '"cdn" 版 HTML <b>打开时要联网</b>，发给可能离线的同事记得用内嵌版。',
        'fig.show() 在 PyCharm/Spyder 里可能弹不出来：改用 write_html 后自己开，或 <code>fig.show(renderer="browser")</code>。',
      ],
      related: ['express', 'layout', '渲染器与全局默认'],
      tags: ['导出', 'HTML', 'kaleido', 'JSON'],
    },
    {
      name: 'bar-pie-imshow', sig: "px.bar(x=, y=, text_auto='.1f') / px.pie(names=, values=) / px.imshow(交叉表, text_auto='.0f')",
      brief: '统计图三件套：柱状（柱上标数）、占比饼、矩阵热力图——crosstab/pivot_table 出来的表直接喂。',
      examples: [
        { title: '柱状 + 饼 + 热力图（实测套路）', code: `import plotly.express as px

# 柱状: text_auto 自动格式化柱上数字; 配色给 hex 列表(整套一色)
fig = px.bar(x=stat.index.astype(str), y=stat.values, text_auto='.0f',
             color_discrete_sequence=['#82B0D2'])
fig.update_traces(textposition='outside')          # 数字放柱顶外侧
fig.update_layout(title='作废次数明细', showlegend=False)

# 饼图: 内置配色盘 px.colors.qualitative.Set2 / Pastel / Safe...
fig = px.pie(names=stat.index, values=stat.values,
             color_discrete_sequence=px.colors.qualitative.Set2)
fig.update_traces(textinfo='percent+label')        # 扇区上标 类别+占比

# 热力图: 直接吃交叉表(行名列名自动当坐标), 分箱统计画分布首选
fig = px.imshow(stat,                              # crosstab/pivot 的 DataFrame 正合适
    text_auto='.0f',                               # 格子里标数值('.1%'=百分比)
    color_continuous_scale='YlOrRd',               # matplotlib 同名色系通用
    aspect='auto',                                 # 填满画布; 'equal' 格子方正
    labels={'x': '小时', 'y': '日期', 'color': '数据量'})` },
      ],
      pitfalls: [
        '分类 x 轴传入前 <b>先 astype(str)</b>：数字索引直接传会被当数值轴，缺的档位自动补插值。',
        '柱上自动标数参数是 <code>text_auto=True</code> 或 <code>text_auto=".1f"</code>，<b>不是</b> <code>text="auto"</code>（<code>text=</code> 吃的是列名或数组）。',
        '<b>格子太密别标数</b>：text_auto 配合箱数权衡，1 秒一箱的热力图标数就是糊一片，只看颜色+悬停。',
        '饼图扇区超过 12 个标签挤成一团：交互版悬停可看，或干脆换横向条形图（<code>px.bar(..., orientation="h")</code>）。',
      ],
      related: ['express', 'subplots-双轴', '统计与分布图'],
      tags: ['柱状图', '饼图', '热力图', 'imshow', '交叉表'],
    },
    {
      name: 'subplots-双轴', sig: 'make_subplots(rows=, cols=, specs=...) / fig.add_bar(..., row=, col=, secondary_y=)',
      brief: '组合图、双 y 轴与多子图混合网格：柱+线叠一张图，或把折线/柱状/饼图/箱线拼进同一个画布。',
      examples: [
        { title: '柱+线双轴时间历程（实测套路）', code: `from plotly.subplots import make_subplots

fig = make_subplots(specs=[[{'secondary_y': True}]])   # 一张图, 左右两个 y 轴

fig.add_bar(x=ts_cnt.index, y=ts_cnt.values, name='每小时数据量',
            marker_color='#82B0D2', secondary_y=False)        # 柱 -> 左轴
fig.add_scatter(x=ts_cnt.index, y=ts_cnt.values / 60, name='作废比例',
                mode='lines', line_color='#FA7F6F',
                secondary_y=True)                             # 线 -> 右轴

fig.update_layout(title='作废数据量时间历程',
                  hovermode='x unified')   # 悬停一列竖线, 两轴数值合在一个框
fig.update_yaxes(title_text='数据量(条)', range=[0, 66], secondary_y=False)
fig.update_yaxes(title_text='作废比例', range=[0, 1.08], secondary_y=True)` },
        { title: '2×2 混合子图网格（折线 + 柱状 + 饼图 + 箱线）', code: `from plotly.subplots import make_subplots

fig = make_subplots(
    rows=2, cols=2,
    subplot_titles=('谱线', '柱状', '占比饼图', '金额箱线'),
    specs=[[{'type': 'xy'}, {'type': 'xy'}],
           [{'type': 'domain'}, {'type': 'xy'}]],     # 饼图/指标卡必须设 domain
    column_widths=[0.6, 0.4],
    horizontal_spacing=0.08, vertical_spacing=0.12,
)
fig.add_scatter(x=df['energy'], y=df['counts'], mode='lines', name='谱线', row=1, col=1)
fig.add_bar(x=['A', 'B'], y=[12, 25], name='柱', row=1, col=2)
fig.add_pie(values=[30, 50, 20], labels=['X', 'Y', 'Z'], name='饼', row=2, col=1)
fig.add_box(y=df['金额'], name='箱', row=2, col=2)
fig.update_yaxes(title_text='计数', row=1, col=1)
fig.update_annotations(font_size=12)                  # subplot_titles 本质是 annotation` },
      ],
      pitfalls: [
        'add_scatter/add_bar 的 <b>secondary_y 必须显式传</b>，不传全叠在左轴，右轴根本不出现；<code>update_yaxes</code> 也要带 <code>secondary_y=True</code> 才改得到右轴。',
        '在 <code>make_subplots</code> 里放 <b>Pie / Indicator / Treemap / Sunburst</b> 时，对应格子的 <code>specs</code> 必须写 <code>{"type": "domain"}</code>，否则按默认 <code>xy</code> 会报不兼容错。',
        '多子图标题 <code>subplot_titles</code> 底层是 <code>annotations</code>，改字号用 <code>fig.update_annotations(font_size=12)</code>。',
        '双轴图强烈建议配 <b>hovermode="x unified"</b>：悬停时同一 x 的两轴数值合并一个悬浮框。',
      ],
      related: ['bar-pie-imshow', 'graph_objects基础', '分面与动画'],
      tags: ['双轴', '组合图', 'subplots', '多子图', 'domain'],
    },
    {
      name: '分面与动画', sig: "px.scatter(df, x=, y=, facet_col=, facet_row=, facet_col_wrap=, marginal_x=, animation_frame=)",
      brief: '对标 seaborn FacetGrid/JointGrid：一行代码做二维分面网格、边缘分布图与时间帧动画。',
      aliases: ['facet', 'facet_col', '分面', '动画', 'marginal'],
      table: {
        title: 'px 分面与组合参数速查',
        head: ['参数 / 方法', '作用', '关键写法 / 说明'],
        code: [0, 2],
        w: [26, 30, 44],
        rows: [
          ['facet_col / facet_row', '按列拆出子图列 / 行', "facet_col='季度', facet_row='城市'"],
          ['facet_col_wrap', '单维分面自动折行', 'facet_col="月份", facet_col_wrap=3'],
          ['category_orders', '固定分面和图例顺序', "category_orders={'sample': ['S1','S2','S3']}"],
          ['for_each_annotation', '去掉分面标题里的“列名=”前缀', "lambda a: a.update(text=a.text.split('=')[-1])"],
          ['update_yaxes(matches=None)', '解除分面 y 轴范围联动', 'update_yaxes(matches=None, showticklabels=True)'],
          ['marginal_x / marginal_y', '主图上/右自动附边缘分布', "marginal_x='histogram', marginal_y='box'"],
          ['animation_frame', '按列生成播放按钮 + 滑块动画', "animation_frame='月份', range_y=[0, 220]"],
        ],
      },
      examples: [
        { title: '二维分面网格 + 精简子图标题 + 解除 y 轴联动', code: `import plotly.express as px

fig = px.scatter(
    df, x='广告投入', y='销量', color='渠道',
    facet_col='季度', facet_row='城市',
    category_orders={'季度': ['Q1', 'Q2'], '城市': ['北京', '上海', '广州']},
    template='plotly_white',
)
# 默认分面标题是 "季度=Q1", 去掉前缀只留值:
fig.for_each_annotation(lambda a: a.update(text=a.text.split('=')[-1]))
# 默认同列/同行轴范围联动, 各自独立需解除 matches 并显示刻度:
fig.update_yaxes(matches=None, showticklabels=True)
fig.update_xaxes(title_text='第一季投放', row=1, col=1)   # 按 1 起始的 row/col 定点改轴` },
        { title: '折行分面 + 边缘分布图 (marginal) + 帧动画', code: `import plotly.express as px

# 1. 多类折行分面
fig_wrap = px.line(df.sort_values('energy'), x='energy', y='counts',
                   facet_col='sample', facet_col_wrap=2,
                   facet_col_spacing=0.05, facet_row_spacing=0.08)

# 2. 散点 + 边缘分布(支持 'histogram' / 'box' / 'violin' / 'rug')
fig_m = px.scatter(df, x='年龄', y='收入', color='性别',
                   marginal_x='histogram', marginal_y='box')

# 3. 帧动画: 务必固定 range_x / range_y 防止播放时坐标轴乱跳
fig_anim = px.scatter(df, x='广告投入', y='销量', color='城市',
                      animation_frame='月份', range_x=[0, 55], range_y=[0, 220])` },
      ],
      pitfalls: [
        '分面图按格改坐标轴必须用 <b>1 起始的 <code>row=, col=</code></b>，<code>update_xaxes(facet_col="Q1")</code> 会直接报错。',
        '分面默认共享轴范围（<code>matches="y"</code>），改单个子图 range 前先 <code>fig.update_yaxes(matches=None)</code>，否则其它格会跟着一起变。',
        '<code>animation_frame</code> 默认每帧自适应坐标范围，播放起来忽大忽小，务必显式固定 <code>range_x / range_y</code>。',
        '<code>px.scatter(..., trendline="ols")</code> 可以顺手画回归线，但需要额外安装 <code>statsmodels</code>。',
      ],
      related: ['express', 'subplots-双轴', 'hover悬停定制'],
      tags: ['分面', 'facet', '动画', '边缘分布', '组合图'],
    },
    {
      name: 'graph_objects基础', sig: "fig = go.Figure() → fig.add_trace(go.Scatter / go.Bar / go.Scattergl(...))",
      brief: '底层图形对象接口：px 表达不了的混搭图层、按类型/名称精准改样式、以及 WebGL 百万点加速。',
      aliases: ['go', 'graph_objects', 'add_trace', 'Scattergl', 'webgl'],
      table: {
        title: 'px 与 go 常用 Trace 对照',
        head: ['go Trace 类', '用途', '关键参数'],
        code: [0, 2],
        w: [22, 32, 46],
        rows: [
          ['go.Scatter', '折线 / 散点 / 面积 / 带文字点', "mode='lines+markers+text', fill='tozeroy'"],
          ['go.Scattergl', 'WebGL GPU 加速版（十万~百万点）', "px 里等价于 render_mode='webgl'"],
          ['go.Bar', '分组/堆叠/正负柱状图', "layout barmode='group'|'stack'|'relative'|'overlay'"],
          ['go.Heatmap', '矩阵热力图（底层可控 colorscale）', 'z=mat, x=cols, y=rows, zmid=0'],
          ['go.Box / go.Violin', '箱线图 / 小提琴图', "boxpoints='outliers', meanline_visible=True"],
          ['go.Pie', '饼图 / 环形图', "hole=0.4, textinfo='percent+label'"],
        ],
      },
      examples: [
        { title: '自由拼多层 Trace + 按 selector 精准改样式', code: `import plotly.graph_objects as go

fig = go.Figure()
fig.add_trace(go.Bar(x=['Q1', 'Q2', 'Q3', 'Q4'], y=[120, 150, 130, 180],
                     name='目标', marker_color='#82B0D2'))
fig.add_trace(go.Bar(x=['Q1', 'Q2', 'Q3', 'Q4'], y=[110, 165, 140, 175],
                     name='实际', marker_color='#FA7F6F'))
fig.add_trace(go.Scatter(x=['Q1', 'Q2', 'Q3', 'Q4'], y=[115, 158, 135, 178],
                         mode='lines+markers+text', name='均值',
                         text=['115', '158', '135', '178'], textposition='top center'))

fig.update_layout(
    barmode='group',                                            # 分组柱状; 'stack' 为堆叠
    legend=dict(orientation='h', yanchor='bottom', y=1.02, xanchor='right', x=1),
)
# 只改某类或某条 trace(不动其他系列):
fig.update_traces(opacity=0.85, selector=dict(type='bar'))
fig.update_traces(line_dash='dash', selector=dict(name='均值'))` },
        { title: '大数据量切 WebGL（px 或 go 两种写法）', code: `import plotly.express as px, plotly.graph_objects as go

# 1. px 一键启用 WebGL(返回 scattergl trace):
fig1 = px.scatter(df, x='x', y='y', color='sample', render_mode='webgl')

# 2. go 直接用 Scattergl:
fig2 = go.Figure(go.Scattergl(x=df['x'], y=df['y'], mode='markers',
                              marker=dict(size=4, opacity=0.6)))` },
      ],
      pitfalls: [
        '<code>px.*</code> 返回的也是标准的 <code>go.Figure</code>，完全可以先用 <code>px</code> 画主体，再用 <code>fig.add_trace(go.Scatter(...))</code> 叠一条自定义曲线。',
        '<code>update_traces(...)</code> 不传 <code>selector</code> 会改动图里<b>所有</b>系列；按类型选传 <code>selector=dict(type="bar")</code>，按图例名选传 <code>selector=dict(name="S2")</code>。',
        '同一页面里 WebGL 上下文数量受浏览器限制（通常 ~16 个），小数据普通图没必要硬开 <code>Scattergl</code>。',
      ],
      related: ['express', 'subplots-双轴', 'layout'],
      tags: ['go', 'graph_objects', 'Scattergl', 'webgl', 'selector'],
    },
    {
      name: 'hover悬停定制', sig: "px.*(hover_name=, hover_data=, labels=, custom_data=) / fig.update_traces(hovertemplate=)",
      brief: '悬停提示框定制：快捷增删字段与格式化、完全自定义 HTML 模板、统一悬停与隐藏辅助线提示。',
      aliases: ['hover', 'hovertemplate', 'hover_data', 'tooltip', '悬停'],
      table: {
        title: '悬停提示定制四档手段',
        head: ['手段', '适用场景', '写法要点'],
        code: [0, 2],
        w: [22, 30, 48],
        rows: [
          ['hover_name=', '给悬浮框顶部加粗标题', "hover_name='城市'"],
          ['hover_data= + labels=', '增删字段 + 改数字/日期格式 + 改显示名', "hover_data={'金额':':.0f','x':False}, labels={'金额':'金额(元)'}"],
          ['custom_data= + hovertemplate', '完全掌控排版、单位、换行与样式', "'能量 %{x:.2f}<br>%{customdata[0]|%Y-%m-%d}<extra></extra>'"],
          ['hovermode / hoverinfo', '竖线联动多系列 / 屏蔽辅助线悬停', "hovermode='x unified' / hoverinfo='skip'"],
        ],
      },
      examples: [
        { title: '快捷档：hover_data 控制显隐与格式 + labels 改显示名', code: `import plotly.express as px

fig = px.scatter(
    df, x='x', y='y', color='sample',
    hover_name='城市',                                        # 悬浮框粗体标题
    hover_data={'x': False, 'date': '|%Y-%m-%d %H:%M', '金额': ':.0f'},
    labels={'date': '时间', '金额': '金额(元)'},               # 同步改悬停字段名与轴标题
)` },
        { title: '完全定制档：custom_data + hovertemplate + 屏蔽指定系列', code: `import plotly.express as px

fig = px.scatter(df, x='energy', y='counts', color='sample',
                 custom_data=['date', '城市'])                 # 每条 trace 自动对齐各自的行
fig.update_traces(
    hovertemplate=(
        '<b>%{fullData.name}</b><br>'
        '能量: %{x:.2f} keV<br>'
        '计数: %{y:,.0f}<br>'
        '时间: %{customdata[0]|%Y-%m-%d %H:%M}<br>'
        '城市: %{customdata[1]}'
        '<extra></extra>'                                      # 去掉右侧多余副框
    )
)
fig.update_layout(hovermode='x unified')                       # 同 x 竖线合并展示
# 辅助线不想触发悬停:
fig.update_traces(hoverinfo='skip', selector=dict(name='S1'))` },
      ],
      pitfalls: [
        '<b><code>hover_data</code> 字典里的值是格式字符串（如 <code>":.0f"</code>、<code>"|%Y-%m-%d"</code>）或 <code>False</code>（隐藏），不是显示名！</b>想改字段显示名称用 <code>labels={"原列名": "显示名"}</code>。',
        '有 <code>color=</code> 分组时，传额外悬停列一定要在 <code>px.*(..., custom_data=[...])</code> 里传，不要事后 <code>fig.update_traces(customdata=df[...])</code>——后者会把整张表塞进每条 trace，导致悬停数据错行。',
        '写 <code>hovertemplate</code> 末尾不加 <code>&lt;extra&gt;&lt;/extra&gt;</code>，右侧会多出一块灰色 trace 名副框。',
      ],
      related: ['express', 'subplots-双轴', '注释与参考线'],
      tags: ['hover', '悬停', 'hovertemplate', 'tooltip'],
    },
    {
      name: '注释与参考线', sig: "fig.add_hline / add_vline / add_hrect / add_vrect / add_annotation / add_shape",
      brief: '给交互图加阈值参考线、异常区间高亮带、指向数据点的箭头文字注释以及纸面水印。',
      aliases: ['hline', 'vline', 'vrect', 'annotation', '参考线', '标注', '高亮区间'],
      examples: [
        { title: '阈值线 + 高亮区间带 + 箭头标注（含分面定向）', code: `import plotly.express as px

fig = px.line(df.sort_values('energy'), x='energy', y='counts', template='plotly_white')

# 1. 水平/垂直参考线 + 顺手带文字标签
fig.add_hline(y=500, line_dash='dash', line_color='crimson',
              annotation_text='警戒线 500', annotation_position='top right')
fig.add_vline(x=8, line_dash='dot', line_color='gray')

# 2. 半透明高亮区间带(适合标异常时间窗/峰值区)
fig.add_vrect(x0=6, x1=10, fillcolor='orange', opacity=0.15, line_width=0,
              annotation_text='关注区', annotation_position='top left')

# 3. 指向数据点的文字注释(支持 HTML <br> 换行与 LaTeX)
fig.add_annotation(x=8, y=850, text='主峰<br>8 keV', showarrow=True,
                   arrowhead=2, ax=40, ay=-35)

# 4. 用 paper 相对坐标(0~1)放角落说明/水印(不随数据缩放移动)
fig.add_annotation(x=0.99, y=0.02, xref='paper', yref='paper',
                   text='数据来源: 实验日志', showarrow=False, font=dict(color='gray', size=11))` },
        { title: '两点间画纯箭头 + 几何框 (add_shape)', code: `import plotly.express as px

fig = px.scatter(df, x='energy', y='counts')
# 两点间画带箭头的线段: 用空文本 add_annotation(axref='x', ayref='y')
fig.add_annotation(x=8, y=800, ax=2, ay=500, xref='x', yref='y', axref='x', ayref='y',
                   text='', showarrow=True, arrowhead=2, arrowwidth=2, arrowcolor='crimson')
# 画圆/矩形框(无箭头):
fig.add_shape(type='rect', x0=5, y0=400, x1=11, y1=850,
              line=dict(color='steelblue', dash='dot', width=2))` },
      ],
      pitfalls: [
        '<code>add_shape</code> <b>不支持 <code>arrowhead</code></b>（会报 Invalid property）；画带箭头的连线用空文本 <code>add_annotation(text="", showarrow=True, axref="x", ayref="y", ...)</code>。',
        '注释换行用 HTML <code>&lt;br&gt;</code>，不要用 <code>\\n</code>；数学公式支持 LaTeX（如 <code>r"$\\sigma$ (MPa)"</code>）。',
        '在多子图/分面图里，<code>add_hline / add_vrect / add_annotation</code> 默认作用于<b>所有子图</b>；只画一格传 <code>row=1, col=2</code>（1 起始）。',
      ],
      related: ['layout', '分面与动画', 'hover悬停定制'],
      tags: ['参考线', '注释', 'hline', 'vrect', '高亮区间'],
    },
    {
      name: '统计与分布图', sig: "px.histogram / px.box / px.violin / px.strip / px.ecdf / px.density_heatmap",
      brief: '统计分布全家桶：直方图/累计分布/ECDF、箱线/小提琴/扰动点、二维密度热力图与对称/非对称误差棒。',
      aliases: ['histogram', 'box', 'violin', 'ecdf', '误差棒', '分布图'],
      examples: [
        { title: '直方图叠加 + 累计直方图 + ECDF', code: `import plotly.express as px

# 1. 分组半透明叠加直方图 + 顶部边缘小提琴 + 百分比归一化
fig1 = px.histogram(df, x='金额', color='城市', nbins=25,
                    barmode='overlay', opacity=0.6,
                    histnorm='percent', marginal='violin')

# 2. 累计直方图(通过 update_traces 开启 cumulative)
fig2 = px.histogram(df, x='金额', nbins=30)
fig2.update_traces(cumulative=dict(enabled=True))

# 3. 经验累积分布 ECDF(无分箱偏差, 看分位数最直观)
fig3 = px.ecdf(df, x='金额', color='城市')` },
        { title: '箱线 / 小提琴 / 二维密度 + 对称与非对称误差棒', code: `import plotly.express as px

# 箱线+原始点+凹口 / 小提琴内置箱线 / 二维密度+边缘分布
f_box = px.box(df, x='城市', y='金额', color='渠道', points='all', notched=True)
f_vio = px.violin(df, x='城市', y='金额', box=True, points='outliers')
f_den = px.density_heatmap(df, x='x', y='y', marginal_x='box', marginal_y='histogram')

# 误差棒: 对称直接传列名 error_y='std'; 非对称通过 update_traces 设 array/arrayminus
agg = df.groupby('城市', as_index=False)['金额'].agg(['mean', 'std'])
f_err = px.bar(agg, x='城市', y='mean', error_y='std', text_auto='.1f')

f_asym = px.bar(agg, x='城市', y='mean')
f_asym.update_traces(error_y=dict(type='data', symmetric=False,
                                  array=[25, 30, 20], arrayminus=[10, 15, 12]))` },
      ],
      pitfalls: [
        '<code>px.histogram</code> <b>没有</b> <code>cumulative_enabled=</code> 和 <code>marginal_x=</code> 参数：累计分布用 <code>update_traces(cumulative=dict(enabled=True))</code>，单变量边缘用 <code>marginal="box"/"violin"/"rug"</code>，二维边缘用 <code>px.density_heatmap(marginal_x=, marginal_y=)</code>。',
        '分组直方图默认 <code>barmode="relative"</code>（堆叠），对比两组分布形状记得改 <code>barmode="overlay", opacity=0.6</code>。',
        '箱线图看水平排布传 <code>x="金额", y="城市", orientation="h"</code>，类别名很长时更好读。',
      ],
      related: ['bar-pie-imshow', '分面与动画', 'express'],
      tags: ['直方图', '箱线图', '小提琴', 'ecdf', '误差棒', '分布'],
    },
    {
      name: '矩阵与3D图', sig: "px.scatter_matrix / px.parallel_categories / px.scatter_3d / go.Surface / px.line_polar",
      brief: '高维探索与空间图：交互式散点矩阵、平行类别/坐标、可旋转 3D 散点与曲面、以及极坐标雷达图。',
      aliases: ['scatter_matrix', '3D', 'Surface', 'Contour', '雷达图', 'polar', '平行坐标'],
      examples: [
        { title: '交互散点矩阵（仅下三角）+ 平行类别图', code: `import plotly.express as px

# 1. 散点矩阵(对标 sns.pairplot, 框选一格可联动高亮所有格子)
fig_sm = px.scatter_matrix(df, dimensions=['年龄', '收入', '消费'], color='类别')
fig_sm.update_traces(diagonal_visible=False, showupperhalf=False)   # 隐藏对角和上三角

# 2. 平行类别图(多维分类流向)
fig_pc = px.parallel_categories(df, dimensions=['城市', '渠道', '季度'],
                                color='金额', color_continuous_scale='Viridis')` },
        { title: '3D 散点 / 3D 曲面 / 等高线 / 雷达图', code: `import numpy as np, plotly.express as px, plotly.graph_objects as go

# 1. 3D 散点(鼠标自由拖拽旋转)
f3d = px.scatter_3d(df, x='年龄', y='收入', z='消费', color='类别', opacity=0.7)

# 2. 3D 曲面(没有 px.surface, 用 go.Surface) 与 2D 等高线
xs = np.linspace(-3, 3, 30); ys = np.linspace(-3, 3, 30)
X, Y = np.meshgrid(xs, ys); Z = np.exp(-(X**2 + Y**2))
f_surf = go.Figure(go.Surface(x=xs, y=ys, z=Z, colorscale='Viridis'))
f_cont = go.Figure(go.Contour(x=xs, y=ys, z=Z, contours_coloring='heatmap'))

# 3. 极坐标/雷达图(闭合连线用 px.line_polar)
f_rad = px.line_polar(r=[4, 3, 5, 2, 4], theta=['速度', '精度', '稳定', '成本', '易用'],
                      line_close=True, markers=True)
f_rad.update_traces(fill='toself', opacity=0.6)` },
      ],
      pitfalls: [
        'plotly <b>没有</b> <code>px.surface</code>，三维曲面用 <code>go.Figure(go.Surface(x=, y=, z=))</code>。',
        '闭合雷达图用 <code>px.line_polar(..., line_close=True, markers=True)</code>，<code>px.scatter_polar</code> 不支持 <code>line_close</code>。',
        '<code>px.scatter_matrix</code> 默认带对角线和上下重复三角，加 <code>update_traces(diagonal_visible=False, showupperhalf=False)</code> 清爽很多。',
      ],
      related: ['express', 'graph_objects基础', 'bar-pie-imshow'],
      tags: ['3D', '曲面', 'scatter_matrix', '雷达图', '平行坐标'],
    },
    {
      name: '层级流程与指标图', sig: "px.treemap / px.sunburst / px.funnel / go.Sankey / go.Indicator / go.Waterfall / px.timeline",
      brief: '看板与业务报告常用特种图：层级占比（树状/旭日）、转化漏斗、桑基流向、KPI 仪表卡、瀑布、甘特与 K 线。',
      aliases: ['treemap', 'sunburst', 'funnel', 'Sankey', 'Indicator', 'Waterfall', 'timeline', '甘特图', 'K线'],
      table: {
        title: '业务 / 看板特种图速查',
        head: ['图表', '入口函数', '典型场景'],
        code: [1],
        w: [18, 34, 48],
        rows: [
          ['树状 / 旭日图', "px.treemap / px.sunburst(df, path=[...], values=)", '多级目录占比，点击可逐层下钻'],
          ['漏斗图', "px.funnel(x=, y=)", '用户转化 / 环节流失分析'],
          ['桑基图', 'go.Sankey(node=..., link=...)', '能量 / 资金 / 流量从源到汇流向'],
          ['KPI 指标卡', "go.Indicator(mode='number+delta+gauge', ...)", '看板核心数字 + 同比变化 + 仪表盘'],
          ['瀑布图', "go.Waterfall(measure=['relative',...,'total'])", '利润/成本逐项增减拆解'],
          ['甘特图', "px.timeline(df, x_start=, x_end=, y=)", '项目排期与任务并行时间线'],
          ['K 线图', 'go.Candlestick(x=, open=, high=, low=, close=)', '金融行情开高低收走势'],
        ],
      },
      examples: [
        { title: '层级树状图 / 漏斗 / 桑基图', code: `import plotly.express as px, plotly.graph_objects as go

# 1. 层级占比(支持点击下钻): path 从大类到小类
f_tree = px.treemap(df, path=['城市', '渠道', '季度'], values='金额')

# 2. 转化漏斗
f_fun = px.funnel(x=[1000, 620, 310, 140], y=['访问', '加购', '下单', '支付'])

# 3. 桑基流向图(source/target 是 node.label 的下标)
f_san = go.Figure(go.Sankey(
    node=dict(label=['总预算', '线上', '线下', '转化', '流失']),
    link=dict(source=[0, 0, 1, 1, 2], target=[1, 2, 3, 4, 3], value=[60, 40, 42, 18, 28]),
))` },
        { title: 'KPI 仪表卡 + 瀑布图 + 甘特图', code: `import pandas as pd, plotly.express as px, plotly.graph_objects as go

# 1. KPI 数字+同比+仪表(放进 make_subplots 时 specs 需设 'domain')
f_kpi = go.Figure(go.Indicator(
    mode='number+delta+gauge', value=92.5,
    delta={'reference': 88.0, 'suffix': '%'},
    gauge={'axis': {'range': [0, 100]}},
    title={'text': '良品率 (%)'},
))

# 2. 瀑布图
f_wf = go.Figure(go.Waterfall(
    x=['营收', '研发', '营销', '净利'],
    measure=['relative', 'relative', 'relative', 'total'],
    y=[500, -120, -80, 0],
))

# 3. 甘特图(任务起止时间线)
tasks = pd.DataFrame([
    dict(任务='需求', 开始='2026-01-01', 结束='2026-01-08', 负责人='甲'),
    dict(任务='开发', 开始='2026-01-06', 结束='2026-01-20', 负责人='乙'),
])
f_gantt = px.timeline(tasks, x_start='开始', x_end='结束', y='任务', color='负责人')
f_gantt.update_yaxes(autorange='reversed')                     # 让第一个任务排在最上面` },
      ],
      pitfalls: [
        '<code>px.treemap / sunburst</code> 传 <code>names/parents</code> 手建层级时，如果父节点的值等于子节点之和要加 <code>branchvalues="total"</code>，否则比例不对或报错；有明细表直接传 <code>path=[...]</code> 最省事。',
        '<code>px.timeline</code> 默认把第一行任务画在底部，习惯上补一行 <code>fig.update_yaxes(autorange="reversed")</code>。',
        '把 <code>go.Indicator</code> / <code>go.Table</code> 放进 <code>make_subplots</code> 时，对应格子的 <code>specs</code> 必须写 <code>{"type": "domain"}</code>（Table 为 <code>{"type": "table"}</code>）。',
      ],
      related: ['subplots-双轴', 'bar-pie-imshow', 'graph_objects基础'],
      tags: ['treemap', 'sunburst', '桑基图', '漏斗', '甘特图', 'KPI'],
    },
    {
      name: '坐标轴与时间轴细节', sig: "fig.update_xaxes(categoryorder=, tickformat=, rangebreaks=, showspikes=)",
      brief: '坐标轴精调：分类轴按值自动排序、数字千分位/百分比/禁科学计数法、时间轴跳周末、十字准星引导线。',
      aliases: ['categoryorder', 'tickformat', 'rangebreaks', 'showspikes', '坐标轴'],
      examples: [
        { title: '分类排序 + 刻度格式 + 关闭科学计数法', code: `import plotly.express as px

agg = df.groupby('城市', as_index=False)['金额'].sum()
fig = px.bar(agg, x='城市', y='金额')
fig.update_xaxes(
    categoryorder='total descending',               # 按柱高自动降序; 自定义用 'array' + categoryarray
    tickangle=-25,                                  # 标签斜排
)
fig.update_yaxes(
    tickformat=',.0f',                              # 千分位整数; 百分比用 '.1%'
    exponentformat='none', separatethousands=True,  # 禁止自动变 10k / 1e4
    rangemode='tozero',                             # 强制从 0 开始
)` },
        { title: '时间轴跳过周末 + 十字准星引导线 + 反转轴', code: `import plotly.express as px

fig = px.line(df.sort_values('date'), x='date', y='counts')
fig.update_xaxes(
    rangebreaks=[dict(bounds=['sat', 'mon'])],      # 隐藏周六日空白(金融/工作日数据常用)
    showspikes=True, spikemode='across', spikesnap='cursor',
)
fig.update_yaxes(showspikes=True, spikemode='across')
# 对数轴 / 反转轴:
# fig.update_yaxes(type='log', exponentformat='power')
# fig.update_yaxes(autorange='reversed')` },
      ],
      pitfalls: [
        '数值分类列（如年份 2024/2025 或编号 1/2/3）不想被当连续数字轴插值，除了先 <code>astype(str)</code>，也可以 <code>fig.update_xaxes(type="category")</code>。',
        '大数默认显示成 <code>10k / 1M</code>，国内报表要完整数字时设 <code>exponentformat="none", separatethousands=True</code>。',
        '<code>tickformat</code> 走的是 <b>d3-format</b> 语法（如 <code>",.0f"</code>、<code>".1%"</code>），和 Python 接近但细节略有差异。',
      ],
      related: ['layout', 'bar-pie-imshow', '控件与联动'],
      tags: ['坐标轴', '排序', 'tickformat', 'rangebreaks', '时间轴'],
    },
    {
      name: '渲染器与全局默认', sig: "pio.templates.default / px.defaults / pio.renderers.default / px.choropleth & scatter_map",
      brief: '一次配好全局主题/尺寸/色板、解决各 IDE 弹不出图的渲染器设置，以及免 Token 地图入门。',
      aliases: ['templates', 'defaults', 'renderers', '地图', 'choropleth', 'scatter_map'],
      examples: [
        { title: '全局默认一次设定 + 切换渲染器', code: `import plotly.io as pio, plotly.express as px

# 1. 全局模板与 px 默认参数(脚本开头设一次, 后面所有图自动生效)
pio.templates.default = 'plotly_white'              # 常见: plotly_white / simple_white / plotly_dark / ggplot2
px.defaults.width = 900
px.defaults.height = 450
px.defaults.color_discrete_sequence = px.colors.qualitative.Set2
px.defaults.labels = {'date': '时间', 'counts': '计数'}

# 2. 不同环境弹不出图时切换渲染器(或单次 fig.show(renderer='browser')):
# pio.renderers.default = 'browser'                 # 可选: browser / vscode / notebook / jupyterlab / colab` },
        { title: '免 Token 交互地图速览（世界分色 + OpenStreetMap 散点）', code: `import pandas as pd, plotly.express as px

# 1. 世界区域分色地图(locationmode='country names' 或默认 ISO-3 代码)
geo = pd.DataFrame({'country': ['China', 'Japan', 'Germany'], 'val': [95, 72, 68]})
f_map1 = px.choropleth(geo, locations='country', locationmode='country names',
                       color='val', color_continuous_scale='Blues')
f_map1.update_geos(fitbounds='locations', visible=False)

# 2. 经纬度点图(open-street-map 免费底图, 无需 Mapbox Token)
pts = pd.DataFrame({'城市': ['北京', '上海'], 'lat': [39.9, 31.2], 'lon': [116.4, 121.5], 'v': [50, 80]})
f_map2 = px.scatter_map(pts, lat='lat', lon='lon', size='v', hover_name='城市',
                        zoom=3, map_style='open-street-map')` },
      ],
      pitfalls: [
        'plotly 6+ 推荐用 <code>px.scatter_map / line_map</code>（基于 MapLibre），老教程里的 <code>scatter_mapbox</code> 已逐步废弃；底图选 <code>"open-street-map"</code> 或 <code>"carto-positron"</code> 均免 Token。',
        '画中国分省地图时 plotly 没有内置省界 GeoJSON，需要自己传 <code>geojson=...</code>；省事画中国地图优先选 <code>pyecharts</code>。',
        '修改 <code>px.defaults</code> 会影响后续所有 <code>px.*</code> 调用，不影响 <code>go.Figure</code>；要影响全部图用 <code>pio.templates.default</code>。',
      ],
      related: ['layout', '导出', '选型-三方对比'],
      tags: ['全局默认', '渲染器', '模板', '地图', 'scatter_map'],
    },
    {
      name: '控件与联动', sig: 'fig.update_xaxes(rangeslider_visible=True, rangeselector=...) / Dash dcc.DatePickerRange / st.date_input',
      brief: '加筛选控件的两条路：图内日期滑块（零代码，纯 HTML 可用）与跨图联动（要上 web 框架）。',
      examples: [
        { title: '图内日期筛选：两行代码，导出的 HTML 里照样能筛（首选）', code: `# 只对日期轴生效( x 轴是时间列/时间索引 )
fig.update_xaxes(
    rangeslider_visible=True,             # 图下方出现可拖动缩放的时间窗
    rangeselector=dict(buttons=[          # 一排快捷按钮
        dict(count=1, label='近1月', step='month', stepmode='backward'),
        dict(count=3, label='近3月', step='month', stepmode='backward'),
        dict(count=1, label='今年',  step='year',  stepmode='todate'),
        dict(label='全部', step='all'),
    ]))
fig.write_html('交互版.html', include_plotlyjs='cdn')   # 控件原样保留在单文件里

# pyecharts 的对位物: 轴缩放滑块(同样零后端)
# from pyecharts.options import DataZoomOpts
# bar.set_global_opts(datazoom_opts=[opts.DataZoomOpts(type_='slider')])` },
        { title: '跨图联动：一个日期选择器筛掉整页所有图（要上 web 框架）', code: `# 方案A: Dash(plotly 官方框架) —— 选日期, 回调重画全部图
from dash import Dash, dcc, html, Input, Output
app = Dash()
app.layout = html.Div([
    dcc.DatePickerRange(id='rng',
        start_date=df.index.min(), end_date=df.index.max()),
    dcc.Graph(id='g1'), dcc.Graph(id='g2'),
])
@app.callback(Output('g1', 'figure'), Output('g2', 'figure'),
              Input('rng', 'start_date'), Input('rng', 'end_date'))
def draw(s, e):
    part = df.loc[s:e]
    hourly = part.resample('h').size()            # Series: index+值
    return px.bar(x=hourly.index, y=hourly.values), px.imshow(part.corr())
app.run()          # 跑本地服务, 不再是单文件 HTML

# 方案B: streamlit —— 写法最省事, 改控件自动整页重跑
# d = st.date_input('起始日期')
# st.plotly_chart(px.line(df[df.index >= d]), use_container_width=True)

# 方案C(临时): Jupyter 里 ipywidgets.interact 重绘, 仅 notebook 内有效` },
      ],
      pitfalls: [
        'rangeslider 默认把图压到一半高度给滑块腾位：竖向空间紧张就只留 rangeselector 按钮（rangeslider_visible=False）。',
        '<b>rangeselector/rangeslider 只对时间轴生效</b>：x 轴是分类或数字时不出现，先确保 x 是 datetime。',
        '单文件 HTML 能带图内控件，但<b>带不了跨图联动</b>——要"选个日期全页图刷新"只能 Dash/streamlit（要起服务）或手写 JS。',
        'pyecharts 的 Page/Tab 只是摆多图，联动筛选得自己写 JS 或进框架；它的 datazoom 只缩放自己那张图的轴。',
        'cdn 版导出的 HTML 打开要联网（见「导出」条目），带控件的报告发给离线同事记得改内嵌。',
      ],
      related: ['subplots-双轴', '坐标轴与时间轴细节', '导出', '选型-三方对比'],
      tags: ['日期筛选', 'rangeslider', '控件', '联动', 'dash', 'streamlit'],
    },
    {
      name: '选型-三方对比', sig: 'matplotlib+seaborn 静态 / plotly 交互HTML / pyecharts 中文大屏 —— 按产物形态选库',
      brief: 'seaborn / plotly / pyecharts 三家定位速查：本质、产物、强项、何时选谁。',
      examples: [
        { title: '选型速查', code: `# 选型一句话:
#   要存文件(论文/Word/PDF, 静态)        -> matplotlib, 统计图加 seaborn
#   要发出去还能点(悬停/缩放/日期筛选)   -> plotly
#   要中文地图/大屏/动效                 -> pyecharts
#   要仪表盘+控件联动                    -> Dash / streamlit / gradio 驱动 plotly

# 三家画同一张"每小时数据量"柱状图的手感对比:
# seaborn(matplotlib 套壳, 静态):
ax = sns.barplot(x=stat.index, y=stat.values, color='#82B0D2')
ax.figure.savefig('a.png', dpi=150)

# plotly(Python 原生引擎, 交互):
fig = px.bar(x=stat.index, y=stat.values, text=stat.values)
fig.write_html('a.html', include_plotlyjs='cdn')

# pyecharts(ECharts JS 封装, 配置字典风格):
bar = Bar().add_xaxis(list(stat.index)).add_yaxis('数据量', list(stat.values))
bar.set_global_opts(title_opts=opts.TitleOpts(title='每小时数据量'))
bar.render('a.html')` },
      ],
      pitfalls: [
        '<b>seaborn 是 matplotlib 的封装、pyecharts 是 JS 库的封装，plotly 才是 Python 原生引擎</b>——报错来源不同：seaborn 报错看 matplotlib，pyecharts 的错常指向 JS 层要开浏览器 console 看。',
        '同一份报告<b>别三家混画</b>：样式口径不一致看着乱，静态一张皮、交互一张皮分开成套。',
        'seaborn 的统计图种类（箱线/小提琴/回归图）plotly 大多有等价物但样式要自己调；反过来 plotly 的悬停/联动 seaborn 做不到——需求先定性（静态还是交互）再选库。',
        'pyecharts 的独特价值就三样：中文文档、中国地图、大屏动效；不碰这三样时 plotly 通常更顺手（Figure 对象式 API 比配置字典好调试）。',
      ],
      related: ['express', 'bar-pie-imshow', '控件与联动', '渲染器与全局默认'],
      tags: ['选型', 'seaborn', 'pyecharts', '对比', '分工'],
    },
  ],
});
