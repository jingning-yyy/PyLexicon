/* pywin32：Windows COM 自动化，驱动真实 Excel/WPS/Word */
window.MODULES = window.MODULES || [];

MODULES.push({
  id: 'pywin32', name: 'pywin32', icon: '🪟', category: '自动化与效率',
  doc: 'https://mhammond.github.io/pywin32/',
  desc: '通过 COM 接口驱动本机装好的 Office/WPS：透明解密的密文件、调表格列宽、操作文本框——python-docx/openpyxl 够不着的地方就靠它。仅 Windows 可用。',
  install: 'pip install pywin32',
  aliases: ['win32com', 'com', 'excel com', 'wps', 'ole'],
  tips: [
    '判断要不要用它：文件是<b>加密系统管的密文件</b>（openpyxl 读出 BadZipFile）、要改<b>文本框/表格列宽/页面设置</b>，就上 COM；普通读写继续用 openpyxl / python-docx。',
    '写 COM 脚本的铁律：CoInitialize → DispatchEx → app.DisplayAlerts 关掉 → <b>try/finally 里必 Quit</b>，否则进程残留。',
  ],
  entries: [
    {
      name: 'Excel-COM读写', sig: "app = win32com.client.DispatchEx('Excel.Application') / wb.Worksheets(1).UsedRange.Value",
      brief: '驱动 Excel/WPS 表格读写；企业加密系统的密文件靠受信 Excel 进程透明解密后再读。',
      examples: [
        { title: '密文件透明解密读取（实测通用写法）', code: `import win32com.client\nfrom pathlib import Path\n\ndef read_xlsx_via_com(path):\n    app = win32com.client.DispatchEx('Excel.Application')  # 独立受信进程, 能自动解密\n    app.Visible = False\n    app.DisplayAlerts = False\n    try:\n        wb = app.Workbooks.Open(str(Path(path).resolve()), ReadOnly=True, UpdateLinks=0)\n        try:\n            vals = wb.Worksheets(1).UsedRange.Value   # 一次取整个已用区域\n        finally:\n            wb.Close(SaveChanges=False)\n    finally:\n        app.Quit()                                    # 不 Quit 进程就残留了\n    if vals is None:\n        return []\n    if not isinstance(vals, (list, tuple)):\n        vals = ((vals,),)                             # 单格 -> 标量, 补成 1x1\n    rows = []\n    for r in vals:                                    # 单行/单列是一维序列, 补齐成二维\n        if not isinstance(r, (list, tuple)):\n            r = (r,)\n        rows.append([int(v) if isinstance(v, float) and v == int(v)   # 11.0 -> 11, 显示干净\n                     else v if isinstance(v, (int, float, str, bool, type(None)))\n                     else str(v) for v in r])\n    return rows\n\n# openpyxl 读密文件直接 BadZipFile, 先 try 它再回退 COM 是标准套路` },
      ],
      pitfalls: [
        '<b>UsedRange.Value 的返回形状不固定</b>：单格=标量、单行/单列=一维元组、区域=二维元组——解析前必须兜这三种情况。',
        'COM 返回的数字全是 float（11.0），日期也是 COM 日期格式；入库前转 int/str，不然表格里全是 11.0。',
        '<code>Dispatch</code> 可能复用已开的 Excel 实例（你开着的表格被它动）；<b>DispatchEx 每次新开独立进程</b>，脚本用 Ex 版干净。',
        'WPS 表格的 ProgID 是 <code>KET.Application</code>（装了 WPS 没装 Office 的机器），Excel 是 <code>Excel.Application</code>。',
        'Workbooks.Open 的路径<b>必须是绝对路径</b>，且文件被占用/只读属性时传 ReadOnly=True 才稳。',
      ],
      related: ['Word-WPS-COM', 'pythoncom-CoInitialize'],
      tags: ['excel', 'com', '透明解密', 'wps'],
    },
    {
      name: 'Word-WPS-COM', sig: 'app = DispatchEx("KWPS.Application") / doc.Tables(1).Cell(1,1).Range.Text / t.Columns(i).Width',
      brief: '驱动 Word/WPS 文字改表格列宽、字号、读单元格——python-docx 够不着的版面活。',
      examples: [
        { title: '批量修报告表格列宽（实测写法）', code: `import win32com.client\nimport pythoncom\n\npythoncom.CoInitialize()                              # WPS 的 COM 前必须调\napp = win32com.client.DispatchEx("KWPS.Application")  # WPS 文字; Office 是 "Word.Application"\napp.Visible = False\napp.DisplayAlerts = 0\ntry:\n    doc = app.Documents.Open(r'D:\\报告.docx', ReadOnly=False,\n                             AddToRecentFiles=False, Visible=False)\n    ps = doc.Sections(1).PageSetup\n    avail = ps.PageWidth - ps.LeftMargin - ps.RightMargin   # 可用文本宽(pt)\n    for ti in range(1, doc.Tables.Count + 1):\n        t = doc.Tables(ti)\n        print(t.Columns.Count, '列')\n        t.AutoFitBehavior(0)                            # 固定布局(禁自动伸展)\n        for ci, ratio in enumerate([0.42, 0.58], 1):    # 按比例分列宽\n            t.Columns(ci).Width = int(avail * ratio)\n        txt = t.Cell(1, 1).Range.Text\n        txt = txt.replace('\\r', '').replace('\\x07', '').strip()  # 单元格文本带 \\x07 结尾符\n    doc.Save()\n    doc.Close(False)\nfinally:\n    app.Quit()` },
      ],
      pitfalls: [
        '<b>Cell(r, c).Range.Text 末尾带 \\x07（单元格结束符）</b>和 \\r，比较/入库前必须 strip 掉，否则判等永远失败。',
        '合并单元格的表 <code>Columns.Count</code> 会异常或返回虚值，先 try 跳过，别让一张怪表炸掉整批报告。',
        '改文字用 <code>Cell(r,c).Range.Text = "..."</code>，改格式在 Range 上设 Font.Bold/Font.Size；Word 里 Bold=-1 是加粗。',
        'doc.Close(False) 的 False=不保存修改；要存就 doc.Save() 后再 Close——只 Close 不 Save 会丢改动。',
        'python-docx 能干的事（读段落、换模板字）优先 python-docx，COM 留给它够不着的：文本框、表格列宽、页面设置、透明解密。',
      ],
      related: ['Excel-COM读写', 'pythoncom-CoInitialize'],
      tags: ['word', 'wps', '表格', '列宽', '报告'],
    },
    {
      name: 'pythoncom-CoInitialize', sig: 'pythoncom.CoInitialize() / pythoncom.CoUninitialize()',
      brief: 'COM 线程初始化：脚本或子线程调 COM 前的第一行。',
      examples: [
        { title: '', code: `import pythoncom\nimport win32com.client\n\npythoncom.CoInitialize()          # 脚本开头调一次(WPS 尤其需要)\ntry:\n    app = win32com.client.DispatchEx('Excel.Application')\n    ...                            # 干活\nfinally:\n    app.Quit()\n    pythoncom.CoUninitialize()     # 成对出现\n\n# 子线程里用 COM: 每个线程各自 Initialize/Uninitialize\nfrom threading import Thread\n\ndef worker(path):\n    pythoncom.CoInitialize()       # 不调这里直接报 CoInitialize not called\n    try:\n        ...\n    finally:\n        pythoncom.CoUninitialize()\n\nThread(target=worker, args=(r'D:\\a.xlsx',)).start()` },
      ],
      pitfalls: [
        '<b>子线程里 Dispatch 前不调 CoInitialize 必报错</b>（主线程有时不调也能跑，别被惯坏——WPS 上主线程也得调）。',
        'COM 对象<b>不能跨线程传递</b>：线程 A 创建的 app 对象线程 B 用不了，各线程自己 Dispatch，只传文件路径这类数据。',
        'Initialize/Uninitialize 必须成对且在同一线程，放 try/finally，漏了 Uninitialize 线程资源不释放。',
      ],
      related: ['Excel-COM读写', 'Word-WPS-COM'],
      tags: ['com', '线程', 'coinitialize'],
    },
  ],
});
