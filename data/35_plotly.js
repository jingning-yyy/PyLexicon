/* plotly：交互式图表（悬停/缩放/拖动） */
window.MODULES = window.MODULES || [];

MODULES.push({
  id: 'plotly', name: 'plotly', icon: '✨', category: '数据可视化',
  doc: 'https://plotly.com/python/',
  desc: '交互式图表：悬停看值、框选缩放、导出可点击的 HTML；仪表盘(streamlit/gradio)里嵌图首选之一。',
  install: 'pip install plotly',
  aliases: ['交互图', 'express', 'px', '悬停', '热力图', '饼图', '双轴', 'imshow', '组合图', '日期筛选', 'rangeslider', '联动', '选型'],
  tips: [
    '与 matplotlib/pyecharts 的分工：论文/报告静态图用 matplotlib，网页交互图 plotly 与 pyecharts 二选一。',
    '上手路径：<b>plotly.express</b>(一行一图，吃 DataFrame) → 不够用时再下探 go.Figure 底层接口。',
  ],
  entries: [
    {
      name: 'express', sig: "import plotly.express as px / px.scatter(df, x=, y=, color=, size=) / fig.show()",
      brief: 'express 快速作图：一行出交互散点/折线/柱状。',
      examples: [
        { title: '', code: `import plotly.express as px\n\nfig = px.scatter(df,\n    x='energy', y='counts',\n    color='sample',            # 按该列自动分组配色\n    size='sigma',              # 点大小映射\n    hover_data=['单位'],        # 悬停额外显示的列\n    log_y=True,                # 对数轴\n    template='plotly_white')   # 白底简洁主题\nfig.show()                       # 浏览器打开, 可缩放/框选/导出 PNG` },
      ],
      pitfalls: [
        'express 吃的是<b>长表</b>(tidy)格式：一行一个点、分组靠 color 列，宽表先 melt。',
        '数据量大(几十万点)交互会卡：先降采样，或 <code>px.scatter(..., render_mode="webgl")</code> 走 GPU 绘制。',
      ],
      related: ['layout', '导出', 'bar-pie-imshow'],
      tags: ['交互图', '散点', 'express'],
    },
    {
      name: 'layout', sig: "fig.update_layout(title=, xaxis_title=, legend=) / fig.update_traces(...)",
      brief: '布局与细节调整：标题轴、图例位置、字体。',
      examples: [
        { title: '', code: `fig.update_layout(\n    title='XRF 谱图对比',\n    xaxis_title='能量 (keV)', yaxis_title='计数',\n    legend=dict(orientation='h', y=1.08),      # 图例横排放顶部\n    font=dict(size=14, family='Microsoft YaHei'),\n    width=900, height=450,\n    template='plotly_white',\n)\nfig.update_traces(marker=dict(opacity=0.7, line=dict(width=0.5)))\nfig.update_xaxes(range=[0, 25])                # 固定坐标范围` },
      ],
      pitfalls: [
        'update_layout 改"整图布局"，update_traces 改"数据点/线条样式"，改不生效先确认改的是哪一层。',
        '导出 PNG 时中文变方块是字体问题：给 font.family 指定系统已有的中文字体；HTML 交互无此问题。',
      ],
      related: ['express'],
      tags: ['布局', '图例', '主题'],
    },
    {
      name: '导出', sig: "fig.write_html('fig.html') / fig.write_image('fig.png', scale=2) / fig.to_json()",
      brief: '导出：自带交互的 HTML(零依赖)、静态图(需 kaleido)。',
      examples: [
        { title: '', code: `fig.write_html('fig.html', include_plotlyjs='cdn')   # 交互 HTML, 引用在线 js 体积小\n# include_plotlyjs=True 则内嵌完整库(约 3MB), 离线可用\n\nfig.write_image('fig.png', scale=2)                  # 静态图, 先: pip install kaleido\nfig.write_image('fig.pdf')                           # 矢量 PDF, 论文可用\n\ns = fig.to_json()                                    # 前端/存库用` },
      ],
      pitfalls: [
        '<code>write_image</code> 报错九成是没装 <b>kaleido</b>：<code>pip install kaleido</code>。',
        'write_html 默认把数据和 plotly.js 全嵌进去，文件好几 MB：发给网页用 <b>include_plotlyjs="cdn"</b>，离线场景才内嵌。',
        '"cdn" 版 HTML <b>打开时要联网</b>（plotly.js 走在线引用）——发给可能离线的同事记得用内嵌版；一批图一起导出时全用 True 体积会爆炸，按场景选。',
        'fig.show() 在 PyCharm/Spyder 里可能弹不出来：改用 write_html 后自己开，或 fig.show(renderer="browser")。',
      ],
      related: ['express', 'layout'],
      tags: ['导出', 'HTML', 'kaleido'],
    },
    {
      name: 'bar-pie-imshow', sig: "px.bar(x=, y=, text=) / px.pie(names=, values=) / px.imshow(交叉表, text_auto='.0f')",
      brief: '统计图三件套：柱状（柱上标数）、占比饼、矩阵热力图——crosstab/pivot_table 出来的表直接喂。',
      examples: [
        { title: '柱状 + 饼 + 热力图（实测套路）', code: `import plotly.express as px\n\n# 柱状: text= 柱上标数值; 配色给 hex 列表(整套一色)\nfig = px.bar(x=stat.index.astype(str), y=stat.values, text=stat.values,\n             color_discrete_sequence=['#82B0D2'])\nfig.update_traces(textposition='outside')          # 数字放柱顶外侧\nfig.update_layout(title='作废次数明细', showlegend=False)\n\n# 饼图: 内置配色盘 px.colors.qualitative.Set2 / Plot2 / pastel...\nfig = px.pie(names=stat.index, values=stat.values,\n             color_discrete_sequence=px.colors.qualitative.Set2)\nfig.update_traces(textinfo='percent+label')        # 扇区上标 类别+占比\n\n# 热力图: 直接吃交叉表(行名列名自动当坐标), 分箱统计画分布首选\nfig = px.imshow(stat,                              # crosstab/pivot 的 DataFrame 正合适\n    text_auto='.0f',                               # 格子里标数值('.1%'=百分比)\n    color_continuous_scale='YlOrRd',               # matplotlib 同名色系通用\n    aspect='auto',                                 # 填满画布; 'equal' 格子方正\n    labels={'x': '小时', 'y': '日期', 'color': '数据量'})` },
      ],
      pitfalls: [
        '分类 x 轴传入前 <b>先 astype(str)</b>：数字索引直接传会被当数值轴，缺的档位自动补插值。',
        '<b>格子太密别标数</b>：text_auto 配合箱数权衡，1 秒一箱的热力图标数就是糊一片，只看颜色+悬停。',
        '饼图扇区超过 12 个标签挤成一团：交互版悬停可看，或干脆换横向条形图（px.bar + orientation="h"）。',
        'px.imshow 吃二维就够：<b>DataFrame 的 index/columns 名会自动带上</b>，个别轴名要改才用 labels 字典。',
      ],
      related: ['express', 'subplots-双轴', '导出'],
      tags: ['柱状图', '饼图', '热力图', 'imshow', '交叉表'],
    },
    {
      name: 'subplots-双轴', sig: 'make_subplots(specs=[[{"secondary_y": True}]]) / fig.add_bar(..., secondary_y=False) / fig.add_scatter(..., secondary_y=True)',
      brief: '组合图与双 y 轴：柱+线叠一张图，各配各的轴；多子图网格也归它管。',
      examples: [
        { title: '柱+线双轴时间历程（实测套路）', code: `from plotly.subplots import make_subplots\n\nfig = make_subplots(specs=[[{'secondary_y': True}]])   # 一张图, 左右两个 y 轴\n\nfig.add_bar(x=ts_cnt.index, y=ts_cnt.values, name='每小时数据量',\n            marker_color='#82B0D2', secondary_y=False)        # 柱 -> 左轴\nfig.add_scatter(x=ts_cnt.index, y=ts_cnt.values / 60, name='作废比例',\n                mode='lines', line_color='#FA7F6F',\n                secondary_y=True)                              # 线 -> 右轴\n\nfig.update_layout(title='作废数据量时间历程',\n                  hovermode='x unified')   # 悬停一列竖线, 两轴数值合在一个框\nfig.update_yaxes(title_text='数据量(条)', range=[0, 66], secondary_y=False)\nfig.update_yaxes(title_text='作废比例', range=[0, 1.08], secondary_y=True)` },
      ],
      pitfalls: [
        'add_scatter/add_bar 的 <b>secondary_y 必须显式传</b>，不传全叠在左轴，右轴根本不出现。',
        'update_yaxes 同样要带 secondary_y 指明改哪根轴——不带时改的永远是左轴，"改了右轴范围没生效"就是这条。',
        '多子图网格：make_subplots(rows=2, cols=1, subplot_titles=(\'上\', \'下\'))，add_* 里再传 row=、col= 定位到哪个格子。',
        '双轴图强烈建议配 <b>hovermode="x unified"</b>：悬停时同一 x 的两轴数值合并一个悬浮框，对照着看不用来回猜。',
      ],
      related: ['bar-pie-imshow', 'layout', 'express'],
      tags: ['双轴', '组合图', 'subplots', '时间历程'],
    },
    {
      name: '控件与联动', sig: 'fig.update_xaxes(rangeslider_visible=True, rangeselector=...) / Dash dcc.DatePickerRange / st.date_input',
      brief: '加筛选控件的两条路：图内日期滑块（零代码，纯 HTML 可用）与跨图联动（要上 web 框架）。',
      examples: [
        { title: '图内日期筛选：两行代码，导出的 HTML 里照样能筛（首选）', code: `# 只对日期轴生效( x 轴是时间列/时间索引 )\nfig.update_xaxes(\n    rangeslider_visible=True,             # 图下方出现可拖动缩放的时间窗\n    rangeselector=dict(buttons=[          # 一排快捷按钮\n        dict(count=1, label='近1月', step='month', stepmode='backward'),\n        dict(count=3, label='近3月', step='month', stepmode='backward'),\n        dict(count=1, label='今年',  step='year',  stepmode='todate'),\n        dict(label='全部', step='all'),\n    ]))\nfig.write_html('交互版.html', include_plotlyjs='cdn')   # 控件原样保留在单文件里\n\n# pyecharts 的对位物: 轴缩放滑块(同样零后端)\n# from pyecharts.options import DataZoomOpts\n# bar.set_global_opts(datazoom_opts=[opts.DataZoomOpts(type_='slider')])` },
        { title: '跨图联动：一个日期选择器筛掉整页所有图（要上 web 框架）', code: `# 方案A: Dash(plotly 官方框架) —— 选日期, 回调重画全部图\nfrom dash import Dash, dcc, html, Input, Output\napp = Dash()\napp.layout = html.Div([\n    dcc.DatePickerRange(id='rng',\n        start_date=df.index.min(), end_date=df.index.max()),\n    dcc.Graph(id='g1'), dcc.Graph(id='g2'),\n])\n@app.callback(Output('g1', 'figure'), Output('g2', 'figure'),\n              Input('rng', 'start_date'), Input('rng', 'end_date'))\ndef draw(s, e):\n    part = df.loc[s:e]\n    hourly = part.resample('h').size()            # Series: index+值\n    return px.bar(x=hourly.index, y=hourly.values), px.imshow(part.corr())\napp.run()          # 跑本地服务, 不再是单文件 HTML\n\n# 方案B: streamlit —— 写法最省事, 改控件自动整页重跑\n# d = st.date_input('起始日期')\n# st.plotly_chart(px.line(df[df.index >= d]), use_container_width=True)\n\n# 方案C(临时): Jupyter 里 ipywidgets.interact 重绘, 仅 notebook 内有效` },
      ],
      pitfalls: [
        'rangeslider 默认把图压到一半高度给滑块腾位：竖向空间紧张就只留 rangeselector 按钮（rangeslider_visible=False）。',
        '<b>rangeselector/rangeslider 只对时间轴生效</b>：x 轴是分类或数字时不出现，先确保 x 是 datetime。',
        '单文件 HTML 能带图内控件，但<b>带不了跨图联动</b>——要"选个日期全页图刷新"只能 Dash/streamlit（要起服务）或手写 JS。',
        'pyecharts 的 Page/Tab 只是摆多图，联动筛选得自己写 JS 或进框架；它的 datazoom 只缩放自己那张图的轴。',
        'cdn 版导出的 HTML 打开要联网（见「导出」条目），带控件的报告发给离线同事记得改内嵌。',
      ],
      related: ['subplots-双轴', '导出', '选型-三方对比'],
      tags: ['日期筛选', 'rangeslider', '控件', '联动', 'dash', 'streamlit'],
    },
    {
      name: '选型-三方对比', sig: 'matplotlib+seaborn 静态 / plotly 交互HTML / pyecharts 中文大屏 —— 按产物形态选库',
      brief: 'seaborn / plotly / pyecharts 三家定位速查：本质、产物、强项、何时选谁。',
      examples: [
        { title: '选型速查', code: `# 选型一句话:\n#   要存文件(论文/Word/PDF, 静态)        -> matplotlib, 统计图加 seaborn\n#   要发出去还能点(悬停/缩放/日期筛选)   -> plotly\n#   要中文地图/大屏/动效                 -> pyecharts\n#   要仪表盘+控件联动                    -> Dash / streamlit / gradio 驱动 plotly\n\n# 三家画同一张"每小时数据量"柱状图的手感对比:\n# seaborn(matplotlib 套壳, 静态):\nax = sns.barplot(x=stat.index, y=stat.values, color='#82B0D2')\nax.figure.savefig('a.png', dpi=150)\n\n# plotly(Python 原生引擎, 交互):\nfig = px.bar(x=stat.index, y=stat.values, text=stat.values)\nfig.write_html('a.html', include_plotlyjs='cdn')\n\n# pyecharts(ECharts JS 封装, 配置字典风格):\nbar = Bar().add_xaxis(list(stat.index)).add_yaxis('数据量', list(stat.values))\nbar.set_global_opts(title_opts=opts.TitleOpts(title='每小时数据量'))\nbar.render('a.html')` },
      ],
      pitfalls: [
        '<b>seaborn 是 matplotlib 的封装、pyecharts 是 JS 库的封装，plotly 才是 Python 原生引擎</b>——报错来源不同：seaborn 报错看 matplotlib，pyecharts 的错常指向 JS 层要开浏览器 console 看。',
        '同一份报告<b>别三家混画</b>：样式口径不一致看着乱，静态一张皮、交互一张皮分开成套。',
        'seaborn 的统计图种类（箱线/小提琴/回归图）plotly 大多有等价物但样式要自己调；反过来 plotly 的悬停/联动 seaborn 做不到——需求先定性（静态还是交互）再选库。',
        'pyecharts 的独特价值就三样：中文文档、中国地图、大屏动效；不碰这三样时 plotly 通常更顺手（Figure 对象式 API 比配置字典好调试）。',
      ],
      related: ['express', 'bar-pie-imshow', '控件与联动'],
      tags: ['选型', 'seaborn', 'pyecharts', '对比', '分工'],
    },
  ],
});
