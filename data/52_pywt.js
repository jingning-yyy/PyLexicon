/* PyWavelets(pywt)：小波变换，谱线/信号去噪的标准工具 */
window.MODULES = window.MODULES || [];

MODULES.push({
  id: 'pywt', name: 'PyWavelets (pywt)', icon: '🌊', category: '数据处理',
  doc: 'https://pywavelets.readthedocs.io/',
  desc: '小波分解/重构/阈值去噪：光谱、振动、传感器一类一维信号的平滑去噪首选，比滑动平均保留峰形（实测 X 射线透射/荧光谱线的标配预处理）。',
  install: 'pip install PyWavelets',
  pkg: 'PyWavelets',
  aliases: ['小波', '小波去噪', 'wavelet', '去噪', 'PyWavelets'],
  tips: [
    '记一条流水线就够了：<b>wavedec 分解 → 对细节系数 threshold 软阈值 → waverec 重构</b>，近似系数(趋势)不动。',
    '小波去噪和 savgol_filter 的分工：小波保峰去噪更彻底但参数多，savgol 简单快、适合轻度平滑；谱线重噪声用小波，轻毛刺用 savgol。',
  ],
  entries: [
    {
      name: 'wavedec-waverec', sig: "coeffs = pywt.wavedec(x, 'db4', level=5) / y = pywt.waverec(coeffs, 'db4')",
      brief: '小波分解与重构：信号 ↔ [近似系数, 细节系数...] 多层拆解。',
      examples: [
        { title: '谱线去噪完整流程（实测通用写法）', code: `import numpy as np\nimport pywt\n\ndef wavelet_denoise(x, wavelet='db4', level=5):\n    coeffs = pywt.wavedec(x, wavelet, level=level)\n    # coeffs = [近似cA_5, 细节cD_5, cD_4, ..., cD_1]\n    sigma = np.median(np.abs(coeffs[-1])) / 0.6745      # 用最细一层估噪声幅度\n    thr = sigma * np.sqrt(2 * np.log(len(x)))           # Donoho 通用阈值\n    processed = [coeffs[0]]                             # 近似系数(趋势)原样保留\n    processed += [pywt.threshold(c, value=thr, mode='soft') for c in coeffs[1:]]\n    y = pywt.waverec(processed, wavelet)\n    return y[:len(x)]                                   # 重构末尾多出延拓点, 切回原长\n\nx = np.random.randn(4096).cumsum()          # 假装一条谱线\ny = wavelet_denoise(x)                      # db4 + 5 层是谱线的常用配置` },
      ],
      pitfalls: [
        '<b>waverec 重构出的长度常比原信号多几个点</b>（边界延拓），务必 <code>y[:len(x)]</code> 切回原长，否则和能量列做差时报形状不匹配。',
        '分解和重构的 wavelet 参数<b>必须写同一个</b>，一个 db4 一个 db8 重构出来的就不是原信号了。',
        'coeffs[0] 是近似系数（低频趋势），去噪时<b>不要动它</b>；动了整条基线跟着变形。',
      ],
      related: ['threshold-去噪', '选波与层数'],
      tags: ['小波', '去噪', '分解', '重构', '谱线'],
    },
    {
      name: 'threshold-去噪', sig: "pywt.threshold(c, value=阈值, mode='soft'/'hard')",
      brief: '系数阈值化：小于阈值的分量压平，这是去噪真正发生的一步。',
      examples: [
        { title: '软阈值 vs 硬阈值', code: `import numpy as np\nimport pywt\n\nc = np.array([0.2, -3.5, 0.8, 5.1, -0.1])\npywt.threshold(c, value=1.0, mode='soft')   # [ 0. , -2.5,  0. ,  4.1,  0. ]  整体向 0 收\npywt.threshold(c, value=1.0, mode='hard')   # [ 0. , -3.5,  0. ,  5.1,  0. ]  直接置零\n\n# 阈值怎么定: Donoho 通用阈值(N=信号长度, 定式不用改)\nN = 4096\nsigma = np.median(np.abs(c)) / 0.6745       # 稳健噪声估计(抗离群点)\nthr = sigma * np.sqrt(2 * np.log(N))\n\n# pywt 本体没有一键去噪封装, wavedec+threshold+waverec 三步就是标准做法` },
      ],
      pitfalls: [
        "<b>mode='soft'（软阈值）更平滑</b>，谱线去噪默认用它；'hard' 保细节但容易留毛刺。",
        '阈值给小了噪声还在，给大了把弱峰一起削掉——调参时只动 level 或 wavelet，阈值公式里 √(2·ln N) 是定式不用改。',
        '<code>0.6745</code>（= Φ⁻¹(0.75)）是噪声估计的定式系数，np.median 比 np.mean 抗离群点，别换成 mean。',
      ],
      related: ['wavedec-waverec'],
      tags: ['阈值', '软阈值', '去噪'],
    },
    {
      name: '选波与层数', sig: "pywt.wavelist() / pywt.wavedec(x, 'db4', level=5)",
      brief: '小波基与分解层数怎么选：谱线数据的经验配置。',
      examples: [
        { title: '', code: `import pywt\n\npywt.wavelist()                       # 全部内置小波族: ['haar', 'db1'...'sym20', 'coif1'...]\npywt.wavelist('db')                   # 只看 Daubechies 族\n\n# 谱线/传感器信号经验配置:\n#   wavelet='db4'~'db8' 或 'sym8'   -> 光谱最常用, 支撑长度适中\n#   level=3~5                       -> 4096 通道谱线用 5 层; 短信号(几百点)用 3 层\n#   层数过大 -> 近似系数只剩整体漂移, 重构出来谱形变宽\n\n# 想看每层细节是什么:\ncoeffs = pywt.wavedec(x, 'db4', level=5)\nfor i, c in enumerate(reversed(coeffs[1:]), start=1):\n    print(f'cD_{i}: len={len(c)}')    # 越细的层点越少、管越高频的噪声` },
      ],
      pitfalls: [
        '<b>level 有上限</b>（由信号长度和小波支撑长度决定），超了直接报错；4096 点配 db4 最多 13 层左右，取 5 足够。',
        "haar('db1') 支撑太短，谱线用它会出方块感；用 db 系以上的小波族。",
        '去噪效果最终看指标：去噪前后分别建模算 R²，涨了才算数——别只看曲线"顺眼"。',
      ],
      related: ['wavedec-waverec', 'threshold-去噪'],
      tags: ['db4', '层数', '选型', '小波基'],
    },
  ],
});
