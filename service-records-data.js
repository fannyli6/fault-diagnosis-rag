// 由 service-records-seed.json 自动生成（scripts/build-data.mjs），请勿手工修改
window.SERVICE_RECORDS_SEED = [
  {
    "workOrderNo": "WO-20261118-001",
    "workOrderType": "WO",
    "faultClass": "quality",
    "category": "VFD",
    "categoryLabel": "变频器",
    "phenomena": [
      "上电报 Err23",
      "电机抖动"
    ],
    "locatedPart": "编码器反馈回路",
    "confirmedRootCause": "编码器线缆端子松脱或屏蔽接地不良",
    "confirmMode": "kb",
    "confirmedRank": 1,
    "verifyEvidence": "断电紧固编码器插头端子并复核屏蔽单端接地，上电点动 Err23 消除；抽检同批次 20 台发现 2 台端子压接不到位",
    "verifyType": "power_on",
    "engineer": "李工",
    "createdAt": "2026-11-18 09:30",
    "feedback": {
      "status": "质量评审",
      "owner": "周工",
      "actionType": "批次排查",
      "note": "同日同批次线缆端子压接高度抽检 2/20 不合格，已隔离库存并通知供应商",
      "updatedAt": "2026-11-19 14:10"
    },
    "audit": {
      "recorded": true,
      "feedbackTag": "待回流案例库"
    },
    "serviceLogs": [
      {
        "logId": "L01",
        "date": "2026-11-18",
        "engineer": "李工",
        "stage": "首次到场排查",
        "content": "现场受理「上电报 Err23」，上电/目检初判指向「编码器反馈回路」，记录检测数据并拍照留档",
        "result": "待评审",
        "hours": 2
      }
    ]
  },
  {
    "workOrderNo": "R-20261120-002",
    "workOrderType": "R-",
    "faultClass": "quality",
    "category": "VFD",
    "categoryLabel": "变频器",
    "phenomena": [
      "上电无显示",
      "风扇不转"
    ],
    "locatedPart": "输入电源与开关电源回路",
    "confirmedRootCause": "输入侧熔断器熔断或整流桥开路",
    "confirmMode": "kb",
    "confirmedRank": 1,
    "verifyEvidence": "拆机量测输入熔断器不通、整流桥正反向压降正常；更换熔断器后上电显示恢复，老化 4 小时无异常",
    "verifyType": "disassemble",
    "engineer": "王工",
    "createdAt": "2026-11-20 10:15",
    "feedback": {
      "status": "验证关闭",
      "owner": "周工",
      "actionType": "验证闭环",
      "note": "更换同规格熔断器并复测 4 小时无异常，验证闭环",
      "updatedAt": "2026-11-24 16:40"
    },
    "audit": {
      "recorded": true,
      "feedbackTag": "待回流案例库"
    },
    "serviceLogs": [
      {
        "logId": "L01",
        "date": "2026-11-20",
        "engineer": "王工",
        "stage": "首次到场排查",
        "content": "到件后开箱检测，复现「上电无显示」，初判指向「输入电源与开关电源回路」，记录检测数据并拍照留档",
        "result": "待复测",
        "hours": 5.5
      },
      {
        "logId": "L02",
        "date": "2026-11-21",
        "engineer": "王工",
        "stage": "带件/备件更换",
        "content": "携备件到场，更换 / 紧固「输入电源与开关电源回路」相关部件并复核接线",
        "result": "待复测",
        "hours": 2.5
      },
      {
        "logId": "L03",
        "date": "2026-11-22",
        "engineer": "王工",
        "stage": "关闭确认",
        "content": "连续运行观察无复现，服务结果经客户确认，工单关闭",
        "result": "已闭环",
        "hours": 4
      }
    ]
  },
  {
    "workOrderNo": "WO-20261122-003",
    "workOrderType": "WO",
    "faultClass": "wear",
    "category": "ELV",
    "categoryLabel": "电梯控制柜",
    "phenomena": [
      "抱闸反馈开关异常",
      "平层后偶发溜车"
    ],
    "locatedPart": "抱闸机械制动与反馈回路",
    "confirmedRootCause": "抱闸间隙过大或制动瓦磨损导致制动力不足",
    "confirmMode": "kb",
    "confirmedRank": 2,
    "verifyEvidence": "拆机量测抱闸制动瓦厚度 1.6mm（磨损极限 2.0mm），更换制动瓦并调整间隙后制动力矩合格",
    "verifyType": "disassemble",
    "engineer": "陈工",
    "createdAt": "2026-11-22 11:10",
    "feedback": {
      "status": "维保策略",
      "owner": "陈工",
      "actionType": "维保计划更新",
      "note": "制动瓦更换周期由 24 个月调整为 18 个月并纳入年检清单",
      "updatedAt": "2026-11-28 10:20"
    },
    "audit": {
      "recorded": true,
      "feedbackTag": "待回流案例库"
    },
    "serviceLogs": [
      {
        "logId": "L01",
        "date": "2026-11-22",
        "engineer": "陈工",
        "stage": "首次到场排查",
        "content": "现场受理「抱闸反馈开关异常」，上电/目检初判指向「抱闸机械制动与反馈回路」，记录检测数据并拍照留档",
        "result": "待复测",
        "hours": 4.5
      },
      {
        "logId": "L02",
        "date": "2026-11-23",
        "engineer": "陈工",
        "stage": "关闭确认",
        "content": "连续运行观察无复现，服务结果经客户确认，工单关闭",
        "result": "已闭环",
        "hours": 6
      }
    ]
  },
  {
    "workOrderNo": "WO-20261123-004",
    "workOrderType": "WO",
    "faultClass": "quality",
    "category": "ELV",
    "categoryLabel": "电梯控制柜",
    "phenomena": [
      "门机反复开关门",
      "平层后报门区信号异常"
    ],
    "locatedPart": "门区磁开关与门机控制回路",
    "confirmedRootCause": "门区磁开关位置偏移或接线松动",
    "confirmMode": "kb",
    "confirmedRank": 1,
    "verifyEvidence": "上电目检门区磁开关支架偏移约 3mm，重新定位并紧固后关门恢复正常；连续复测 30 次无重开",
    "verifyType": "power_on",
    "engineer": "陈工",
    "createdAt": "2026-11-23 14:00",
    "feedback": {
      "status": "产品立项",
      "owner": "陈工",
      "actionType": "工艺卡补强",
      "note": "定位力矩未写入出厂检验卡，已补入装配工艺卡并增加检验项",
      "updatedAt": "2026-12-01 09:20"
    },
    "audit": {
      "recorded": true,
      "feedbackTag": "待回流案例库"
    },
    "serviceLogs": [
      {
        "logId": "L01",
        "date": "2026-11-23",
        "engineer": "陈工",
        "stage": "首次到场排查",
        "content": "现场受理「门机反复开关门」，上电/目检初判指向「门区磁开关与门机控制回路」，记录检测数据并拍照留档",
        "result": "待复测",
        "hours": 3.5
      },
      {
        "logId": "L02",
        "date": "2026-11-23",
        "engineer": "陈工",
        "stage": "复测与验证",
        "content": "同日下午二次到场，按现场记录补充量测与处置",
        "result": "待复测",
        "hours": 3
      },
      {
        "logId": "L03",
        "date": "2026-11-24",
        "engineer": "陈工",
        "stage": "复测与验证",
        "content": "按验证方法复测：上电目检门区磁开关支架偏移约 3mm，重新定位并紧固后关门恢复正常；…",
        "result": "待评审",
        "hours": 5
      }
    ]
  },
  {
    "workOrderNo": "WO-20261125-005",
    "workOrderType": "WO",
    "faultClass": "quality",
    "category": "ELV",
    "categoryLabel": "电梯控制柜",
    "phenomena": [
      "上电即报安全回路断开",
      "抱闸不释放"
    ],
    "locatedPart": "安全回路与抱闸控制回路",
    "confirmedRootCause": "门锁触点氧化导致回路压降过大",
    "confirmMode": "kb",
    "confirmedRank": 3,
    "verifyEvidence": "拆机量测安全回路各端子导通电阻，定位门锁触点氧化压降 1.8V；清洁触点后急停可复位",
    "verifyType": "power_on",
    "engineer": "陈工",
    "createdAt": "2026-11-25 11:20",
    "feedback": {
      "status": "产品立项",
      "owner": "陈工",
      "actionType": "设计变更",
      "note": "评估镀金触点替代方案并进入 ECN 评审",
      "updatedAt": "2026-12-03 10:05"
    },
    "audit": {
      "recorded": true,
      "feedbackTag": "待回流案例库"
    },
    "serviceLogs": [
      {
        "logId": "L01",
        "date": "2026-11-25",
        "engineer": "陈工",
        "stage": "首次到场排查",
        "content": "现场受理「上电即报安全回路断开」，上电/目检初判指向「安全回路与抱闸控制回路」，记录检测数据并拍照留档",
        "result": "待复测",
        "hours": 2.5
      },
      {
        "logId": "L02",
        "date": "2026-11-26",
        "engineer": "陈工",
        "stage": "复测与验证",
        "content": "按验证方法复测：拆机量测安全回路各端子导通电阻，定位门锁触点氧化压降 1.8V；清洁…",
        "result": "待评审",
        "hours": 4
      }
    ]
  },
  {
    "workOrderNo": "WO-20261126-006",
    "workOrderType": "WO",
    "faultClass": "environment",
    "category": "ELV",
    "categoryLabel": "电梯控制柜",
    "phenomena": [
      "底坑潮湿后安全回路偶发断开",
      "晴天后可恢复"
    ],
    "locatedPart": "安全回路端子与底坑接线盒",
    "confirmedRootCause": "底坑凝露潮湿导致安全回路端子爬电短路",
    "confirmMode": "custom",
    "confirmedRank": "custom",
    "verifyEvidence": "现场目检底坑接线盒凝露、端子有锈蚀痕迹，吹干并更换端子、加装防潮盒后 7 天无断开",
    "verifyType": "power_on",
    "engineer": "陈工",
    "createdAt": "2026-11-26 16:45",
    "feedback": {
      "status": "现场整改",
      "owner": "陈工",
      "actionType": "现场整改告知",
      "note": "出具底坑防潮整改告知：加装除湿机与接线盒防潮罩",
      "updatedAt": "2026-12-01 11:25"
    },
    "audit": {
      "recorded": true,
      "feedbackTag": "待回流案例库"
    },
    "serviceLogs": [
      {
        "logId": "L01",
        "date": "2026-11-26",
        "engineer": "陈工",
        "stage": "首次到场排查",
        "content": "现场受理「底坑潮湿后安全回路偶发断开」，上电/目检初判指向「安全回路端子与底坑接线盒」，记录检测数据并拍照留档",
        "result": "待复测",
        "hours": 6
      },
      {
        "logId": "L02",
        "date": "2026-11-27",
        "engineer": "陈工",
        "stage": "关闭确认",
        "content": "连续运行观察无复现，服务结果经客户确认，工单关闭",
        "result": "已闭环",
        "hours": 3
      }
    ]
  },
  {
    "workOrderNo": "R-20261127-007",
    "workOrderType": "R-",
    "faultClass": "quality",
    "category": "ELV",
    "categoryLabel": "电梯控制柜",
    "phenomena": [
      "运行中报变频器过流跳停",
      "复位后再次跳停"
    ],
    "locatedPart": "曳引变频器功率驱动回路",
    "confirmedRootCause": "功率模块 IGBT 老化或短路",
    "confirmMode": "kb",
    "confirmedRank": 1,
    "verifyEvidence": "拆机量测 IGBT 门极-集电极阻值短路，确认模块击穿；同批次留样 3 只送检",
    "verifyType": "disassemble",
    "engineer": "周工",
    "createdAt": "2026-11-27 15:40",
    "feedback": {
      "status": "质量评审",
      "owner": "周工",
      "actionType": "供应商失效分析",
      "note": "送第三方做模块失效分析并追溯批次",
      "updatedAt": "2026-12-02 17:30"
    },
    "audit": {
      "recorded": true,
      "feedbackTag": "待回流案例库"
    },
    "serviceLogs": [
      {
        "logId": "L01",
        "date": "2026-11-27",
        "engineer": "周工",
        "stage": "首次到场排查",
        "content": "到件后开箱检测，复现「运行中报变频器过流跳停」，初判指向「曳引变频器功率驱动回路」，记录检测数据并拍照留档",
        "result": "待复测",
        "hours": 5
      },
      {
        "logId": "L02",
        "date": "2026-11-28",
        "engineer": "周工",
        "stage": "带件/备件更换",
        "content": "携备件到场，更换 / 紧固「曳引变频器功率驱动回路」相关部件并复核接线",
        "result": "待评审",
        "hours": 2
      }
    ]
  },
  {
    "workOrderNo": "R-20261128-008",
    "workOrderType": "R-",
    "faultClass": "wear",
    "category": "VFD",
    "categoryLabel": "变频器",
    "phenomena": [
      "连续运行 2 小时后报过热",
      "停机冷却后可恢复"
    ],
    "locatedPart": "冷却风扇与散热风道",
    "confirmedRootCause": "冷却风扇轴承磨损到寿导致风量衰减",
    "confirmMode": "custom",
    "confirmedRank": "custom",
    "verifyEvidence": "上电目检风扇转速下降且有异响，更换风扇后满载运行 4 小时不报警",
    "verifyType": "power_on",
    "engineer": "李工",
    "createdAt": "2026-11-28 09:35",
    "feedback": {
      "status": "维保策略",
      "owner": "陈工",
      "actionType": "维保计划更新",
      "note": "风扇纳入 12 个月更换清单并配区域备件",
      "updatedAt": "2026-12-02 14:50"
    },
    "audit": {
      "recorded": true,
      "feedbackTag": "待回流案例库"
    },
    "serviceLogs": [
      {
        "logId": "L01",
        "date": "2026-11-28",
        "engineer": "李工",
        "stage": "首次到场排查",
        "content": "到件后开箱检测，复现「连续运行 2 小时后报过热」，初判指向「冷却风扇与散热风道」，记录检测数据并拍照留档",
        "result": "已闭环",
        "hours": 4
      }
    ]
  },
  {
    "workOrderNo": "WO-20261129-009",
    "workOrderType": "WO",
    "faultClass": "operation",
    "category": "ELV",
    "categoryLabel": "电梯控制柜",
    "phenomena": [
      "门机反复开关门",
      "平层后报门区信号异常"
    ],
    "locatedPart": "门区磁开关与门机控制回路",
    "confirmedRootCause": "门机控制器开门/关门参数漂移",
    "confirmMode": "kb",
    "confirmedRank": 2,
    "verifyEvidence": "上电读取门机控制器开关门参数，发现客户将关门速度改为现场自调值，恢复标准参数后无误动作",
    "verifyType": "power_on",
    "engineer": "陈工",
    "createdAt": "2026-11-29 15:10",
    "feedback": {
      "status": "服务告知",
      "owner": "王工",
      "actionType": "操作培训",
      "note": "已为客户门机维保人员做参数锁与标准配置表培训",
      "updatedAt": "2026-12-02 16:00"
    },
    "audit": {
      "recorded": true,
      "feedbackTag": "待回流案例库"
    },
    "serviceLogs": [
      {
        "logId": "L01",
        "date": "2026-11-29",
        "engineer": "陈工",
        "stage": "首次到场排查",
        "content": "现场受理「门机反复开关门」，上电/目检初判指向「门区磁开关与门机控制回路」，记录检测数据并拍照留档",
        "result": "待复测",
        "hours": 3
      },
      {
        "logId": "L02",
        "date": "2026-11-30",
        "engineer": "陈工",
        "stage": "关闭确认",
        "content": "连续运行观察无复现，服务结果经客户确认，工单关闭",
        "result": "已闭环",
        "hours": 4.5
      }
    ]
  },
  {
    "workOrderNo": "WO-20261130-010",
    "workOrderType": "WO",
    "faultClass": "quality",
    "category": "PLC",
    "categoryLabel": "PLC",
    "phenomena": [
      "PLC 与上位机通讯间歇中断",
      "RUN 灯正常"
    ],
    "locatedPart": "通讯链路与端口配置",
    "confirmedRootCause": "通讯线缆端子接触不良或屏蔽未单端接地",
    "confirmMode": "kb",
    "confirmedRank": 1,
    "verifyEvidence": "上电检查通讯端子并把屏蔽层改为单端接地，通讯恢复，连续 24 小时无丢包",
    "verifyType": "power_on",
    "engineer": "王工",
    "createdAt": "2026-11-30 09:50",
    "feedback": {
      "status": "验证关闭",
      "owner": "王工",
      "actionType": "验证闭环",
      "note": "现场整改后连续观察 72 小时无掉站，验证闭环",
      "updatedAt": "2026-12-04 11:15"
    },
    "audit": {
      "recorded": true,
      "feedbackTag": "待回流案例库"
    },
    "serviceLogs": [
      {
        "logId": "L01",
        "date": "2026-11-30",
        "engineer": "王工",
        "stage": "首次到场排查",
        "content": "现场受理「PLC 与上位机通讯间歇中断」，上电/目检初判指向「通讯链路与端口配置」，记录检测数据并拍照留档",
        "result": "待复测",
        "hours": 2
      },
      {
        "logId": "L02",
        "date": "2026-12-01",
        "engineer": "王工",
        "stage": "关闭确认",
        "content": "连续运行观察无复现，服务结果经客户确认，工单关闭",
        "result": "已闭环",
        "hours": 3.5
      }
    ]
  },
  {
    "workOrderNo": "WO-20261202-011",
    "workOrderType": "WO",
    "faultClass": "quality",
    "category": "VFD",
    "categoryLabel": "变频器",
    "phenomena": [
      "上电报 Err23",
      "电机抖动"
    ],
    "locatedPart": "编码器反馈回路",
    "confirmedRootCause": "编码器线缆端子松脱或屏蔽接地不良",
    "confirmMode": "kb",
    "confirmedRank": 1,
    "verifyEvidence": "断电紧固编码器端子并重新压接屏蔽层，上电点动 Err23 消除，复测 1 小时无抖动",
    "verifyType": "power_on",
    "engineer": "李工",
    "createdAt": "2026-12-02 13:30",
    "feedback": {
      "status": "验证关闭",
      "owner": "周工",
      "actionType": "验证闭环",
      "note": "复测合格，同批次已排查完成，验证闭环",
      "updatedAt": "2026-12-06 15:20"
    },
    "audit": {
      "recorded": true,
      "feedbackTag": "待回流案例库"
    },
    "serviceLogs": [
      {
        "logId": "L01",
        "date": "2026-12-02",
        "engineer": "李工",
        "stage": "首次到场排查",
        "content": "现场受理「上电报 Err23」，上电/目检初判指向「编码器反馈回路」，记录检测数据并拍照留档",
        "result": "待复测",
        "hours": 5.5
      },
      {
        "logId": "L02",
        "date": "2026-12-03",
        "engineer": "李工",
        "stage": "关闭确认",
        "content": "连续运行观察无复现，服务结果经客户确认，工单关闭",
        "result": "已闭环",
        "hours": 2.5
      }
    ]
  },
  {
    "workOrderNo": "WO-20261203-012",
    "workOrderType": "WO",
    "faultClass": "environment",
    "category": "PLC",
    "categoryLabel": "PLC",
    "phenomena": [
      "雨天频发通讯中断重启",
      "柜内可见明显粉尘"
    ],
    "locatedPart": "控制柜供电与散热环境",
    "confirmedRootCause": "现场粉尘大、滤网堵塞导致 24V 电源模块保护性重启",
    "confirmMode": "custom",
    "confirmedRank": "custom",
    "verifyEvidence": "实测柜内温度 52℃、滤网大量堵塞；清理并加装排风扇后连续运行 72 小时无重启",
    "verifyType": "power_on",
    "engineer": "王工",
    "createdAt": "2026-12-03 09:15",
    "feedback": {
      "status": "现场整改",
      "owner": "陈工",
      "actionType": "现场整改告知",
      "note": "出具环境整改告知：加装防尘滤网每月清理、机柜加装排风扇",
      "updatedAt": "2026-12-07 10:10"
    },
    "audit": {
      "recorded": true,
      "feedbackTag": "待回流案例库"
    },
    "serviceLogs": [
      {
        "logId": "L01",
        "date": "2026-12-03",
        "engineer": "王工",
        "stage": "首次到场排查",
        "content": "现场受理「雨天频发通讯中断重启」，上电/目检初判指向「控制柜供电与散热环境」，记录检测数据并拍照留档",
        "result": "待复测",
        "hours": 4.5
      },
      {
        "logId": "L02",
        "date": "2026-12-04",
        "engineer": "王工",
        "stage": "关闭确认",
        "content": "连续运行观察无复现，服务结果经客户确认，工单关闭",
        "result": "已闭环",
        "hours": 6
      }
    ]
  },
  {
    "workOrderNo": "R-20261204-013",
    "workOrderType": "R-",
    "faultClass": "quality",
    "category": "ELV",
    "categoryLabel": "电梯控制柜",
    "phenomena": [
      "上电即报安全回路断开",
      "抱闸不释放"
    ],
    "locatedPart": "安全回路与抱闸控制回路",
    "confirmedRootCause": "安全回路端子或急停/门锁触点接触不良",
    "confirmMode": "kb",
    "confirmedRank": 1,
    "verifyEvidence": "上电目检安全回路端子与急停触点，发现门锁端子压接松动，重新压接后回路导通正常",
    "verifyType": "power_on",
    "engineer": "陈工",
    "createdAt": "2026-12-04 16:10",
    "feedback": {
      "status": "质量评审",
      "owner": "周工",
      "actionType": "批次排查",
      "note": "排查同批次安全回路端子，3/50 压接松动已返工",
      "updatedAt": "2026-12-08 10:30"
    },
    "audit": {
      "recorded": true,
      "feedbackTag": "待回流案例库"
    },
    "serviceLogs": [
      {
        "logId": "L01",
        "date": "2026-12-04",
        "engineer": "陈工",
        "stage": "首次到场排查",
        "content": "到件后开箱检测，复现「上电即报安全回路断开」，初判指向「安全回路与抱闸控制回路」，记录检测数据并拍照留档",
        "result": "待评审",
        "hours": 3.5
      }
    ]
  },
  {
    "workOrderNo": "WO-20261205-014",
    "workOrderType": "WO",
    "faultClass": "wear",
    "category": "ELV",
    "categoryLabel": "电梯控制柜",
    "phenomena": [
      "抱闸反馈开关异常",
      "平层后偶发溜车"
    ],
    "locatedPart": "抱闸机械制动与反馈回路",
    "confirmedRootCause": "抱闸间隙过大或制动瓦磨损导致制动力不足",
    "confirmMode": "kb",
    "confirmedRank": 2,
    "verifyEvidence": "拆机量测闸皮厚度 1.1mm（更换线 2.0mm），更换后制动力矩测试合格",
    "verifyType": "disassemble",
    "engineer": "陈工",
    "createdAt": "2026-12-05 14:20",
    "feedback": {
      "status": "维保策略",
      "owner": "陈工",
      "actionType": "备件策略",
      "note": "区域仓常备抱闸制动瓦，安全库存由 2 套提至 5 套",
      "updatedAt": "2026-12-09 16:05"
    },
    "audit": {
      "recorded": true,
      "feedbackTag": "待回流案例库"
    },
    "serviceLogs": [
      {
        "logId": "L01",
        "date": "2026-12-05",
        "engineer": "陈工",
        "stage": "首次到场排查",
        "content": "现场受理「抱闸反馈开关异常」，上电/目检初判指向「抱闸机械制动与反馈回路」，记录检测数据并拍照留档",
        "result": "待复测",
        "hours": 2.5
      },
      {
        "logId": "L02",
        "date": "2026-12-06",
        "engineer": "陈工",
        "stage": "关闭确认",
        "content": "连续运行观察无复现，服务结果经客户确认，工单关闭",
        "result": "已闭环",
        "hours": 4
      }
    ]
  },
  {
    "workOrderNo": "WO-20261207-015",
    "workOrderType": "WO",
    "faultClass": "quality",
    "category": "VFD",
    "categoryLabel": "变频器",
    "phenomena": [
      "上电报 Err23",
      "电机抖动"
    ],
    "locatedPart": "编码器反馈回路",
    "confirmedRootCause": "编码器线缆端子松脱或屏蔽接地不良",
    "confirmMode": "kb",
    "confirmedRank": 1,
    "verifyEvidence": "断电检查编码器插头端子轻微松动、屏蔽层双端接地，改为单端接地并紧固后 Err23 消除",
    "verifyType": "power_on",
    "engineer": "李工",
    "createdAt": "2026-12-07 10:25",
    "feedback": {
      "status": "产品立项",
      "owner": "陈工",
      "actionType": "指导书修订",
      "note": "指导书补充编码器屏蔽单端接地与端子紧固力矩示意图",
      "updatedAt": "2026-12-11 14:40"
    },
    "audit": {
      "recorded": true,
      "feedbackTag": "待回流案例库"
    },
    "serviceLogs": [
      {
        "logId": "L01",
        "date": "2026-12-07",
        "engineer": "李工",
        "stage": "首次到场排查",
        "content": "现场受理「上电报 Err23」，上电/目检初判指向「编码器反馈回路」，记录检测数据并拍照留档",
        "result": "待复测",
        "hours": 6
      },
      {
        "logId": "L02",
        "date": "2026-12-07",
        "engineer": "李工",
        "stage": "复测与验证",
        "content": "同日下午二次到场，按现场记录补充量测与处置",
        "result": "待复测",
        "hours": 2.5
      },
      {
        "logId": "L03",
        "date": "2026-12-08",
        "engineer": "李工",
        "stage": "复测与验证",
        "content": "按验证方法复测：断电检查编码器插头端子轻微松动、屏蔽层双端接地，改为单端接地并紧固后…",
        "result": "待评审",
        "hours": 3
      }
    ]
  },
  {
    "workOrderNo": "WO-20261208-016",
    "workOrderType": "WO",
    "faultClass": "quality",
    "category": "ELV",
    "categoryLabel": "电梯控制柜",
    "phenomena": [
      "门机反复开关门",
      "平层后报门区信号异常"
    ],
    "locatedPart": "门区磁开关与门机控制回路",
    "confirmedRootCause": "门区磁开关位置偏移或接线松动",
    "confirmMode": "kb",
    "confirmedRank": 1,
    "verifyEvidence": "上电目检门区磁开关支架偏移 4mm，重新定位后连续开关门 50 次无重开",
    "verifyType": "power_on",
    "engineer": "陈工",
    "createdAt": "2026-12-08 09:05",
    "feedback": {
      "status": "质量评审",
      "owner": "周工",
      "actionType": "复测验证",
      "note": "复测 50 次无复现，待同批次门区磁开关支架紧固排查",
      "updatedAt": "2026-12-12 09:50"
    },
    "audit": {
      "recorded": true,
      "feedbackTag": "待回流案例库"
    },
    "serviceLogs": [
      {
        "logId": "L01",
        "date": "2026-12-08",
        "engineer": "陈工",
        "stage": "首次到场排查",
        "content": "现场受理「门机反复开关门」，上电/目检初判指向「门区磁开关与门机控制回路」，记录检测数据并拍照留档",
        "result": "待评审",
        "hours": 5
      }
    ]
  },
  {
    "workOrderNo": "WO-20261209-017",
    "workOrderType": "WO",
    "faultClass": "operation",
    "category": "VFD",
    "categoryLabel": "变频器",
    "phenomena": [
      "客户自行改线后上电即跳闸",
      "空开一合就跳"
    ],
    "locatedPart": "输入侧接线与主回路",
    "confirmedRootCause": "客户输入电缆 U 相与接地错接",
    "confirmMode": "custom",
    "confirmedRank": "custom",
    "verifyEvidence": "现场核查客户自行改接的输入电缆，发现 U 相与接地错接，按标识恢复后上电正常；主回路器件检测无异常",
    "verifyType": "power_on",
    "engineer": "王工",
    "createdAt": "2026-12-09 10:00",
    "feedback": {
      "status": "服务告知",
      "owner": "王工",
      "actionType": "客户告知",
      "note": "已交付接线标识核对说明并现场重新接线，客户签字确认",
      "updatedAt": "2026-12-10 11:30"
    },
    "audit": {
      "recorded": true,
      "feedbackTag": "待回流案例库"
    },
    "serviceLogs": [
      {
        "logId": "L01",
        "date": "2026-12-09",
        "engineer": "王工",
        "stage": "首次到场排查",
        "content": "现场受理「客户自行改线后上电即跳闸」，上电/目检初判指向「输入侧接线与主回路」，记录检测数据并拍照留档",
        "result": "待复测",
        "hours": 4
      },
      {
        "logId": "L02",
        "date": "2026-12-10",
        "engineer": "王工",
        "stage": "关闭确认",
        "content": "连续运行观察无复现，服务结果经客户确认，工单关闭",
        "result": "已闭环",
        "hours": 5.5
      }
    ]
  },
  {
    "workOrderNo": "R-20261210-018",
    "workOrderType": "R-",
    "faultClass": "quality",
    "category": "VFD",
    "categoryLabel": "变频器",
    "phenomena": [
      "上电报 Err23",
      "复测线缆合格仍报警"
    ],
    "locatedPart": "编码器反馈回路",
    "confirmedRootCause": "编码器插座第 4 脚接触不良（接触电阻 3.2Ω）",
    "confirmMode": "custom",
    "confirmedRank": "custom",
    "verifyEvidence": "拆机量测编码器插座第 4 脚接触电阻 3.2Ω（标准 <0.5Ω），更换插座线束后 Err23 消除",
    "verifyType": "disassemble",
    "engineer": "李工",
    "createdAt": "2026-12-10 11:50",
    "feedback": {
      "status": "质量评审",
      "owner": "周工",
      "actionType": "批次排查",
      "note": "插座批次压接力不足导致接触电阻偏大，隔离同批次 40 套",
      "updatedAt": "2026-12-14 17:00"
    },
    "audit": {
      "recorded": true,
      "feedbackTag": "待回流案例库"
    },
    "serviceLogs": [
      {
        "logId": "L01",
        "date": "2026-12-10",
        "engineer": "李工",
        "stage": "首次到场排查",
        "content": "到件后开箱检测，复现「上电报 Err23」，初判指向「编码器反馈回路」，记录检测数据并拍照留档",
        "result": "待复测",
        "hours": 3
      },
      {
        "logId": "L02",
        "date": "2026-12-11",
        "engineer": "李工",
        "stage": "带件/备件更换",
        "content": "携备件到场，更换 / 紧固「编码器反馈回路」相关部件并复核接线",
        "result": "待评审",
        "hours": 4.5
      }
    ]
  },
  {
    "workOrderNo": "WO-20261211-019",
    "workOrderType": "WO",
    "faultClass": "quality",
    "category": "ELV",
    "categoryLabel": "电梯控制柜",
    "phenomena": [
      "上电即报安全回路断开",
      "抱闸不释放"
    ],
    "locatedPart": "安全回路与抱闸控制回路",
    "confirmedRootCause": "安全回路端子或急停/门锁触点接触不良",
    "confirmMode": "kb",
    "confirmedRank": 1,
    "verifyEvidence": "上电检查安全回路端子与急停按钮，发现急停按钮端子松动，重新压接后回路导通、急停可复位",
    "verifyType": "power_on",
    "engineer": "陈工",
    "createdAt": "2026-12-11 15:20",
    "feedback": {
      "status": "待分流",
      "owner": "",
      "actionType": "",
      "note": "",
      "updatedAt": "2026-12-11 15:20"
    },
    "audit": {
      "recorded": true,
      "feedbackTag": "待回流案例库"
    },
    "serviceLogs": [
      {
        "logId": "L01",
        "date": "2026-12-11",
        "engineer": "陈工",
        "stage": "首次到场排查",
        "content": "现场受理「上电即报安全回路断开」，上电/目检初判指向「安全回路与抱闸控制回路」，记录检测数据并拍照留档",
        "result": "待评审",
        "hours": 2
      }
    ]
  },
  {
    "workOrderNo": "R-20261212-020",
    "workOrderType": "R-",
    "faultClass": "wear",
    "category": "VFD",
    "categoryLabel": "变频器",
    "phenomena": [
      "满载运行报过热",
      "风道积灰明显"
    ],
    "locatedPart": "冷却风扇与散热风道",
    "confirmedRootCause": "冷却风扇到寿、风道积灰导致风量不足",
    "confirmMode": "custom",
    "confirmedRank": "custom",
    "verifyEvidence": "上电目检风扇转速下降、风道积灰，清灰并更换风扇后满载 4 小时不报警",
    "verifyType": "power_on",
    "engineer": "李工",
    "createdAt": "2026-12-12 10:50",
    "feedback": {
      "status": "维保策略",
      "owner": "陈工",
      "actionType": "维保计划更新",
      "note": "风扇与滤网清洗纳入 6 个月维保清单",
      "updatedAt": "2026-12-16 11:35"
    },
    "audit": {
      "recorded": true,
      "feedbackTag": "待回流案例库"
    },
    "serviceLogs": [
      {
        "logId": "L01",
        "date": "2026-12-12",
        "engineer": "李工",
        "stage": "首次到场排查",
        "content": "到件后开箱检测，复现「满载运行报过热」，初判指向「冷却风扇与散热风道」，记录检测数据并拍照留档",
        "result": "已闭环",
        "hours": 5.5
      }
    ]
  },
  {
    "workOrderNo": "WO-20261213-021",
    "workOrderType": "WO",
    "faultClass": "quality",
    "category": "PLC",
    "categoryLabel": "PLC",
    "phenomena": [
      "PLC 输出点不带载",
      "指示灯亮但外部无动作"
    ],
    "locatedPart": "输出模块与负载回路",
    "confirmedRootCause": "输出端子松动或外部负载熔断器熔断",
    "confirmMode": "kb",
    "confirmedRank": 1,
    "verifyEvidence": "上电目检输出端子松动，紧固后负载恢复；外部负载熔断器规格核对无误",
    "verifyType": "power_on",
    "engineer": "王工",
    "createdAt": "2026-12-13 10:40",
    "feedback": {
      "status": "产品立项",
      "owner": "陈工",
      "actionType": "设计变更",
      "note": "输出端子选型偏小，评估加大端子规格并进入 ECN 评审",
      "updatedAt": "2026-12-17 16:10"
    },
    "audit": {
      "recorded": true,
      "feedbackTag": "待回流案例库"
    },
    "serviceLogs": [
      {
        "logId": "L01",
        "date": "2026-12-13",
        "engineer": "王工",
        "stage": "首次到场排查",
        "content": "现场受理「PLC 输出点不带载」，上电/目检初判指向「输出模块与负载回路」，记录检测数据并拍照留档",
        "result": "待复测",
        "hours": 4.5
      },
      {
        "logId": "L02",
        "date": "2026-12-14",
        "engineer": "王工",
        "stage": "复测与验证",
        "content": "按验证方法复测：上电目检输出端子松动，紧固后负载恢复；外部负载熔断器规格核对无误…",
        "result": "待评审",
        "hours": 6
      }
    ]
  },
  {
    "workOrderNo": "WO-20261214-022",
    "workOrderType": "WO",
    "faultClass": "operation",
    "category": "PLC",
    "categoryLabel": "PLC",
    "phenomena": [
      "PLC 与上位机通讯间歇中断",
      "RUN 灯正常"
    ],
    "locatedPart": "通讯链路与端口配置",
    "confirmedRootCause": "波特率或站号参数冲突",
    "confirmMode": "kb",
    "confirmedRank": 2,
    "verifyEvidence": "上电核对站号与波特率，客户新增从站后未同步修改站号导致冲突，改回后通讯正常",
    "verifyType": "power_on",
    "engineer": "王工",
    "createdAt": "2026-12-14 13:20",
    "feedback": {
      "status": "服务告知",
      "owner": "王工",
      "actionType": "客户告知",
      "note": "交付通讯参数配置表并对客户电气人员说明新增从站流程",
      "updatedAt": "2026-12-16 10:45"
    },
    "audit": {
      "recorded": true,
      "feedbackTag": "待回流案例库"
    },
    "serviceLogs": [
      {
        "logId": "L01",
        "date": "2026-12-14",
        "engineer": "王工",
        "stage": "首次到场排查",
        "content": "现场受理「PLC 与上位机通讯间歇中断」，上电/目检初判指向「通讯链路与端口配置」，记录检测数据并拍照留档",
        "result": "待复测",
        "hours": 3.5
      },
      {
        "logId": "L02",
        "date": "2026-12-15",
        "engineer": "王工",
        "stage": "关闭确认",
        "content": "连续运行观察无复现，服务结果经客户确认，工单关闭",
        "result": "已闭环",
        "hours": 5
      }
    ]
  },
  {
    "workOrderNo": "R-20261215-023",
    "workOrderType": "R-",
    "faultClass": "quality",
    "category": "VFD",
    "categoryLabel": "变频器",
    "phenomena": [
      "上电无显示",
      "风扇不转"
    ],
    "locatedPart": "输入电源与开关电源回路",
    "confirmedRootCause": "控制板开关电源故障",
    "confirmMode": "kb",
    "confirmedRank": 2,
    "verifyEvidence": "拆机量测控制板 5V 输出为 0V，定位开关电源芯片击穿；更换控制板后上电正常",
    "verifyType": "disassemble",
    "engineer": "王工",
    "createdAt": "2026-12-15 14:35",
    "feedback": {
      "status": "质量评审",
      "owner": "周工",
      "actionType": "复测验证",
      "note": "复测 4 小时无异常，待开关电源芯片批次排查",
      "updatedAt": "2026-12-19 10:20"
    },
    "audit": {
      "recorded": true,
      "feedbackTag": "待回流案例库"
    },
    "serviceLogs": [
      {
        "logId": "L01",
        "date": "2026-12-15",
        "engineer": "王工",
        "stage": "首次到场排查",
        "content": "到件后开箱检测，复现「上电无显示」，初判指向「输入电源与开关电源回路」，记录检测数据并拍照留档",
        "result": "待复测",
        "hours": 2.5
      },
      {
        "logId": "L02",
        "date": "2026-12-16",
        "engineer": "王工",
        "stage": "带件/备件更换",
        "content": "携备件到场，更换 / 紧固「输入电源与开关电源回路」相关部件并复核接线",
        "result": "待评审",
        "hours": 4
      }
    ]
  },
  {
    "workOrderNo": "WO-20261216-024",
    "workOrderType": "WO",
    "faultClass": "wear",
    "category": "ELV",
    "categoryLabel": "电梯控制柜",
    "phenomena": [
      "抱闸反馈开关异常",
      "平层后偶发溜车"
    ],
    "locatedPart": "抱闸机械制动与反馈回路",
    "confirmedRootCause": "抱闸间隙过大或制动瓦磨损导致制动力不足",
    "confirmMode": "kb",
    "confirmedRank": 2,
    "verifyEvidence": "拆机量测制动瓦磨损至 1.8mm、抱闸间隙 1.1mm（标准 0.6~0.8mm），更换后制动正常",
    "verifyType": "disassemble",
    "engineer": "陈工",
    "createdAt": "2026-12-16 15:05",
    "feedback": {
      "status": "待分流",
      "owner": "",
      "actionType": "",
      "note": "",
      "updatedAt": "2026-12-16 15:05"
    },
    "audit": {
      "recorded": true,
      "feedbackTag": "待回流案例库"
    },
    "serviceLogs": [
      {
        "logId": "L01",
        "date": "2026-12-16",
        "engineer": "陈工",
        "stage": "首次到场排查",
        "content": "现场受理「抱闸反馈开关异常」，上电/目检初判指向「抱闸机械制动与反馈回路」，记录检测数据并拍照留档",
        "result": "待复测",
        "hours": 6
      },
      {
        "logId": "L02",
        "date": "2026-12-17",
        "engineer": "陈工",
        "stage": "带件/备件更换",
        "content": "携备件到场，更换 / 紧固「抱闸机械制动与反馈回路」相关部件并复核接线",
        "result": "待评审",
        "hours": 3
      }
    ]
  },
  {
    "workOrderNo": "WO-20261217-025",
    "workOrderType": "WO",
    "faultClass": "quality",
    "category": "ELV",
    "categoryLabel": "电梯控制柜",
    "phenomena": [
      "运行中报变频器过流跳停",
      "复位后再次跳停"
    ],
    "locatedPart": "曳引变频器功率驱动回路",
    "confirmedRootCause": "功率模块 IGBT 老化或短路",
    "confirmMode": "kb",
    "confirmedRank": 1,
    "verifyEvidence": "拆机量测 IGBT 模块 U 相击穿，更换模块后曳引运行正常、满载 2 小时无过流",
    "verifyType": "disassemble",
    "engineer": "陈工",
    "createdAt": "2026-12-17 11:05",
    "feedback": {
      "status": "验证关闭",
      "owner": "陈工",
      "actionType": "验证闭环",
      "note": "更换模块并复测 48 小时无报警，验证闭环",
      "updatedAt": "2026-12-21 15:45"
    },
    "audit": {
      "recorded": true,
      "feedbackTag": "待回流案例库"
    },
    "serviceLogs": [
      {
        "logId": "L01",
        "date": "2026-12-17",
        "engineer": "陈工",
        "stage": "首次到场排查",
        "content": "现场受理「运行中报变频器过流跳停」，上电/目检初判指向「曳引变频器功率驱动回路」，记录检测数据并拍照留档",
        "result": "待复测",
        "hours": 5
      },
      {
        "logId": "L02",
        "date": "2026-12-18",
        "engineer": "陈工",
        "stage": "带件/备件更换",
        "content": "携备件到场，更换 / 紧固「曳引变频器功率驱动回路」相关部件并复核接线",
        "result": "待复测",
        "hours": 2
      },
      {
        "logId": "L03",
        "date": "2026-12-19",
        "engineer": "陈工",
        "stage": "关闭确认",
        "content": "连续运行观察无复现，服务结果经客户确认，工单关闭",
        "result": "已闭环",
        "hours": 3.5
      }
    ]
  },
  {
    "workOrderNo": "WO-20261219-026",
    "workOrderType": "WO",
    "faultClass": "quality",
    "category": "ELV",
    "categoryLabel": "电梯控制柜",
    "phenomena": [
      "关门受阻后反复重开",
      "门机报过流报警"
    ],
    "locatedPart": "门机机械传动与电流检测回路",
    "confirmedRootCause": "门导轨异物或滑块卡阻导致关门阻力过大",
    "confirmMode": "kb",
    "confirmedRank": 1,
    "verifyEvidence": "上电目检门导轨底部异物卡阻滑块，清理异物后关门阻力恢复正常",
    "verifyType": "power_on",
    "engineer": "陈工",
    "createdAt": "2026-12-19 09:15",
    "feedback": {
      "status": "待分流",
      "owner": "",
      "actionType": "",
      "note": "",
      "updatedAt": "2026-12-19 09:15"
    },
    "audit": {
      "recorded": true,
      "feedbackTag": "待回流案例库"
    },
    "serviceLogs": [
      {
        "logId": "L01",
        "date": "2026-12-19",
        "engineer": "陈工",
        "stage": "首次到场排查",
        "content": "现场受理「关门受阻后反复重开」，上电/目检初判指向「门机机械传动与电流检测回路」，记录检测数据并拍照留档",
        "result": "待评审",
        "hours": 4
      }
    ]
  },
  {
    "workOrderNo": "WO-20261220-027",
    "workOrderType": "WO",
    "faultClass": "wear",
    "category": "ELV",
    "categoryLabel": "电梯控制柜",
    "phenomena": [
      "关门到位后回弹",
      "门刀与门球间隙偏大"
    ],
    "locatedPart": "门机机械传动与门刀门球",
    "confirmedRootCause": "门机同步带磨损拉长、张紧力不足",
    "confirmMode": "custom",
    "confirmedRank": "custom",
    "verifyEvidence": "现场目检同步带齿面磨损、张紧力偏低，更换同步带并张紧后关门回弹消失",
    "verifyType": "power_on",
    "engineer": "陈工",
    "createdAt": "2026-12-20 10:30",
    "feedback": {
      "status": "待分流",
      "owner": "",
      "actionType": "",
      "note": "",
      "updatedAt": "2026-12-20 10:30"
    },
    "audit": {
      "recorded": true,
      "feedbackTag": "待回流案例库"
    },
    "serviceLogs": [
      {
        "logId": "L01",
        "date": "2026-12-20",
        "engineer": "陈工",
        "stage": "首次到场排查",
        "content": "现场受理「关门到位后回弹」，上电/目检初判指向「门机机械传动与门刀门球」，记录检测数据并拍照留档",
        "result": "待评审",
        "hours": 3
      }
    ]
  },
  {
    "workOrderNo": "R-20261222-028",
    "workOrderType": "R-",
    "faultClass": "quality",
    "category": "PLC",
    "categoryLabel": "PLC",
    "phenomena": [
      "输出点一动作即烧保险",
      "负载侧无短路"
    ],
    "locatedPart": "输出模块与负载回路",
    "confirmedRootCause": "输出模块继电器触点烧蚀粘连（触点材料批次）",
    "confirmMode": "custom",
    "confirmedRank": "custom",
    "verifyEvidence": "拆机量测第 6 路继电器触点接触电阻 12Ω 且粘连，更换输出模块后负载动作正常；负载侧绝缘正常",
    "verifyType": "disassemble",
    "engineer": "王工",
    "createdAt": "2026-12-22 10:05",
    "feedback": {
      "status": "验证关闭",
      "owner": "周工",
      "actionType": "验证闭环",
      "note": "更换输出模块并复测 200 次动作正常，同批次触点已隔离，验证闭环",
      "updatedAt": "2026-12-26 15:10"
    },
    "audit": {
      "recorded": true,
      "feedbackTag": "待回流案例库"
    },
    "serviceLogs": [
      {
        "logId": "L01",
        "date": "2026-12-22",
        "engineer": "王工",
        "stage": "首次到场排查",
        "content": "到件后开箱检测，复现「输出点一动作即烧保险」，初判指向「输出模块与负载回路」，记录检测数据并拍照留档",
        "result": "待复测",
        "hours": 2
      },
      {
        "logId": "L02",
        "date": "2026-12-23",
        "engineer": "王工",
        "stage": "带件/备件更换",
        "content": "携备件到场，更换 / 紧固「输出模块与负载回路」相关部件并复核接线",
        "result": "待复测",
        "hours": 3.5
      },
      {
        "logId": "L03",
        "date": "2026-12-24",
        "engineer": "王工",
        "stage": "关闭确认",
        "content": "连续运行观察无复现，服务结果经客户确认，工单关闭",
        "result": "已闭环",
        "hours": 5
      }
    ]
  },
  {
    "workOrderNo": "R-20261222-029",
    "workOrderType": "R-",
    "faultClass": "operation",
    "category": "VFD",
    "categoryLabel": "变频器",
    "phenomena": [
      "上电报 Err23",
      "电机抖动"
    ],
    "locatedPart": "编码器反馈回路",
    "confirmedRootCause": "反馈极性或电子齿轮比参数初始化错误",
    "confirmMode": "kb",
    "confirmedRank": 3,
    "verifyEvidence": "上电读取参数，电子齿轮比被改为非出厂值，恢复出厂配置并点动后 Err23 消除",
    "verifyType": "power_on",
    "engineer": "李工",
    "createdAt": "2026-12-22 17:15",
    "feedback": {
      "status": "待分流",
      "owner": "",
      "actionType": "",
      "note": "",
      "updatedAt": "2026-12-22 17:15"
    },
    "audit": {
      "recorded": true,
      "feedbackTag": "待回流案例库"
    },
    "serviceLogs": [
      {
        "logId": "L01",
        "date": "2026-12-22",
        "engineer": "李工",
        "stage": "首次到场排查",
        "content": "到件后开箱检测，复现「上电报 Err23」，初判指向「编码器反馈回路」，记录检测数据并拍照留档",
        "result": "待复测",
        "hours": 5.5
      },
      {
        "logId": "L02",
        "date": "2026-12-23",
        "engineer": "李工",
        "stage": "客户沟通培训",
        "content": "向客户说明正确操作与参数设置，完成现场培训并签字",
        "result": "待评审",
        "hours": 2.5
      }
    ]
  },
  {
    "workOrderNo": "WO-20261223-030",
    "workOrderType": "WO",
    "faultClass": "quality",
    "category": "VFD",
    "categoryLabel": "变频器",
    "phenomena": [
      "低速运行电机发热",
      "空载电流偏大"
    ],
    "locatedPart": "输出驱动与功率模块",
    "confirmedRootCause": "输出模块驱动电路焊点虚焊（早期失效）",
    "confirmMode": "custom",
    "confirmedRank": "custom",
    "verifyEvidence": "拆机量测输出模块驱动电阻焊点裂纹，补焊后空载电流恢复正常，带载 1 小时正常",
    "verifyType": "disassemble",
    "engineer": "李工",
    "createdAt": "2026-12-23 14:50",
    "feedback": {
      "status": "待分流",
      "owner": "",
      "actionType": "",
      "note": "",
      "updatedAt": "2026-12-23 14:50"
    },
    "audit": {
      "recorded": true,
      "feedbackTag": "待回流案例库"
    },
    "serviceLogs": [
      {
        "logId": "L01",
        "date": "2026-12-23",
        "engineer": "李工",
        "stage": "首次到场排查",
        "content": "现场受理「低速运行电机发热」，上电/目检初判指向「输出驱动与功率模块」，记录检测数据并拍照留档",
        "result": "待复测",
        "hours": 4.5
      },
      {
        "logId": "L02",
        "date": "2026-12-24",
        "engineer": "李工",
        "stage": "带件/备件更换",
        "content": "携备件到场，更换 / 紧固「输出驱动与功率模块」相关部件并复核接线",
        "result": "待评审",
        "hours": 6
      }
    ]
  },
  {
    "workOrderNo": "WO-20261224-031",
    "workOrderType": "WO",
    "faultClass": "operation",
    "category": "ELV",
    "categoryLabel": "电梯控制柜",
    "phenomena": [
      "关门受阻后反复重开",
      "门机报过流报警"
    ],
    "locatedPart": "门机机械传动与电流检测回路",
    "confirmedRootCause": "门机关门力矩/电流限制参数设置偏低",
    "confirmMode": "kb",
    "confirmedRank": 2,
    "verifyEvidence": "上电读取关门力矩限制参数为 35%，低于标准 60%，恢复后关门无力问题消除",
    "verifyType": "power_on",
    "engineer": "陈工",
    "createdAt": "2026-12-24 09:40",
    "feedback": {
      "status": "待分流",
      "owner": "",
      "actionType": "",
      "note": "",
      "updatedAt": "2026-12-24 09:40"
    },
    "audit": {
      "recorded": true,
      "feedbackTag": "待回流案例库"
    },
    "serviceLogs": [
      {
        "logId": "L01",
        "date": "2026-12-24",
        "engineer": "陈工",
        "stage": "首次到场排查",
        "content": "现场受理「关门受阻后反复重开」，上电/目检初判指向「门机机械传动与电流检测回路」，记录检测数据并拍照留档",
        "result": "待复测",
        "hours": 3.5
      },
      {
        "logId": "L02",
        "date": "2026-12-25",
        "engineer": "陈工",
        "stage": "客户沟通培训",
        "content": "向客户说明正确操作与参数设置，完成现场培训并签字",
        "result": "待评审",
        "hours": 5
      }
    ]
  },
  {
    "workOrderNo": "WO-20261226-032",
    "workOrderType": "WO",
    "faultClass": "environment",
    "category": "VFD",
    "categoryLabel": "变频器",
    "phenomena": [
      "客户侧电网波动时报欠压",
      "同车间多台同时报警"
    ],
    "locatedPart": "输入电源与母线电压",
    "confirmedRootCause": "客户侧电网电压波动超范围导致欠压保护",
    "confirmMode": "custom",
    "confirmedRank": "custom",
    "verifyEvidence": "现场实测进线电压 340~460V 波动（铭牌 380V±10%），加装稳压后报警消失；同车间多台同报与设备无关",
    "verifyType": "power_on",
    "engineer": "李工",
    "createdAt": "2026-12-26 11:10",
    "feedback": {
      "status": "待分流",
      "owner": "",
      "actionType": "",
      "note": "",
      "updatedAt": "2026-12-26 11:10"
    },
    "audit": {
      "recorded": true,
      "feedbackTag": "待回流案例库"
    },
    "serviceLogs": [
      {
        "logId": "L01",
        "date": "2026-12-26",
        "engineer": "李工",
        "stage": "首次到场排查",
        "content": "现场受理「客户侧电网波动时报欠压」，上电/目检初判指向「输入电源与母线电压」，记录检测数据并拍照留档",
        "result": "待复测",
        "hours": 2.5
      },
      {
        "logId": "L02",
        "date": "2026-12-27",
        "engineer": "李工",
        "stage": "现场整改",
        "content": "协同客户完成供电 / 环境整改，复测现场条件",
        "result": "待评审",
        "hours": 4
      }
    ]
  }
];
window.SERVICE_RECORDS_SEED_VER = '35c9a91f77';
