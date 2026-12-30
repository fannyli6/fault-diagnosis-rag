// 由 service-records-seed.json 自动生成（scripts/build-data.mjs），请勿手工修改
window.SERVICE_RECORDS_SEED = [
  {
    "workOrderNo": "WO-20261218-001",
    "workOrderType": "WO",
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
    "verifyEvidence": "断电后检查编码器插头端子紧固，屏蔽层单端接地；上电点动 Err23 消除",
    "verifyType": "power_on",
    "engineer": "李工",
    "createdAt": "2026-12-18 09:20",
    "feedback": {
      "status": "质量评审",
      "owner": "周工",
      "actionType": "批次排查",
      "note": "同批次线缆端子压接抽检",
      "updatedAt": "2026-12-19 14:05"
    },
    "audit": {
      "recorded": true,
      "feedbackTag": "待回流案例库"
    },
    "faultClass": "quality"
  },
  {
    "workOrderNo": "R-20261218-002",
    "workOrderType": "R-",
    "category": "VFD",
    "categoryLabel": "变频器",
    "phenomena": [
      "上电无显示",
      "风机不转"
    ],
    "locatedPart": "输入电源与开关电源回路",
    "confirmedRootCause": "输入侧熔断器熔断或整流桥开路",
    "confirmMode": "kb",
    "confirmedRank": 1,
    "verifyEvidence": "拆机量测输入熔断器通断与整流桥正反向压降，确认熔断器熔断",
    "verifyType": "disassemble",
    "engineer": "李工",
    "createdAt": "2026-12-18 15:40",
    "feedback": {
      "status": "待分流",
      "owner": "",
      "actionType": "",
      "note": "",
      "updatedAt": "2026-12-18 15:40"
    },
    "audit": {
      "recorded": true,
      "feedbackTag": "待回流案例库"
    },
    "faultClass": "quality"
  },
  {
    "workOrderNo": "WO-20261219-003",
    "workOrderType": "WO",
    "category": "ELV",
    "categoryLabel": "电梯控制柜",
    "phenomena": [
      "关门反复重开",
      "门机报门区异常"
    ],
    "locatedPart": "门区磁开关与门机控制回路",
    "confirmedRootCause": "门区磁开关位置偏移或接线松动",
    "confirmMode": "kb",
    "confirmedRank": 2,
    "verifyEvidence": "上电目检门区磁开关支架与接线端子，重新定位后关门恢复",
    "verifyType": "power_on",
    "engineer": "王工",
    "createdAt": "2026-12-19 10:12",
    "feedback": {
      "status": "验证关闭",
      "owner": "陈工",
      "actionType": "工艺卡补强",
      "note": "门区磁开关定位力矩写入出厂检验卡，连续 20 台无复现",
      "updatedAt": "2026-12-24 16:30"
    },
    "audit": {
      "recorded": true,
      "feedbackTag": "待回流案例库"
    },
    "faultClass": "quality"
  },
  {
    "workOrderNo": "R-20261220-004",
    "workOrderType": "R-",
    "category": "ELV",
    "categoryLabel": "电梯控制柜",
    "phenomena": [
      "安全回路断开",
      "急停无法复位"
    ],
    "locatedPart": "安全回路与抱闸控制回路",
    "confirmedRootCause": "安全回路端子或急停/门锁触点接触不良",
    "confirmMode": "kb",
    "confirmedRank": 1,
    "verifyEvidence": "拆机量测安全回路各端子导通电阻，定位门锁触点氧化",
    "verifyType": "disassemble",
    "engineer": "王工",
    "createdAt": "2026-12-20 11:05",
    "feedback": {
      "status": "产品立项",
      "owner": "赵工",
      "actionType": "设计变更",
      "note": "评估镀金触点替代方案并进入 ECN 评审",
      "updatedAt": "2026-12-22 09:45"
    },
    "audit": {
      "recorded": true,
      "feedbackTag": "待回流案例库"
    },
    "faultClass": "quality"
  },
  {
    "workOrderNo": "WO-20261221-005",
    "workOrderType": "WO",
    "category": "ELV",
    "categoryLabel": "电梯控制柜",
    "phenomena": [
      "平层不准",
      "井道信号抖动"
    ],
    "locatedPart": "井道平层感应器与平层信号输入回路",
    "confirmedRootCause": "平层感应器或隔磁板位置偏移",
    "confirmMode": "custom",
    "confirmedRank": "custom",
    "verifyEvidence": "现场复核隔磁板与感应器间隙达 14mm，超出 8~10mm 标准；校正后平层偏差恢复至 3mm 内，排除 Top3 的感应器本体故障",
    "verifyType": "power_on",
    "engineer": "李工",
    "createdAt": "2026-12-21 14:30",
    "feedback": {
      "status": "待分流",
      "owner": "",
      "actionType": "",
      "note": "",
      "updatedAt": "2026-12-21 14:30"
    },
    "audit": {
      "recorded": true,
      "feedbackTag": "待回流案例库"
    },
    "faultClass": "quality"
  },
  {
    "workOrderNo": "R-20261222-006",
    "workOrderType": "R-",
    "category": "ELV",
    "categoryLabel": "电梯控制柜",
    "phenomena": [
      "曳引变频器过热报警",
      "运行报功率故障"
    ],
    "locatedPart": "曳引变频器功率驱动回路",
    "confirmedRootCause": "功率模块 IGBT 老化或短路",
    "confirmMode": "kb",
    "confirmedRank": 1,
    "verifyEvidence": "拆机量测 IGBT 门极与集电极阻值异常，确认模块击穿",
    "verifyType": "disassemble",
    "engineer": "王工",
    "createdAt": "2026-12-22 16:10",
    "feedback": {
      "status": "质量评审",
      "owner": "周工",
      "actionType": "供应商失效分析",
      "note": "送第三方做模块失效分析并追溯批次",
      "updatedAt": "2026-12-23 10:20"
    },
    "audit": {
      "recorded": true,
      "feedbackTag": "待回流案例库"
    },
    "faultClass": "quality"
  },
  {
    "workOrderNo": "WO-20261223-007",
    "workOrderType": "WO",
    "category": "PLC",
    "categoryLabel": "PLC",
    "phenomena": [
      "PLC 通讯中断",
      "上位机读不到从站"
    ],
    "locatedPart": "通讯链路与端口配置",
    "confirmedRootCause": "通讯线缆端子接触不良或屏蔽未单端接地",
    "confirmMode": "kb",
    "confirmedRank": 1,
    "verifyEvidence": "上电检查通讯端子并改为屏蔽单端接地，通讯恢复无丢包",
    "verifyType": "power_on",
    "engineer": "李工",
    "createdAt": "2026-12-23 08:55",
    "feedback": {
      "status": "产品立项",
      "owner": "赵工",
      "actionType": "指导书修订",
      "note": "补充屏蔽单端接地示意图与现场自检表",
      "updatedAt": "2026-12-25 11:15"
    },
    "audit": {
      "recorded": true,
      "feedbackTag": "待回流案例库"
    },
    "faultClass": "quality"
  },
  {
    "workOrderNo": "R-20261224-008",
    "workOrderType": "R-",
    "category": "PLC",
    "categoryLabel": "PLC",
    "phenomena": [
      "现场 Err23 伴随编码器抖动",
      "复测线缆合格仍报警"
    ],
    "locatedPart": "编码器反馈回路",
    "confirmedRootCause": "编码器线缆端子松脱或屏蔽接地不良",
    "confirmMode": "custom",
    "confirmedRank": "custom",
    "verifyEvidence": "拆机量测编码器插座第 4 脚接触电阻 3.2Ω（标准 <0.5Ω），更换插座线束后 Err23 消除；非手册列举的三类根因",
    "verifyType": "disassemble",
    "engineer": "李工",
    "createdAt": "2026-12-24 13:25",
    "feedback": {
      "status": "待分流",
      "owner": "",
      "actionType": "",
      "note": "",
      "updatedAt": "2026-12-24 13:25"
    },
    "audit": {
      "recorded": true,
      "feedbackTag": "待回流案例库"
    },
    "faultClass": "quality"
  },
  {
    "workOrderNo": "WO-20261225-009",
    "workOrderType": "WO",
    "faultClass": "wear",
    "category": "ELV",
    "categoryLabel": "电梯控制柜",
    "phenomena": [
      "抱闸制动距离变长",
      "运行时有金属摩擦声"
    ],
    "locatedPart": "抱闸制动器摩擦副",
    "confirmedRootCause": "抱闸闸皮达到磨损极限（耗材寿命）",
    "confirmMode": "kb",
    "confirmedRank": 1,
    "verifyEvidence": "拆机量测闸皮厚度 1.1mm（更换线 2.0mm），更换闸皮后制动力矩测试合格",
    "verifyType": "disassemble",
    "engineer": "王工",
    "createdAt": "2026-12-25 09:40",
    "feedback": {
      "status": "维保策略",
      "owner": "陈工",
      "actionType": "维保计划更新",
      "note": "闸皮更换周期由 18 个月调整为 12 个月并纳入年检清单",
      "updatedAt": "2026-12-26 10:00"
    },
    "audit": {
      "recorded": true,
      "feedbackTag": "待回流案例库"
    }
  },
  {
    "workOrderNo": "R-20261226-010",
    "workOrderType": "R-",
    "faultClass": "wear",
    "category": "VFD",
    "categoryLabel": "变频器",
    "phenomena": [
      "连续运行 2 小时后报过热",
      "停机冷却后可恢复"
    ],
    "locatedPart": "冷却风扇与散热风道",
    "confirmedRootCause": "冷却风扇到寿 / 积灰导致风量不足",
    "confirmMode": "kb",
    "confirmedRank": 2,
    "verifyEvidence": "上电目检风扇转速明显下降且风道积灰，清理并更换风扇后满载运行 4 小时不报警",
    "verifyType": "power_on",
    "engineer": "李工",
    "createdAt": "2026-12-26 14:15",
    "feedback": {
      "status": "待分流",
      "owner": "",
      "actionType": "",
      "note": "",
      "updatedAt": "2026-12-26 14:15"
    },
    "audit": {
      "recorded": true,
      "feedbackTag": "待回流案例库"
    }
  },
  {
    "workOrderNo": "WO-20261227-011",
    "workOrderType": "WO",
    "faultClass": "operation",
    "category": "VFD",
    "categoryLabel": "变频器",
    "phenomena": [
      "客户自行改线后上电即跳闸",
      "空开一合就跳"
    ],
    "locatedPart": "输入侧接线与主回路",
    "confirmedRootCause": "客户输入电缆 U 相与接地错接（非产品缺陷）",
    "confirmMode": "custom",
    "confirmedRank": "custom",
    "verifyEvidence": "现场核查客户自行改接的输入电缆，发现 U 相与接地错接，按标识恢复后上电正常；主回路器件检测无异常",
    "verifyType": "power_on",
    "engineer": "李工",
    "createdAt": "2026-12-27 11:20",
    "feedback": {
      "status": "服务告知",
      "owner": "王工",
      "actionType": "客户告知",
      "note": "已向客户交付接线标识核对说明并现场重新接线",
      "updatedAt": "2026-12-28 14:20"
    },
    "audit": {
      "recorded": true,
      "feedbackTag": "待回流案例库"
    }
  },
  {
    "workOrderNo": "WO-20261228-012",
    "workOrderType": "WO",
    "faultClass": "environment",
    "category": "PLC",
    "categoryLabel": "PLC",
    "phenomena": [
      "雨天频发通信中断重启",
      "柜内可见明显粉尘"
    ],
    "locatedPart": "控制柜供电与散热环境",
    "confirmedRootCause": "现场粉尘大、柜内温升偏高导致电源模块保护性重启（非产品故障）",
    "confirmMode": "kb",
    "confirmedRank": 1,
    "verifyEvidence": "实测柜内温度 52℃、滤网大量堵塞；清理滤网并加装排风扇后连续运行 72 小时无重启",
    "verifyType": "power_on",
    "engineer": "王工",
    "createdAt": "2026-12-28 16:05",
    "feedback": {
      "status": "现场整改",
      "owner": "陈工",
      "actionType": "现场整改告知",
      "note": "已出具客户环境整改告知：加装防尘滤网每月清理、机柜加装排风扇",
      "updatedAt": "2026-12-29 11:30"
    },
    "audit": {
      "recorded": true,
      "feedbackTag": "待回流案例库"
    }
  }
];
