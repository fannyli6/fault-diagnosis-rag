// mock.js — single source of mock data for all pages

const DB = {
  equipment: [
    { id: 'CNC-07', name: 'CNC 加工中心 #07', type: 'CNC', status: 'alarm', alarmCode: 'SP9050' },
    { id: 'CNC-03', name: 'CNC 加工中心 #03', type: 'CNC', status: 'running' },
    { id: 'CNC-05', name: 'CNC 加工中心 #05', type: 'CNC', status: 'maintenance' },
    { id: 'STAMP-03', name: '3号冲压机', type: 'Stamping', status: 'running' },
    { id: 'ASSY-01', name: 'A产线装配工位', type: 'Assembly', status: 'running' },
    { id: 'CNC-12', name: 'CNC 加工中心 #12', type: 'CNC', status: 'idle' },
  ],

  // pre-canned Q&A for the diagnostic demo
  diagnoses: {
    'CNC-07 报警代码 SP9050 怎么处理？': {
      keywords: ['SP9050','报警代码','CNC-07','处理'],
      intent: { type: '故障排查型', color: 'purple', confidence: 96 },
      modules: ['doc','db','iot','case'],
      answer: {
        cause: 'CNC-07 主轴伺服驱动器过载报警（SP9050），当前主轴振动 RMS 值 4.8mm/s 超过报警阈值 4.0mm/s，主轴电流 38A 超过额定 35A。',
        causeSources: [{ tag: 'IoT-SCADA', type: 'iot' }, { tag: '手册 P142', type: 'doc' }],
        steps: [
          { text: '安全断电，确认主轴停止后检查切削液液位和滤芯状态', src: 'SOP P8', type: 'doc' },
          { text: '若滤芯堵塞，更换滤芯（备件号 FL-07-Standard，当前库存 0 件，需紧急补货）', src: '手册 P142', type: 'doc', src2: 'ERP-库存', type2: 'db' },
          { text: '检查主轴驱动器散热风扇是否正常运转', src: '手册 P143', type: 'doc' },
          { text: '恢复供电后空载试运行，确认振动值降至 2.0mm/s 以下', src: 'SOP P8', type: 'doc' },
        ],
        data: [
          { text: '近 7 天主轴振动呈上升趋势：08-13 均值 2.1mm/s → 08-18 均值 4.5mm/s，增幅 114%', src: 'IoT-趋势', type: 'iot' },
          { text: '近 30 天同类报警 2 次（08-15、08-10），均与切削液系统相关', src: 'MES-工单', type: 'db' },
        ],
        cases: [
          { id: '2026-0712', sim: 94, desc: 'CNC-03 同型号设备同类报警，原因为滤芯堵塞，更换后恢复', verified: true },
          { id: '2026-0589', sim: 87, desc: 'CNC-07 主轴过载，加工参数设置不当，调整进给速度 F 值从 1200 降至 800', verified: true },
        ],
        validation: { passed: true, iterations: 1, latency: '2.3s' },
      },
    },
    '今天A产线良率掉了5%，查原因': {
      keywords: ['良率','产线','5%','查原因','掉了'],
      intent: { type: '异常分析型', color: 'purple', confidence: 92 },
      modules: ['db','iot','doc'],
      answer: {
        cause: 'A 产线今日良率 91.2%，较昨日 96.1% 下降 5%。MES 记录显示不良品集中在 CNC-07 加工工序，主要缺陷为尺寸超差。',
        causeSources: [{ tag: 'MES-产量', type: 'db' }],
        steps: [
          { text: '检查 CNC-07 刀具磨损状态，当前累计加工时长 48 小时，已超更换周期（40 小时）', src: 'MES-工时', type: 'db' },
          { text: '复核 CNC-07 加工程序参数，主轴转速 S=6000、进给 F=1200，与标准工艺卡一致', src: 'SOP-工艺卡', type: 'doc' },
          { text: '检查切削液浓度，IoT 传感器读数 6.2%（标准 8-12%），需补加切削液', src: 'IoT-浓度', type: 'iot' },
          { text: '更换 CNC-07 刀具并调整切削液浓度后试加工 10 件，确认良率恢复', src: 'SOP-换刀', type: 'doc' },
        ],
        data: [
          { text: 'CNC-07 近 3 小时主轴振动从 2.1 升至 3.8 mm/s，与刀具磨损趋势吻合', src: 'IoT-趋势', type: 'iot' },
          { text: 'CNC-07 上次换刀时间 08-14，累计加工 48 小时', src: 'MES-工时', type: 'db' },
          { text: 'QMS 记录：今日不良品 23 件中 18 件来自 CNC-07，缺陷类型为外径超差 +0.05mm', src: 'QMS-质检', type: 'db' },
        ],
        cases: [
          { id: '2026-0623', sim: 88, desc: 'A产线良率下降，CNC-07 刀具磨损导致，更换后恢复', verified: true },
        ],
        validation: { passed: true, iterations: 2, latency: '5.7s' },
      },
    },
    '3号冲压机下个月会不会出问题？': {
      keywords: ['冲压机','下个月','会不会','出问题','预测'],
      intent: { type: '预测维护型', color: 'green', confidence: 93 },
      modules: ['iot','case'],
      answer: {
        cause: '3 号冲压机当前运行状态正常，但 IoT 趋势分析显示离合器液压压力近 30 天缓慢下降（从 8.2MPa 降至 7.1MPa），降幅 13.4%。基于 RUL 预测模型，预计 18-25 天后可能降至报警阈值 6.0MPa。',
        causeSources: [{ tag: 'IoT-趋势', type: 'iot' }, { tag: 'RUL模型', type: 'iot' }],
        steps: [
          { text: '安排本周内检查离合器液压系统密封件状态', src: '手册 P89', type: 'doc' },
          { text: '准备离合器密封件备件（备件号 CL-03-SEAL，当前库存 3 件，充足）', src: 'ERP-库存', type: 'db' },
          { text: '建议在 15 天内安排预防性更换，避免非计划停机', src: '预测建议', type: 'iot' },
        ],
        data: [
          { text: '离合器液压压力 30 天趋势：8.2 → 7.1 MPa，斜率 -0.037 MPa/天', src: 'IoT-趋势', type: 'iot' },
          { text: 'RUL 预测：剩余可用寿命 18-25 天（置信区间 95%）', src: 'RUL模型', type: 'iot' },
          { text: '同类设备历史平均密封件寿命：210 天，当前已运行 195 天', src: '案例统计', type: 'case' },
        ],
        cases: [
          { id: '2026-0418', sim: 85, desc: 'STAMP-01 离合器压力下降，密封件老化导致，预防性更换后避免停机', verified: true },
          { id: '2025-1203', sim: 78, desc: 'STAMP-02 离合器故障停机，密封件完全失效导致，停机 8 小时', verified: true },
        ],
        validation: { passed: true, iterations: 1, latency: '4.1s' },
      },
    },
    '冲压机 STAMP-01 的离合器液压压力标准范围是多少？': {
      keywords: ['STAMP-01','离合器','液压压力','标准范围','标准'],
      intent: { type: '咨询查询型', color: 'blue', confidence: 90 },
      modules: ['doc'],
      answer: {
        cause: '根据冲压机维护手册 V2.1 第三章，STAMP-01 离合器液压系统工作压力标准范围为 7.5-8.5 MPa，报警阈值 6.0 MPa（低压）和 9.5 MPa（高压）。',
        causeSources: [{ tag: '手册 P89', type: 'doc' }],
        steps: [
          { text: '正常工作压力：7.5-8.5 MPa', src: '手册 P89', type: 'doc' },
          { text: '低压报警阈值：6.0 MPa（压力不足，可能密封件老化）', src: '手册 P89', type: 'doc' },
          { text: '高压报警阈值：9.5 MPa（压力过高，可能管路堵塞）', src: '手册 P89', type: 'doc' },
        ],
        data: [],
        cases: [],
        validation: { passed: true, iterations: 1, latency: '1.2s' },
      },
    },
    '伺服驱动器过热报警的排查步骤是什么？': {
      keywords: ['伺服驱动器','过热','报警','排查','步骤'],
      intent: { type: '故障排查型', color: 'purple', confidence: 94 },
      modules: ['doc','case'],
      answer: {
        cause: '伺服驱动器过热报警通常由散热风扇故障、环境温度过高、负载过大或驱动器内部元件老化引起。',
        causeSources: [{ tag: '手册 P156', type: 'doc' }],
        steps: [
          { text: '1. 检查驱动器散热风扇是否正常运转，用手感受出风口风量', src: '手册 P156', type: 'doc' },
          { text: '2. 查看驱动器环境温度，确认电柜通风是否正常', src: '手册 P156', type: 'doc' },
          { text: '3. 检查负载电流是否超出额定值，查看加减速参数设置', src: '手册 P157', type: 'doc' },
          { text: '4. 清洁驱动器散热片和过滤网，确保散热通道畅通', src: 'SOP P12', type: 'doc' },
        ],
        data: [],
        cases: [
          { id: '2026-0341', sim: 82, desc: 'CNC-05 伺服驱动器报警，散热风扇损坏导致过热，更换风扇组件', verified: false },
        ],
        validation: { passed: true, iterations: 1, latency: '2.1s' },
      },
    },
    '切削液泵的日常维护周期和检查项有哪些？': {
      keywords: ['切削液泵','维护周期','检查项','日常'],
      intent: { type: '咨询查询型', color: 'blue', confidence: 91 },
      modules: ['doc'],
      answer: {
        cause: '切削液泵的日常维护按照设备点检标准 SOP 执行，包含日检、周检和月检三个周期级别。',
        causeSources: [{ tag: 'SOP P24', type: 'doc' }],
        steps: [
          { text: '日检：检查切削液液位、泵运转声音、出口压力表读数（正常 2.5-3.5 L/min）', src: 'SOP P24', type: 'doc' },
          { text: '周检：清洁泵入口过滤网，检查管路接头密封性', src: 'SOP P25', type: 'doc' },
          { text: '月检：检测切削液浓度（标准 8-12%）、pH 值（8.5-9.5），更换滤芯', src: '手册 P142', type: 'doc' },
        ],
        data: [],
        cases: [],
        validation: { passed: true, iterations: 1, latency: '1.5s' },
      },
    },
    '上个月哪些设备的故障率最高？': {
      keywords: ['上个月','故障率','最高','哪些设备','统计'],
      intent: { type: '统计查询型', color: 'blue', confidence: 95 },
      modules: ['db'],
      answer: {
        cause: '根据 MES 工单系统统计，上个月（7月）故障率排名前三的设备如下：',
        causeSources: [{ tag: 'MES-工单', type: 'db' }],
        steps: [
          { text: 'CNC-07：故障 4 次，累计停机 12.5 小时，主因为主轴过载+切削液系统', src: 'MES-工单', type: 'db' },
          { text: 'STAMP-01：故障 3 次，累计停机 8.0 小时，主因为离合器液压系统', src: 'MES-工单', type: 'db' },
          { text: 'CNC-05：故障 2 次，累计停机 6.0 小时，主因为伺服驱动器过热', src: 'MES-工单', type: 'db' },
        ],
        data: [],
        cases: [],
        validation: { passed: true, iterations: 1, latency: '2.0s' },
      },
    },
    'CNC-05 最近三次维修记录是什么？': {
      keywords: ['CNC-05','维修记录','最近','三次'],
      intent: { type: '统计查询型', color: 'blue', confidence: 93 },
      modules: ['db','case'],
      answer: {
        cause: 'CNC-05 最近三次维修记录如下（来源：MES 工单系统 + 案例库）：',
        causeSources: [{ tag: 'MES-工单', type: 'db' }, { tag: '案例库', type: 'case' }],
        steps: [
          { text: '2026-03-15：伺服驱动器报警，散热风扇损坏导致过热，更换风扇组件，停机 4.0h', src: 'MES-工单', type: 'db' },
          { text: '2026-02-08：Z轴位置偏差，丝杠润滑不良，重新润滑+参数标定，停机 2.0h', src: 'MES-工单', type: 'db' },
          { text: '2026-01-22：切削液泵流量不足，滤芯堵塞，更换滤芯，停机 1.5h', src: '案例库', type: 'case' },
        ],
        data: [],
        cases: [
          { id: '2026-0341', sim: 100, desc: 'CNC-05 伺服驱动器报警，散热风扇损坏导致过热', verified: false },
        ],
        validation: { passed: true, iterations: 1, latency: '2.2s' },
      },
    },
    '当前有哪些未关闭的工单？': {
      keywords: ['未关闭','工单','当前','哪些'],
      intent: { type: '统计查询型', color: 'blue', confidence: 94 },
      modules: ['db'],
      answer: {
        cause: '当前系统中未关闭工单共 3 条（来源：MES 工单系统）：',
        causeSources: [{ tag: 'MES-工单', type: 'db' }],
        steps: [
          { text: 'WO-0819-01：CNC-07 主轴振动异常，状态：处理中，负责人：李工，创建：08-19 14:30', src: 'MES-工单', type: 'db' },
          { text: 'WO-0818-03：STAMP-02 离合器压力偏低，状态：待件，负责人：赵强，创建：08-18 09:15', src: 'MES-工单', type: 'db' },
          { text: 'WO-0817-05：ASSY-01 传送带卡顿，状态：处理中，负责人：孙伟，创建：08-17 16:20', src: 'MES-工单', type: 'db' },
        ],
        data: [],
        cases: [],
        validation: { passed: true, iterations: 1, latency: '1.8s' },
      },
    },
    'CNC-07 主轴温度最近24小时趋势如何？': {
      keywords: ['CNC-07','主轴温度','24小时','趋势'],
      intent: { type: '预测维护型', color: 'green', confidence: 92 },
      modules: ['iot'],
      answer: {
        cause: 'IoT 时序数据分析显示，CNC-07 主轴温度近 24 小时呈缓步上升趋势，当前值 62°C，尚未达到报警阈值 80°C，但需关注升温速率。',
        causeSources: [{ tag: 'IoT-SCADA', type: 'iot' }],
        steps: [
          { text: '近 24 小时主轴温度从 54°C 升至 62°C，升温 8°C，平均 0.33°C/h', src: 'IoT-趋势', type: 'iot' },
          { text: '异常时间点：08-19 14:00 出现温度跳变（58°C→65°C），持续 15 分钟后回落', src: 'IoT-异常', type: 'iot' },
        ],
        data: [
          { text: '当前温度 62°C，阈值 80°C，余量 18°C', src: 'IoT-实时', type: 'iot' },
          { text: '同型号设备正常工作温度范围：45-65°C', src: 'IoT-基线', type: 'iot' },
        ],
        cases: [],
        validation: { passed: true, iterations: 1, latency: '2.5s' },
      },
    },
    'STAMP-02 的振动传感器有没有异常？': {
      keywords: ['STAMP-02','振动','传感器','异常'],
      intent: { type: '预测维护型', color: 'green', confidence: 91 },
      modules: ['iot'],
      answer: {
        cause: 'IoT 数据显示 STAMP-02 振动传感器当前读数正常，但存在间歇性异常脉冲，建议持续监控。',
        causeSources: [{ tag: 'IoT-SCADA', type: 'iot' }],
        steps: [
          { text: '当前振动 RMS 值 3.2mm/s，阈值 5.0mm/s，状态正常', src: 'IoT-实时', type: 'iot' },
          { text: '近 24 小时出现 2 次振动脉冲峰值（08-19 10:15 峰值 4.6mm/s，08-19 16:42 峰值 4.2mm/s），均未超阈值', src: 'IoT-异常', type: 'iot' },
        ],
        data: [
          { text: '振动频率分析：主频段 25-40Hz 正常，异常脉冲集中在 50Hz 附近', src: 'IoT-频谱', type: 'iot' },
        ],
        cases: [],
        validation: { passed: true, iterations: 1, latency: '2.3s' },
      },
    },
    'CNC-07 Z轴伺服报警怎么处理？': {
      keywords: ['CNC-07','Z轴','伺服','报警','处理'],
      intent: { type: '故障排查型', color: 'purple', confidence: 89 },
      modules: ['case','doc'],
      answer: {
        cause: 'CNC-07 Z轴伺服报警通常由位置偏差超差、丝杠润滑不良或伺服参数异常引起。',
        causeSources: [{ tag: '手册 P168', type: 'doc' }],
        steps: [
          { text: '检查 Z 轴伺服器报警代码，确认是否为位置偏差超差（E-301）', src: '手册 P168', type: 'doc' },
          { text: '检查丝杠润滑系统是否正常供油，手动打油 5 次后复位', src: 'SOP P15', type: 'doc' },
          { text: '重新标定 Z 轴原点位置，确认回零精度在 ±0.01mm 以内', src: 'SOP P16', type: 'doc' },
        ],
        data: [],
        cases: [
          { id: '2026-0728', sim: 95, desc: 'CNC-07 Z轴伺服报警，参数异常，重新标定后恢复', verified: true },
        ],
        validation: { passed: true, iterations: 1, latency: '2.0s' },
      },
    },
    '冲压机离合器故障停机过吗？': {
      keywords: ['冲压机','离合器','故障','停机','过吗'],
      intent: { type: '咨询查询型', color: 'blue', confidence: 88 },
      modules: ['case'],
      answer: {
        cause: '案例库匹配到 2 条冲压机离合器相关故障历史记录：',
        causeSources: [{ tag: '案例库', type: 'case' }],
        steps: [
          { text: '案例 2026-0418：STAMP-01 离合器液压压力下降，密封件老化导致，预防性更换后避免停机', src: '案例库', type: 'case' },
          { text: '案例 2025-1203：STAMP-02 离合器故障停机，密封件完全失效导致，紧急更换，停机 8 小时', src: '案例库', type: 'case' },
        ],
        data: [],
        cases: [
          { id: '2026-0418', sim: 92, desc: 'STAMP-01 离合器压力下降，密封件老化，预防性更换', verified: true },
          { id: '2025-1203', sim: 85, desc: 'STAMP-02 离合器故障停机，密封件完全失效', verified: true },
        ],
        validation: { passed: true, iterations: 1, latency: '1.8s' },
      },
    },
    '切削液泵停转的维修方案': {
      keywords: ['切削液泵','停转','维修','方案'],
      intent: { type: '故障排查型', color: 'purple', confidence: 90 },
      modules: ['case','doc'],
      answer: {
        cause: '切削液泵停转通常由电机烧毁、接触器故障或管路堵塞引起。案例库匹配到 1 条高相似度记录。',
        causeSources: [{ tag: '案例库', type: 'case' }, { tag: '手册 P142', type: 'doc' }],
        steps: [
          { text: '检查泵电机绝缘电阻，确认是否烧毁（正常值 >0.5MΩ）', src: '手册 P142', type: 'doc' },
          { text: '检查接触器吸合是否正常，测量三相电压是否平衡', src: 'SOP P10', type: 'doc' },
          { text: '更换泵体（备件号 PUMP-CL-07），恢复后试运行确认流量恢复 3.0 L/min 以上', src: '案例方案', type: 'case' },
        ],
        data: [],
        cases: [
          { id: '2026-0810', sim: 96, desc: 'CNC-07 切削液泵停转，电机烧毁，更换泵体后恢复', verified: true },
        ],
        validation: { passed: true, iterations: 1, latency: '2.1s' },
      },
    },
    'CNC-07 主轴温度高且有报警，帮我分析原因和处理方案': {
      keywords: ['CNC-07','主轴','温度高','报警','分析','原因','处理方案'],
      intent: { type: '故障排查型', color: 'purple', confidence: 95 },
      modules: ['doc','iot','case'],
      answer: {
        cause: 'CNC-07 主轴温度 72°C 接近报警阈值 80°C，同时主轴振动 RMS 4.8mm/s 已超报警阈值。IoT 数据显示温度与振动同步上升，判断为切削液冷却不足导致主轴温升+过载联动报警。',
        causeSources: [{ tag: 'IoT-SCADA', type: 'iot' }, { tag: '手册 P142', type: 'doc' }],
        steps: [
          { text: '检查切削液流量，IoT 读数 2.1 L/min（标准 3.0+ L/min），确认流量不足', src: 'IoT-流量', type: 'iot' },
          { text: '检查切削液滤芯是否堵塞，必要时更换（备件号 FL-07-Standard）', src: '手册 P142', type: 'doc' },
          { text: '参考案例 2026-0712：CNC-03 同类报警，滤芯堵塞导致冷却不足', src: '案例库', type: 'case' },
        ],
        data: [
          { text: '主轴温度 24h 趋势：54°C → 72°C，升温速率 0.75°C/h', src: 'IoT-趋势', type: 'iot' },
          { text: '切削液流量 24h 趋势：3.2 → 2.1 L/min，下降 34%', src: 'IoT-流量', type: 'iot' },
        ],
        cases: [
          { id: '2026-0712', sim: 91, desc: 'CNC-03 同型号设备同类报警，滤芯堵塞导致冷却不足', verified: true },
        ],
        validation: { passed: true, iterations: 2, latency: '3.8s' },
      },
    },
    'A产线昨天停机2小时，什么原因？怎么避免再发生？': {
      keywords: ['A产线','停机','2小时','原因','避免'],
      intent: { type: '异常分析型', color: 'purple', confidence: 94 },
      modules: ['db','iot','case','doc'],
      answer: {
        cause: 'A 产线昨日 14:20-16:20 停机 2 小时。MES 记录显示：CNC-07 主轴过载报警触发安全停机，原因为切削液滤芯堵塞导致主轴冷却不足。',
        causeSources: [{ tag: 'MES-工单', type: 'db' }, { tag: 'IoT-趋势', type: 'iot' }],
        steps: [
          { text: '更换切削液滤芯（已更换，备件 FL-07-Standard）', src: 'MES-工单', type: 'db' },
          { text: '将切削液滤芯更换周期从 30 天缩短至 21 天', src: '预防建议', type: 'doc' },
          { text: '在 IoT 系统设置切削液流量低位预警（<2.5 L/min），提前预警', src: 'IoT-告警', type: 'iot' },
        ],
        data: [
          { text: '停机期间 IoT 记录：主轴温度 78°C、振动 5.2mm/s、流量 1.8 L/min', src: 'IoT-历史', type: 'iot' },
          { text: 'MES 工单 WO-0818-02：已修复，验证通过', src: 'MES-工单', type: 'db' },
        ],
        cases: [
          { id: '2026-0712', sim: 89, desc: 'CNC-03 同型号同类故障，滤芯堵塞导致停机', verified: true },
        ],
        validation: { passed: true, iterations: 2, latency: '4.5s' },
      },
    },
    'STAMP-01 离合器压力下降，参考历史案例给出维修建议': {
      keywords: ['STAMP-01','离合器','压力下降','历史案例','维修建议'],
      intent: { type: '故障排查型', color: 'purple', confidence: 93 },
      modules: ['iot','case','doc'],
      answer: {
        cause: 'STAMP-01 离合器液压压力从 8.2MPa 降至 7.1MPa，降幅 13.4%。IoT 趋势分析结合历史案例，判断为密封件老化导致内泄。',
        causeSources: [{ tag: 'IoT-趋势', type: 'iot' }, { tag: '案例库', type: 'case' }],
        steps: [
          { text: 'IoT 实时压力 7.1 MPa，趋势 -0.037 MPa/天，预计 18-25 天后降至报警阈值', src: 'IoT-趋势', type: 'iot' },
          { text: '参考案例 2026-0418：STAMP-01 同设备，密封件老化，预防性更换后避免停机', src: '案例库', type: 'case' },
          { text: '建议 15 天内安排预防性更换密封件（备件号 CL-03-SEAL，库存 3 件）', src: '手册 P89', type: 'doc' },
        ],
        data: [],
        cases: [
          { id: '2026-0418', sim: 95, desc: 'STAMP-01 离合器压力下降，密封件老化，预防性更换', verified: true },
          { id: '2025-1203', sim: 80, desc: 'STAMP-02 离合器故障停机，密封件完全失效', verified: true },
        ],
        validation: { passed: true, iterations: 1, latency: '3.2s' },
      },
    },
    '注塑机液压系统综合状态评估': {
      keywords: ['注塑机','液压','综合','状态','评估'],
      intent: { type: '预测维护型', color: 'green', confidence: 90 },
      modules: ['iot','db','case','doc'],
      answer: {
        cause: '注塑机（INJ-01）液压系统综合评估结果：整体状态良好（B+级），液压油温偏高，建议加强冷却。',
        causeSources: [{ tag: 'IoT-SCADA', type: 'iot' }, { tag: 'MES-工单', type: 'db' }],
        steps: [
          { text: '液压油温度 52°C（标准 <50°C），冷却器效率下降，建议清洗冷却器', src: 'IoT-温度', type: 'iot' },
          { text: '系统压力 14.2 MPa（正常），保压稳定性 ±0.3 MPa（合格）', src: 'IoT-压力', type: 'iot' },
          { text: '上次维修记录：2026-06-10 更换液压油滤芯，下次维护窗口：2026-09-10', src: 'MES-工单', type: 'db' },
        ],
        data: [
          { text: '综合状态评分：87/100（B+级），主要扣分项：液压油温度偏高', src: '评估模型', type: 'iot' },
          { text: '历史同类设备平均故障间隔：42 天，当前已运行 38 天', src: '案例统计', type: 'case' },
        ],
        cases: [],
        validation: { passed: true, iterations: 1, latency: '3.5s' },
      },
    },
    '你好': {
      keywords: ['你好','hello','hi','嗨'],
      intent: { type: '非诊断意图', color: 'slate', confidence: 99 },
      modules: [],
      answer: {
        cause: '您好！我是智诊 RAG 故障诊断助手。请描述您遇到的设备故障问题，例如：\n• CNC-07 报警代码 SP9050 怎么处理？\n• 今天A产线良率掉了5%，查原因\n• 3号冲压机下个月会不会出问题？',
        causeSources: [],
        steps: [],
        data: [],
        cases: [],
        validation: { passed: true, iterations: 0, latency: '0.2s' },
      },
    },
    '今天天气怎么样？': {
      keywords: ['天气','下雨','温度多少','weather'],
      intent: { type: '超范围', color: 'slate', confidence: 98 },
      modules: [],
      answer: {
        cause: '抱歉，我是设备故障诊断助手，无法回答天气相关的问题。请提出与设备故障、产线异常或维护相关的问题，例如：\n• CNC-07 报警了怎么办？\n• 上个月哪些设备故障率最高？',
        causeSources: [],
        steps: [],
        data: [],
        cases: [],
        validation: { passed: true, iterations: 0, latency: '0.3s' },
      },
    },
    '帮我查CNC-07的...': {
      keywords: ['帮我查','...','。。。','查CNC-07的'],
      intent: { type: '意图不完整', color: 'slate', confidence: 95 },
      modules: [],
      answer: {
        cause: '您的问题似乎还不完整，请补充具体要查询的内容。例如：\n• 帮我查CNC-07的维修记录\n• 帮我查CNC-07的主轴温度趋势\n• 帮我查CNC-07的报警代码含义',
        causeSources: [],
        steps: [],
        data: [],
        cases: [],
        validation: { passed: true, iterations: 0, latency: '0.2s' },
      },
    },
    '设备故障': {
      keywords: ['设备故障','设备坏了','故障'],
      intent: { type: '意图模糊', color: 'slate', confidence: 92 },
      modules: [],
      answer: {
        cause: '您的问题比较模糊，请补充以下信息以便精准诊断：\n• 设备编号（如 CNC-07、STAMP-01）\n• 故障现象（如报警代码、停机、异响、温度异常等）\n\n示例：CNC-07 报警代码 SP9050 怎么处理？',
        causeSources: [],
        steps: [],
        data: [],
        cases: [],
        validation: { passed: true, iterations: 0, latency: '0.2s' },
      },
    },
    'CNC-99 报警了怎么办？': {
      keywords: ['CNC-99','报警了','怎么办'],
      intent: { type: '故障排查型', color: 'purple', confidence: 85 },
      modules: ['doc','case'],
      answer: {
        cause: '未找到设备编号 CNC-99 的相关记录。文档库和案例库中均无该设备的数据，请确认设备编号是否正确，或联系系统管理员添加该设备资料。',
        causeSources: [{ tag: '文档库', type: 'doc' }, { tag: '案例库', type: 'case' }],
        steps: [
          { text: '请核对设备铭牌编号，确认是否为 CNC-07/CNC-05/CNC-12 等已知设备', src: '系统提示', type: 'doc' },
          { text: '如为新设备，请联系管理员导入设备手册和维修记录', src: '系统提示', type: 'doc' },
        ],
        data: [],
        cases: [],
        validation: { passed: false, iterations: 1, latency: '1.5s' },
      },
    },
    'CNC-07 报警代码 SP9050 怎么处理？急！': {
      keywords: ['SP9050','急','报警代码','CNC-07','处理','急！'],
      intent: { type: '故障排查型', color: 'purple', confidence: 96 },
      modules: ['doc','case'],
      answer: {
        cause: '【紧急处理】CNC-07 主轴伺服驱动器过载报警（SP9050），主轴振动 4.8mm/s 超阈值，请按以下步骤快速处理：',
        causeSources: [{ tag: 'IoT-SCADA', type: 'iot' }, { tag: '手册 P142', type: 'doc' }],
        steps: [
          { text: '立即安全停机，确认主轴完全停止', src: 'SOP P8', type: 'doc' },
          { text: '检查切削液滤芯，若堵塞则更换（备件 FL-07-Standard，库存 0 件需紧急领用）', src: '手册 P142', type: 'doc' },
          { text: '检查主轴驱动器散热风扇运转状态', src: '手册 P143', type: 'doc' },
          { text: '恢复后空载试运行，确认振动 <2.0mm/s 再投入生产', src: 'SOP P8', type: 'doc' },
        ],
        data: [],
        cases: [
          { id: '2026-0712', sim: 94, desc: 'CNC-03 同型号同类报警，滤芯堵塞，更换后恢复', verified: true },
        ],
        validation: { passed: true, iterations: 1, latency: '1.8s' },
      },
    },
    '今天A产线良率掉了5%，哪些设备有异常？': {
      keywords: ['良率','5%','A产线','哪些设备','异常'],
      intent: { type: '异常分析型', color: 'purple', confidence: 93 },
      modules: ['db','iot'],
      answer: {
        cause: 'A 产线今日良率 91.2%（昨日 96.1%）。MES + IoT 数据交叉分析，异常设备清单如下：',
        causeSources: [{ tag: 'MES-产量', type: 'db' }, { tag: 'IoT-SCADA', type: 'iot' }],
        steps: [
          { text: 'CNC-07：加工 48h 未换刀（超周期），IoT 振动 3.8mm/s 偏高，不良品 18/23 集中于此', src: 'MES+IoT', type: 'db' },
          { text: 'CNC-05：IoT 主轴温度 68°C 偏高（正常 <65°C），暂无不良品但需关注', src: 'IoT-温度', type: 'iot' },
        ],
        data: [
          { text: 'A 产线今日产量：1200 件，不良 105 件，良率 91.2%', src: 'MES-产量', type: 'db' },
          { text: 'CNC-07 IoT 异常时段：14:00-15:30 振动持续 >3.5mm/s', src: 'IoT-异常', type: 'iot' },
        ],
        cases: [],
        validation: { passed: true, iterations: 1, latency: '2.8s' },
      },
    },
    '下个月哪些设备需要预防性维护？': {
      keywords: ['下个月','预防性','维护','哪些设备','需要'],
      intent: { type: '预测维护型', color: 'green', confidence: 92 },
      modules: ['iot','db','case'],
      answer: {
        cause: '基于 IoT 趋势分析 + MES 维修周期 + 案例库统计，下个月需预防性维护的设备清单（按优先级排序）：',
        causeSources: [{ tag: 'IoT-趋势', type: 'iot' }, { tag: 'MES-工单', type: 'db' }],
        steps: [
          { text: 'STAMP-01：离合器密封件预计 18-25 天后降至报警阈值，优先级高，建议第 2 周更换', src: 'IoT+案例', type: 'iot' },
          { text: 'CNC-07：切削液系统近 30 天报警 2 次，建议第 1 周更换滤芯+检查冷却', src: 'MES-工单', type: 'db' },
          { text: 'INJ-01：液压油温偏高，冷却器需清洗，建议第 3 周执行', src: 'IoT-温度', type: 'iot' },
        ],
        data: [
          { text: 'STAMP-01 RUL 预测：剩余 18-25 天，风险等级：中高', src: 'RUL模型', type: 'iot' },
          { text: 'CNC-07 上次维护：08-15，建议间隔 21 天', src: 'MES-工单', type: 'db' },
        ],
        cases: [
          { id: '2026-0418', sim: 88, desc: 'STAMP-01 离合器密封件预防性更换，避免停机', verified: true },
        ],
        validation: { passed: true, iterations: 1, latency: '3.5s' },
      },
    },
    '上个月设备故障导致的停机时间统计': {
      keywords: ['上个月','停机时间','统计','设备故障'],
      intent: { type: '统计查询型', color: 'blue', confidence: 95 },
      modules: ['db'],
      answer: {
        cause: '上个月（7月）设备故障导致停机时间统计如下（来源：MES 工单系统，可导出 Excel）：',
        causeSources: [{ tag: 'MES-工单', type: 'db' }],
        steps: [
          { text: 'CNC-07：4 次故障，累计停机 12.5h，主因：主轴过载+切削液系统', src: 'MES-工单', type: 'db' },
          { text: 'STAMP-01：3 次故障，累计停机 8.0h，主因：离合器液压系统', src: 'MES-工单', type: 'db' },
          { text: 'CNC-05：2 次故障，累计停机 6.0h，主因：伺服驱动器过热', src: 'MES-工单', type: 'db' },
          { text: 'ASSY-01：1 次故障，累计停机 2.5h，主因：传送带卡顿', src: 'MES-工单', type: 'db' },
        ],
        data: [
          { text: '7 月总停机时间：29.0h，同比 6 月（35.0h）下降 17.1%', src: 'MES-统计', type: 'db' },
          { text: '按产线分组：A 产线 18.5h（63.8%）、B 产线 10.5h（36.2%）', src: 'MES-统计', type: 'db' },
        ],
        cases: [],
        validation: { passed: true, iterations: 1, latency: '2.5s' },
      },
    },
  },

  documents: [
    { id: 'D001', title: 'CNC-07 维修手册 V3.2', type: '手册/规程', pages: 286, updatedAt: '2026-07-15', status: 'indexed', chunks: 342 },
    { id: 'D002', title: 'SOP-CNC-报警处理流程', type: 'SOP', pages: 24, updatedAt: '2026-06-20', status: 'indexed', chunks: 38 },
    { id: 'D003', title: 'BOM-CNC-07 备件清单', type: '手册/规程', pages: 12, updatedAt: '2026-08-01', status: 'indexed', chunks: 15 },
    { id: 'D004', title: '冲压机维护手册 V2.1', type: '手册/规程', pages: 198, updatedAt: '2026-05-10', status: 'indexed', chunks: 234 },
    { id: 'D005', title: 'SOP-刀具更换标准流程', type: 'SOP', pages: 18, updatedAt: '2026-06-28', status: 'indexed', chunks: 22 },
    { id: 'D006', title: '装配线作业指导书-A线', type: 'SOP', pages: 45, updatedAt: '2026-07-30', status: 'indexed', chunks: 56 },
    { id: 'D007', title: 'CNC-12 电气原理图手册', type: '手册/规程', pages: 156, updatedAt: '2026-04-15', status: 'pending', chunks: 0 },
    { id: 'D008', title: '设备点检标准-SOP合集', type: 'SOP', pages: 68, updatedAt: '2026-08-10', status: 'indexed', chunks: 82 },
  ],

  cases: [
    { id: '2026-0712', equipment: 'CNC-03', faultDesc: '主轴伺服过载报警 SP9050', solution: '切削液滤芯堵塞导致主轴冷却不足，更换滤芯后恢复', similarity: 94, verified: true, date: '2026-07-12', duration: '1.5h' },
    { id: '2026-0589', equipment: 'CNC-07', faultDesc: '主轴过载', solution: '加工参数设置不当导致主轴持续超载，调整进给速度', similarity: 87, verified: true, date: '2026-05-20', duration: '2.0h' },
    { id: '2026-0623', equipment: 'ASSY-01', faultDesc: 'A产线良率下降5%', solution: 'CNC-07 刀具磨损导致尺寸超差，更换刀具后恢复', similarity: 88, verified: true, date: '2026-06-23', duration: '3.0h' },
    { id: '2026-0418', equipment: 'STAMP-01', faultDesc: '离合器液压压力下降', solution: '密封件老化导致，预防性更换后避免停机', similarity: 85, verified: true, date: '2026-04-18', duration: '2.5h' },
    { id: '2025-1203', equipment: 'STAMP-02', faultDesc: '离合器故障停机', solution: '密封件完全失效导致，紧急更换，停机8小时', similarity: 78, verified: true, date: '2025-12-03', duration: '8.0h' },
    { id: '2026-0341', equipment: 'CNC-05', faultDesc: '伺服驱动器报警', solution: '驱动器散热风扇损坏导致过热，更换风扇组件', similarity: 72, verified: false, date: '2026-03-15', duration: '4.0h' },
    { id: '2026-0810', equipment: 'CNC-07', faultDesc: '切削液泵停转', solution: '切削液泵电机烧毁，更换泵体', similarity: 65, verified: true, date: '2026-08-10', duration: '3.5h' },
    { id: '2026-0728', equipment: 'CNC-07', faultDesc: 'Z轴伺服报警', solution: 'Z轴伺服器参数异常，重新标定后恢复', similarity: 58, verified: true, date: '2026-07-28', duration: '2.5h' },
  ],

  modules: [
    { id: 'router', name: 'Router 意图分类器', type: 'core', enabled: true, accuracy: 96.2, health: 'healthy', desc: '分析 Query 类型，选择模块组合' },
    { id: 'doc', name: '文档检索模块', type: 'retrieval', enabled: true, accuracy: 91.5, health: 'healthy', desc: 'BM25 + 语义双路检索，场景标签过滤', sourceCount: 8, chunkCount: 789 },
    { id: 'db', name: '数据库查询模块', type: 'retrieval', enabled: true, accuracy: 87.3, health: 'healthy', desc: 'Text-to-SQL，ERP/MES/QMS 数据源', sourceCount: 3, chunkCount: 0 },
    { id: 'iot', name: 'IoT 时序模块', type: 'retrieval', enabled: true, accuracy: 90.8, health: 'degraded', desc: '异常检测 + 趋势分析 + 阈值对比', sourceCount: 6, chunkCount: 0 },
    { id: 'case', name: '案例匹配模块', type: 'retrieval', enabled: true, accuracy: 83.6, health: 'healthy', desc: '语义匹配相似案例，提取已验证方案', sourceCount: 1, chunkCount: 248 },
    { id: 'fusion', name: '融合生成模块', type: 'generation', enabled: true, accuracy: 88.1, health: 'healthy', desc: '多源融合 + 约束生成 + Agent 迭代校验', sourceCount: 0, chunkCount: 0 },
  ],

  dataSources: [
    { id: 'ds1', name: '设备手册库', type: '文档', status: 'connected', lastSync: '2026-08-19 02:00', count: 8 },
    { id: 'ds2', name: 'ERP 系统', type: '数据库', status: 'connected', lastSync: '实时', count: 0 },
    { id: 'ds3', name: 'MES 系统', type: '数据库', status: 'connected', lastSync: '实时', count: 0 },
    { id: 'ds4', name: 'QMS 系统', type: '数据库', status: 'connected', lastSync: '实时', count: 0 },
    { id: 'ds5', name: 'SCADA-IoT', type: '时序', status: 'degraded', lastSync: '2026-08-19 16:20', count: 6 },
    { id: 'ds6', name: '维修工单系统', type: '案例', status: 'connected', lastSync: '2026-08-19 02:00', count: 248 },
  ],

  metrics: {
    intentAccuracy: { value: 96.2, target: 95, trend: 'up' },
    docRetrieval: { value: 91.5, target: 90, trend: 'up' },
    nl2sql: { value: 87.3, target: 85, trend: 'stable' },
    iotF1: { value: 90.8, target: 90, trend: 'up' },
    caseMatch: { value: 83.6, target: 80, trend: 'up' },
    e2e: { value: 88.1, target: 88, trend: 'up' },
  },

  usageStats: {
    todayQueries: 47,
    todayResolved: 39,
    avgLatency: '4.2s',
    satisfaction: 89,
    weeklyTrend: [32, 38, 41, 35, 47, 52, 47],
  },

  iotSensors: [
    { name: '主轴振动 RMS', value: 4.8, unit: 'mm/s', threshold: 4.0, status: 'danger' },
    { name: '主轴温度', value: 62, unit: '°C', threshold: 80, status: 'normal' },
    { name: '主轴电流', value: 38, unit: 'A', threshold: 35, status: 'danger' },
    { name: '切削液流量', value: 2.1, unit: 'L/min', threshold: 3.0, status: 'warning' },
  ],
};

// users data
const USERS = [
  { id: 1, username: 'admin', password: 'admin123', name: '张管理', role: 'admin', dept: 'IT部门', phone: '13800001000', email: 'admin@factory.com', status: 'active', lastLogin: '2026-08-19 09:15', createdAt: '2025-06-01' },
  { id: 2, username: 'ligong', password: '123456', name: '李工', role: 'engineer', dept: '维修部', phone: '13800002001', email: 'ligong@factory.com', status: 'active', lastLogin: '2026-08-19 14:22', createdAt: '2025-08-15' },
  { id: 3, username: 'wangbz', password: '123456', name: '王班长', role: 'leader', dept: '生产一部', phone: '13800002002', email: 'wangbz@factory.com', status: 'active', lastLogin: '2026-08-19 08:30', createdAt: '2025-09-10' },
  { id: 4, username: 'chenjh', password: '123456', name: '陈计划', role: 'planner', dept: '计划部', phone: '13800002003', email: 'chenjh@factory.com', status: 'active', lastLogin: '2026-08-18 16:45', createdAt: '2025-10-20' },
  { id: 5, username: 'liuzl', password: '123456', name: '刘质量', role: 'quality', dept: '质量部', phone: '13800002004', email: 'liuzl@factory.com', status: 'active', lastLogin: '2026-08-19 10:05', createdAt: '2025-11-05' },
  { id: 6, username: 'zhaoqj', password: '123456', name: '赵强', role: 'engineer', dept: '维修部', phone: '13800002005', email: 'zhaoqj@factory.com', status: 'active', lastLogin: '2026-08-19 11:20', createdAt: '2026-01-12' },
  { id: 7, username: 'sunwk', password: '123456', name: '孙伟', role: 'engineer', dept: '维修部', phone: '13800002006', email: 'sunwk@factory.com', status: 'inactive', lastLogin: '2026-07-20 14:30', createdAt: '2026-02-28' },
  { id: 8, username: 'zhoucx', password: '123456', name: '周创新', role: 'leader', dept: '生产二部', phone: '13800002007', email: 'zhoucx@factory.com', status: 'active', lastLogin: '2026-08-19 07:50', createdAt: '2026-03-15' },
];

function getUsers() { return USERS; }

const ROLE_MAP = {
  admin: { label: '系统管理员', color: 'purple' },
  engineer: { label: '维修工程师', color: 'blue' },
  leader: { label: '班组长', color: 'green' },
  planner: { label: '计划员', color: 'orange' },
  quality: { label: '质量工程师', color: 'doc' },
};

// nav items (frozen — all pages reference this)
const NAV_ITEMS = [
  { key: 'diagnose', label: '故障诊断', href: 'index.html', icon: 'message-square' },
  { key: 'aftersales', label: '售后诊断', href: 'aftersales.html', icon: 'wrench' },
  { key: 'records', label: '诊断记录', href: 'records.html', icon: 'history' },
  { key: 'feedback', label: '质量反哺', href: 'feedback.html', icon: 'trending-up' },
  { key: 'knowledge', label: '知识库', href: 'knowledge.html', icon: 'database' },
  { key: 'modules', label: '模块管理', href: 'modules.html', icon: 'layout-grid' },
  { key: 'test', label: '验证问题集', href: 'test-cases.html', icon: 'check-square' },
  { key: 'users', label: '用户管理', href: 'users.html', icon: 'users' },
];

// Lucide inline SVGs
const ICONS = {
  'message-square': '<svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>',
  'database': '<svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><ellipse cx="12" cy="5" rx="9" ry="3"/><path d="M3 5v14a9 3 0 0 0 18 0V5"/><path d="M3 12a9 3 0 0 0 18 0"/></svg>',
  'layout-grid': '<svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect width="7" height="7" x="3" y="3" rx="1"/><rect width="7" height="7" x="14" y="3" rx="1"/><rect width="7" height="7" x="14" y="14" rx="1"/><rect width="7" height="7" x="3" y="14" rx="1"/></svg>',
  'send': '<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m22 2-7 20-4-9-9-4Z"/><path d="M22 2 11 13"/></svg>',
  'search': '<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/></svg>',
  'activity': '<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M22 12h-4l-3 9L9 3l-3 9H2"/></svg>',
  'check-circle': '<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><path d="m9 11 3 3L22 4"/></svg>',
  'check-square': '<svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><polyline points="9 11 12 14 22 4"/><path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11"/></svg>',
  'history': '<svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/><path d="M3 3v5h5"/><path d="M12 7v5l4 2"/></svg>',
  'user': '<svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>',
  'lock': '<svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect width="18" height="11" x="3" y="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>',
  'log-in': '<svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M15 3h4a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-4"/><polyline points="10 17 15 12 10 7"/><line x1="15" x2="3" y1="12" y2="12"/></svg>',
  'log-out': '<svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" x2="9" y1="12" y2="12"/></svg>',
  'plus': '<svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14"/><path d="M12 5v14"/></svg>',
  'edit': '<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M17 3a2.85 2.83 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5Z"/><path d="m15 5 4 4"/></svg>',
  'trash': '<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 6h18"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6"/><path d="M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/></svg>',
  'users': '<svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>',
  'shield': '<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z"/></svg>',
  'building': '<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect width="16" height="20" x="4" y="2" rx="2" ry="2"/><path d="M9 22v-4h6v4"/><path d="M8 6h.01"/><path d="M16 6h.01"/><path d="M12 6h.01"/><path d="M12 10h.01"/><path d="M12 14h.01"/><path d="M16 10h.01"/><path d="M16 14h.01"/><path d="M8 10h.01"/><path d="M8 14h.01"/></svg>',
  'x': '<svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M18 6 6 18"/><path d="m6 6 12 12"/></svg>',
  'alert-triangle': '<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z"/><path d="M12 9v4"/><path d="M12 17h.01"/></svg>',
  'file-text': '<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14.5 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7.5L14.5 2z"/><polyline points="14 2 14 8 20 8"/><line x1="16" x2="8" y1="13" y2="13"/><line x1="16" x2="8" y1="17" y2="17"/><line x1="10" x2="8" y1="9" y2="9"/></svg>',
  'wrench': '<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z"/></svg>',
  'cpu': '<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect width="16" height="16" x="4" y="4" rx="2"/><rect width="6" height="6" x="9" y="9" rx="1"/><path d="M15 2v2"/><path d="M15 20v2"/><path d="M2 15h2"/><path d="M2 9h2"/><path d="M20 15h2"/><path d="M20 9h2"/><path d="M9 2v2"/><path d="M9 20v2"/></svg>',
  'git-branch': '<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="6" x2="6" y1="3" y2="15"/><circle cx="18" cy="6" r="3"/><circle cx="6" cy="18" r="3"/><path d="M18 9a9 9 0 0 1-9 9"/></svg>',
  'zap': '<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 14a1 1 0 0 1-.78-1.63l9.9-10.2a.5.5 0 0 1 .86.46l-1.92 6.02A1 1 0 0 0 13 10h7a1 1 0 0 1 .78 1.63l-9.9 10.2a.5.5 0 0 1-.86-.46l1.92-6.02A1 1 0 0 0 11 14z"/></svg>',
  'settings': '<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12.22 2h-.44a2 2 0 0 0-2 2v.18a2 2 0 0 1-1 1.73l-.43.25a2 2 0 0 1-2 0l-.15-.08a2 2 0 0 0-2.73.73l-.22.38a2 2 0 0 0 .73 2.73l.15.1a2 2 0 0 1 1 1.72v.51a2 2 0 0 1-1 1.74l-.15.09a2 2 0 0 0-.73 2.73l.22.38a2 2 0 0 0 2.73.73l.15-.08a2 2 0 0 1 2 0l.43.25a2 2 0 0 1 1 1.73V20a2 2 0 0 0 2 2h.44a2 2 0 0 0 2-2v-.18a2 2 0 0 1 1-1.73l.43-.25a2 2 0 0 1 2 0l.15.08a2 2 0 0 0 2.73-.73l.22-.39a2 2 0 0 0-.73-2.73l-.15-.08a2 2 0 0 1-1-1.74v-.5a2 2 0 0 1 1-1.74l.15-.09a2 2 0 0 0 .73-2.73l-.22-.38a2 2 0 0 0-2.73-.73l-.15.08a2 2 0 0 1-2 0l-.43-.25a2 2 0 0 1-1-1.73V4a2 2 0 0 0-2-2z"/><circle cx="12" cy="12" r="3"/></svg>',
  'refresh-cw': '<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M8 3a5 5 0 0 0-5 5v0a5 5 0 0 0 5 5h8a5 5 0 0 0 5-5v0a5 5 0 0 0-5-5"/><path d="M16 21a5 5 0 0 0 5-5v0a5 5 0 0 0-5-5H8a5 5 0 0 0-5 5v0a5 5 0 0 0 5 5"/></svg>',
  'plus': '<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14"/><path d="M12 5v14"/></svg>',
  'chevron-right': '<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m9 18 6-6-6-6"/></svg>',
  'chevron-down': '<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m6 9 6 6 6-6"/></svg>',
  'settings': '<svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12.22 2h-.44a2 2 0 0 0-2 2v.18a2 2 0 0 1-1 1.73l-.43.25a2 2 0 0 1-2 0l-.15-.08a2 2 0 0 0-2.73.73l-.22.38a2 2 0 0 0 .73 2.73l.15.1a2 2 0 0 1 1 1.72v.51a2 2 0 0 1-1 1.74l-.15.09a2 2 0 0 0-.73 2.73l.22.38a2 2 0 0 0 2.73.73l.15-.08a2 2 0 0 1 2 0l.43.25a2 2 0 0 1 1 1.73V20a2 2 0 0 0 2 2h.44a2 2 0 0 0 2-2v-.18a2 2 0 0 1 1-1.73l.43-.25a2 2 0 0 1 2 0l.15.08a2 2 0 0 0 2.73-.73l.22-.39a2 2 0 0 0-.73-2.73l-.15-.08a2 2 0 0 1-1-1.74v-.5a2 2 0 0 1 1-1.74l.15-.09a2 2 0 0 0 .73-2.73l-.22-.38a2 2 0 0 0-2.73-.73l-.15.08a2 2 0 0 1-2 0l-.43-.25a2 2 0 0 1-1-1.73V4a2 2 0 0 0-2-2z"/><circle cx="12" cy="12" r="3"/></svg>',
  'loader': '<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="12" x2="12" y1="2" y2="6"/><line x1="12" x2="12" y1="18" y2="22"/><line x1="4.93" x2="7.76" y1="4.93" y2="7.76"/><line x1="16.24" x2="19.07" y1="16.24" y2="19.07"/><line x1="2" x2="6" y1="12" y2="12"/><line x1="18" x2="22" y1="12" y2="12"/><line x1="4.93" x2="7.76" y1="19.07" y2="16.24"/><line x1="16.24" x2="19.07" y1="7.76" y2="4.93"/></svg>',
  'trending-up': '<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="22 7 13.5 15.5 8.5 10.5 2 17"/><polyline points="16 7 22 7 22 13"/></svg>',
  'filter': '<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="22 3 2 3 10 12.46 10 19 14 21 14 12.46 22 3"/></svg>',
  'clock': '<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>',
  'alert-circle': '<svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><line x1="12" x2="12" y1="8" y2="12"/><line x1="12" x2="12.01" y1="16" y2="16"/></svg>',
  'list-ordered': '<svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><line x1="10" x2="21" y1="6" y2="6"/><line x1="10" x2="21" y1="12" y2="12"/><line x1="10" x2="21" y1="18" y2="18"/><path d="M4 6h1v4"/><path d="M4 10h2"/><path d="M6 18H4c0-1 2-2 2-3s-1-1.5-2-1"/></svg>',
  'info': '<svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><path d="M12 16v-4"/><path d="M12 8h.01"/></svg>',
  'package': '<svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="m7.5 4.27 9 5.15"/><path d="M21 8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16Z"/><path d="m3.3 7 8.7 5 8.7-5"/><path d="M12 22V12"/></svg>',
  'link': '<svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"/><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"/></svg>',
  'file-text': '<svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z"/><path d="M14 2v4a2 2 0 0 0 2 2h4"/><path d="M10 9H8"/><path d="M16 13H8"/><path d="M16 17H8"/></svg>',
  'git-compare': '<svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="18" cy="18" r="3"/><circle cx="6" cy="6" r="3"/><path d="M13 6h3a2 2 0 0 1 2 2v7"/><path d="M11 18H8a2 2 0 0 1-2-2V9"/></svg>',
  'scissors': '<svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="6" cy="6" r="3"/><path d="M8.12 8.12 12 12"/><path d="M20 4 8.12 15.88"/><circle cx="6" cy="18" r="3"/><path d="M14.8 14.8 20 20"/></svg>',
  'repeat': '<svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="m17 2 4 4-4 4"/><path d="M3 11v-1a4 4 0 0 1 4-4h14"/><path d="m7 22-4-4 4-4"/><path d="M21 13v1a4 4 0 0 1-4 4H3"/></svg>',
  'check': '<svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg>',
  'git-merge': '<svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="18" cy="18" r="3"/><circle cx="6" cy="6" r="3"/><path d="M6 21V9a9 9 0 0 0 9 9"/></svg>',
  'x-circle': '<svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><path d="m15 9-6 6"/><path d="m9 9 6 6"/></svg>',
  'inbox': '<svg xmlns="http://www.w3.org/2000/svg" width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><polyline points="22 12 16 12 14 15 10 15 8 12 2 12"/><path d="M5.45 5.11 2 12v6a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-6l-3.45-6.89A2 2 0 0 0 16.76 4H7.24a2 2 0 0 0-1.79 1.11z"/></svg>',
};

// build nav HTML — injected on every page
function renderNav(activeKey) {
  var user = getCurrentUser();
  var userRole = user.role || 'engineer';
  var userName = user.name || '李工';
  var roleLabel = ROLE_MAP[userRole] ? ROLE_MAP[userRole].label : '维修工程师';
  var avatarChar = userName.charAt(0);
  var navHTML = '<div class="nav-logo">' +
    '<div class="logo-icon">' + ICONS['cpu'] + '</div>' +
    '<div><div class="logo-text">智诊 RAG</div><div class="logo-sub">故障诊断系统</div></div>' +
  '</div>' +
  '<nav class="nav-items">' +
    '<div class="nav-section-label">工作台</div>';
  NAV_ITEMS.forEach(function(item) {
    if (item.key === 'users' && userRole !== 'admin') return;
    navHTML += '<a class="nav-item' + (item.key === activeKey ? ' active' : '') + '" href="' + item.href + '" data-nav="' + item.key + '">' +
      ICONS[item.icon] + '<span>' + item.label + '</span></a>';
  });
  navHTML += '</nav>' +
  '<div class="nav-footer">' +
    '<div class="nav-user" id="navUser" onclick="toggleUserPopover(event)">' +
      '<div class="avatar">' + avatarChar + '</div>' +
      '<div class="user-info"><div class="user-name">' + userName + '</div><div class="user-role">' + roleLabel + '</div></div>' +
      '<span class="chevron">' + ICONS['chevron-down'] + '</span>' +
    '</div>' +
    '<div class="user-popover" id="userPopover">' +
      '<div class="popover-header">' +
        '<div class="avatar">' + avatarChar + '</div>' +
        '<div><div class="ph-name">' + userName + '</div><div class="ph-role">' + roleLabel + ' · ' + (user.dept || '维修部') + '</div></div>' +
      '</div>' +
      '<div class="popover-menu">' +
        '<div class="popover-item" onclick="window.location.href=\'users.html\'">' + ICONS['user'] + '<span>个人中心</span></div>' +
        '<div class="popover-item" onclick="window.location.href=\'modules.html\'">' + ICONS['settings'] + '<span>偏好设置</span></div>' +
        '<div class="popover-item danger" onclick="handleLogout(event)">' + ICONS['log-out'] + '<span>退出登录</span></div>' +
      '</div>' +
    '</div>' +
  '</div>';
  return navHTML;
}

function toggleUserPopover(e) {
  if (e) e.stopPropagation();
  var el = document.getElementById('navUser');
  var pop = document.getElementById('userPopover');
  if (!el || !pop) return;
  var isOpen = pop.classList.contains('show');
  pop.classList.toggle('show');
  el.classList.toggle('open');
  if (!isOpen) {
    setTimeout(function() {
      document.addEventListener('click', closeUserPopover);
    }, 0);
  }
}

function closeUserPopover() {
  var pop = document.getElementById('userPopover');
  var el = document.getElementById('navUser');
  if (pop) pop.classList.remove('show');
  if (el) el.classList.remove('open');
  document.removeEventListener('click', closeUserPopover);
}

function renderShell(activeKey, breadcrumbText) {
  return '<div class="app-shell">' +
    '<aside class="app-nav" id="appNav">' + renderNav(activeKey) + '</aside>' +
    '<div class="app-content">' +
      '<header class="app-topbar">' +
        '<div class="breadcrumb">' + ICONS['chevron-right'] + '<span>' + breadcrumbText + '</span></div>' +
        '<div class="topbar-actions">' +
          '<span class="status-dot"></span><span class="status-text">系统运行中</span>' +
        '</div>' +
      '</header>' +
      '<div class="page-body">';
}

function getCurrentUser() {
  try {
    var u = localStorage.getItem('currentUser');
    return u ? JSON.parse(u) : { name: '李工', role: 'engineer', dept: '维修部' };
  } catch(e) {
    return { name: '李工', role: 'engineer', dept: '维修部' };
  }
}

function handleLogout(e) {
  if (e) e.preventDefault();
  try { localStorage.removeItem('currentUser'); } catch(e) {}
  window.location.href = 'login.html';
}
