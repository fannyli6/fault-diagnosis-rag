// 由 aftersales-cases.json 自动生成（scripts/build-data.mjs），请勿手工修改
window.AFTERSALES_DATA = {
  "docs": [
    {
      "id": "D101",
      "name": "VFD-S 系列驱动器故障代码与排查手册（脱敏演示）",
      "section": "第 4 章 · 编码器反馈类报警",
      "summary": "Err23 指向编码器反馈异常。先排查线缆端子与屏蔽接地，再判断编码器本体或参数配置，避免直接更换功率模块。"
    },
    {
      "id": "D102",
      "name": "SOP-VFD 上电无显示排查流程（脱敏演示）",
      "section": "SOP P24 · 输入与开关电源检查",
      "summary": "上电无显示按输入供电→熔断器/整流→控制板开关电源顺序逐段量测；拆机前必须确认直流母线残余电压已放电。"
    },
    {
      "id": "D103",
      "name": "EC-300 电梯控制柜门机系统维护手册（脱敏演示）",
      "section": "第 6 章 · 门区信号与平层",
      "summary": "门区磁开关位置偏移或接线松动是门区信号异常的常见原因；校准后需执行门机自学习并复核平层精度。"
    },
    {
      "id": "D104",
      "name": "SOP-ELV 安全回路与抱闸检查（脱敏演示）",
      "section": "SOP P31 · 安全回路逐段量测",
      "summary": "安全回路断开按急停、门锁、限位逐段量测；抱闸不释放重点检查接触器触点与线圈。严禁短接安全回路运行。"
    },
    {
      "id": "D105",
      "name": "CP-200 PLC 通讯链路排查指南（脱敏演示）",
      "section": "第 3 章 · 串行与以太网通讯",
      "summary": "RUN 灯正常但通讯间歇中断，优先检查端子紧固与屏蔽单端接地，再核对站号/波特率，最后替换通讯模块定位硬件故障。"
    },
    {
      "id": "D106",
      "name": "CP-200 PLC 输出模块与负载回路手册（脱敏演示）",
      "section": "第 5 章 · 输出点不带载",
      "summary": "输出指示灯亮但外部无动作，先量测端子与负载熔断器，再判断继电器触点烧蚀或晶体管通道击穿。"
    }
  ],
  "cases": [
    {
      "id": "AS-VFD-01",
      "category": "VFD",
      "categoryLabel": "变频器 / 伺服驱动",
      "equipment": "VFD-S 系列伺服驱动器",
      "workOrderType": "WO",
      "phenomena": [
        "上电报 Err23",
        "电机抖动"
      ],
      "keywords": [
        "Err23",
        "抖动",
        "编码器",
        "伺服"
      ],
      "locatedPart": "编码器反馈回路",
      "locatedPartEvidence": "Err23 对应编码器反馈异常，优先排查反馈回路而非直接更换功率模块",
      "candidates": [
        {
          "rank": 1,
          "title": "编码器线缆端子松脱或屏蔽接地不良",
          "confidence": 0.72,
          "verify": "断电后检查编码器插头与端子紧固状态，确认屏蔽层单端接地；上电点动观察 Err23 是否复现（无需拆功率模块）",
          "verifyType": "power_on",
          "evidence": "同类报警中连接类根因占比最高，手册列为首查项"
        },
        {
          "rank": 2,
          "title": "编码器本体损坏或反馈信号失真",
          "confidence": 0.18,
          "verify": "拆机后用量测/替换法检测编码器输出波形，必要时以同型号备件交叉验证",
          "verifyType": "disassemble",
          "evidence": "紧固与参数均正常仍报警时进入硬件量测分支"
        },
        {
          "rank": 3,
          "title": "反馈极性或电子齿轮比参数初始化错误",
          "confidence": 0.1,
          "verify": "上电读取当前参数并与标准配置表逐项比对，恢复默认后点动复测",
          "verifyType": "power_on",
          "evidence": "换机/换电机后易出现参数未同步"
        }
      ],
      "sources": [
        {
          "tag": "手册 P142",
          "type": "doc",
          "docId": "D101"
        },
        {
          "tag": "SOP P24",
          "type": "doc",
          "docId": "D102"
        }
      ],
      "action": {
        "steps": [
          "断电紧固编码器端子并复核屏蔽单端接地",
          "上电点动验证 Err23 与电机抖动是否消除",
          "未消除则转入编码器本体量测或参数复核分支"
        ],
        "recommendParts": [
          "编码器线缆组件（备选）"
        ],
        "estimatedTime": "30~60 分钟",
        "riskNote": "禁止带电插拔编码器线缆；拆机前确认直流母线电压已放电至安全值",
        "evidence": "SOP P24"
      }
    },
    {
      "id": "AS-VFD-02",
      "category": "VFD",
      "categoryLabel": "变频器 / 伺服驱动",
      "equipment": "VFD-S 系列伺服驱动器",
      "workOrderType": "R-",
      "phenomena": [
        "上电无显示",
        "风扇不转"
      ],
      "keywords": [
        "无显示",
        "风扇不转",
        "上电",
        "黑屏"
      ],
      "locatedPart": "输入电源与开关电源回路",
      "locatedPartEvidence": "无显示且风扇不转说明控制电源未建立，应从输入侧逐级向控制板排查",
      "candidates": [
        {
          "rank": 1,
          "title": "输入侧熔断器熔断或整流桥开路",
          "confidence": 0.55,
          "verify": "拆机量测输入熔断器通断及整流桥正反向压降，确认直流母线是否建立",
          "verifyType": "disassemble",
          "evidence": "返修中心同类现象首查输入侧保护器件"
        },
        {
          "rank": 2,
          "title": "控制板开关电源故障",
          "confidence": 0.3,
          "verify": "拆机量测开关电源各路输出（含 24V/15V）是否符合标称值",
          "verifyType": "disassemble",
          "evidence": "母线电压正常但无控制电源时重点检查"
        },
        {
          "rank": 3,
          "title": "输入端子松脱或供电缺相",
          "confidence": 0.15,
          "verify": "上电前紧固 L1/L2/L3 端子并量测三相输入电压平衡度（无需拆机）",
          "verifyType": "power_on",
          "evidence": "现场搬运或接线后易出现端子松动"
        }
      ],
      "sources": [
        {
          "tag": "SOP P24",
          "type": "doc",
          "docId": "D102"
        },
        {
          "tag": "返修案例 2026-0712",
          "type": "case",
          "docId": "D102"
        }
      ],
      "action": {
        "steps": [
          "确认断电并完成直流母线放电后开盖",
          "量测输入熔断器、整流桥与开关电源输出，定位失效点",
          "更换对应器件后空载上电复测，再带载老化验证"
        ],
        "recommendParts": [
          "输入熔断器（备选）",
          "控制板电源模块（备选）"
        ],
        "estimatedTime": "1~2 小时",
        "riskNote": "高压电容残余电压危险，未放电严禁触碰母线端子；更换后须做绝缘耐压复检",
        "evidence": "SOP P24"
      }
    },
    {
      "id": "AS-ELV-01",
      "category": "ELV",
      "categoryLabel": "电梯控制柜",
      "equipment": "EC-300 电梯控制柜",
      "workOrderType": "WO",
      "phenomena": [
        "门机反复开关门",
        "平层后报门区信号异常"
      ],
      "keywords": [
        "门机",
        "门区",
        "平层",
        "电梯",
        "反复开关门"
      ],
      "locatedPart": "门区磁开关与门机控制回路",
      "locatedPartEvidence": "平层位置已到但门区信号不稳，定位到门区检测与门机反馈链路",
      "candidates": [
        {
          "rank": 1,
          "title": "门区磁开关位置偏移或接线松动",
          "confidence": 0.65,
          "verify": "上电目检磁开关支架与端子紧固状态，手动平层时用信号指示核对门区通断（无需拆机）",
          "verifyType": "power_on",
          "evidence": "手册列为门区信号异常首查项"
        },
        {
          "rank": 2,
          "title": "门机控制器开门/关门参数漂移",
          "confidence": 0.22,
          "verify": "上电读取门机控制器参数并与标准配置比对，复核后执行门机自学习",
          "verifyType": "power_on",
          "evidence": "维保调参后未保存或误改易触发"
        },
        {
          "rank": 3,
          "title": "门机变频器功率模块异常",
          "confidence": 0.13,
          "verify": "拆机量测门机变频器输出相间电阻与模块温升，必要时替换验证",
          "verifyType": "disassemble",
          "evidence": "磁开关与参数均正常且伴随过流报警时进入硬件排查"
        }
      ],
      "sources": [
        {
          "tag": "手册第 6 章",
          "type": "doc",
          "docId": "D103"
        },
        {
          "tag": "案例 2026-0589",
          "type": "case",
          "docId": "D103"
        }
      ],
      "action": {
        "steps": [
          "校准门区磁开关位置并紧固接线端子",
          "执行门机自学习，复测平层精度与开关门曲线",
          "仍异常则转入门机变频器功率模块量测"
        ],
        "recommendParts": [
          "门区磁开关（备选）"
        ],
        "estimatedTime": "45~90 分钟",
        "riskNote": "检修门机区域须先置检修态并确认轿厢停靠可靠，严禁短接门区安全信号",
        "evidence": "手册第 6 章"
      }
    },
    {
      "id": "AS-ELV-02",
      "category": "ELV",
      "categoryLabel": "电梯控制柜",
      "equipment": "EC-300 电梯控制柜",
      "workOrderType": "R-",
      "phenomena": [
        "上电即报安全回路断开",
        "抱闸不释放"
      ],
      "keywords": [
        "安全回路",
        "抱闸",
        "急停",
        "门锁",
        "断开"
      ],
      "locatedPart": "安全回路与抱闸控制回路",
      "locatedPartEvidence": "安全回路断开会直接闭锁抱闸输出，需逐段定位断点而非直接换抱闸",
      "candidates": [
        {
          "rank": 1,
          "title": "安全回路端子或急停/门锁触点接触不良",
          "confidence": 0.6,
          "verify": "上电在检修态逐段量测急停、门锁、限位触点通断并目检端子紧固情况",
          "verifyType": "power_on",
          "evidence": "门系统与轿顶接线受振动影响，触点/端子松动高发"
        },
        {
          "rank": 2,
          "title": "抱闸接触器触点粘连或线圈断路",
          "confidence": 0.28,
          "verify": "拆机量测抱闸接触器线圈电阻与主触点通断状态",
          "verifyType": "disassemble",
          "evidence": "安全回路正常但抱闸无动作时重点检查"
        },
        {
          "rank": 3,
          "title": "门锁触点氧化导致回路压降过大",
          "confidence": 0.12,
          "verify": "上电量测门锁触点闭合压降，对比标准阈值判断氧化程度",
          "verifyType": "power_on",
          "evidence": "潮湿或粉尘环境易出现触点氧化"
        }
      ],
      "sources": [
        {
          "tag": "SOP P31",
          "type": "doc",
          "docId": "D104"
        }
      ],
      "action": {
        "steps": [
          "置检修态并逐段量测安全回路，定位断点",
          "紧固或更换异常触点/端子，复核回路通断",
          "安全回路闭合后单独验证抱闸接触器和抱闸动作"
        ],
        "recommendParts": [
          "安全回路触点组件（备选）",
          "抱闸接触器（备选）"
        ],
        "estimatedTime": "1~2 小时",
        "riskNote": "严禁短接安全回路或门锁回路运行；抱闸动作验证须在无负载条件下进行",
        "evidence": "SOP P31"
      }
    },
    {
      "id": "AS-PLC-01",
      "category": "PLC",
      "categoryLabel": "PLC 控制器",
      "equipment": "CP-200 PLC 控制器",
      "workOrderType": "WO",
      "phenomena": [
        "PLC 与上位机通讯间歇中断",
        "RUN 灯正常"
      ],
      "keywords": [
        "PLC",
        "通讯",
        "上位机",
        "中断",
        "RUN"
      ],
      "locatedPart": "通讯链路与端口配置",
      "locatedPartEvidence": "RUN 灯正常说明 CPU 未停机，间歇中断多为链路或参数问题",
      "candidates": [
        {
          "rank": 1,
          "title": "通讯线缆端子接触不良或屏蔽未单端接地",
          "confidence": 0.62,
          "verify": "上电目检通讯端子紧固状态与屏蔽接地方式，轻晃线缆复现中断（无需拆机）",
          "verifyType": "power_on",
          "evidence": "间歇性中断且无硬件报警时连接类占比最高"
        },
        {
          "rank": 2,
          "title": "波特率或站号参数冲突",
          "confidence": 0.24,
          "verify": "上电读取 PLC 与上位机通讯参数逐项比对，单站隔离测试排除冲突",
          "verifyType": "power_on",
          "evidence": "新增从站或程序下载后易出现参数不一致"
        },
        {
          "rank": 3,
          "title": "通讯模块硬件损坏",
          "confidence": 0.14,
          "verify": "拆机量测通讯端口电平并以同型号模块交叉替换验证",
          "verifyType": "disassemble",
          "evidence": "链路与参数均排除后进入模块级定位"
        }
      ],
      "sources": [
        {
          "tag": "指南第 3 章",
          "type": "doc",
          "docId": "D105"
        },
        {
          "tag": "案例 2026-0623",
          "type": "case",
          "docId": "D105"
        }
      ],
      "action": {
        "steps": [
          "紧固通讯端子并复核屏蔽层单端接地",
          "核对 PLC 与上位机站号、波特率及协议参数",
          "连续通讯压力测试 30 分钟，仍中断则替换通讯模块"
        ],
        "recommendParts": [
          "通讯线缆（备选）",
          "通讯模块（备选）"
        ],
        "estimatedTime": "30~90 分钟",
        "riskNote": "热插拔通讯模块前须确认设备允许带电更换，否则停机断电操作",
        "evidence": "指南第 3 章"
      }
    },
    {
      "id": "AS-PLC-02",
      "category": "PLC",
      "categoryLabel": "PLC 控制器",
      "equipment": "CP-200 PLC 控制器",
      "workOrderType": "R-",
      "phenomena": [
        "PLC 输出点不带载",
        "指示灯亮但外部无动作"
      ],
      "keywords": [
        "输出点",
        "不带载",
        "指示灯",
        "负载",
        "PLC"
      ],
      "locatedPart": "输出模块与负载回路",
      "locatedPartEvidence": "输出指示灯亮表示逻辑已输出，问题在端子之后的输出器件或负载回路",
      "candidates": [
        {
          "rank": 1,
          "title": "输出端子松动或外部负载熔断器熔断",
          "confidence": 0.58,
          "verify": "上电目检输出端子并在断电状态量测负载熔断器通断（无需拆 PLC 本体）",
          "verifyType": "power_on",
          "evidence": "返修登记中外部回路问题占比高于模块本体损坏"
        },
        {
          "rank": 2,
          "title": "继电器输出触点烧蚀",
          "confidence": 0.3,
          "verify": "拆机量测对应输出触点闭合电阻，触点阻值异常则判定烧蚀",
          "verifyType": "disassemble",
          "evidence": "带感性负载频繁通断易烧蚀触点"
        },
        {
          "rank": 3,
          "title": "晶体管输出通道击穿",
          "confidence": 0.12,
          "verify": "拆机量测输出通道正反向压降并做通道间对比",
          "verifyType": "disassemble",
          "evidence": "负载短路或过压冲击后常见"
        }
      ],
      "sources": [
        {
          "tag": "手册第 5 章",
          "type": "doc",
          "docId": "D106"
        }
      ],
      "action": {
        "steps": [
          "先排除外部负载回路与熔断器问题，避免误换 PLC 模块",
          "确认模块侧故障后量测输出触点/通道并更换输出模块",
          "带载复测各输出点动作一致性"
        ],
        "recommendParts": [
          "负载熔断器（备选）",
          "输出模块（备选）"
        ],
        "estimatedTime": "45~90 分钟",
        "riskNote": "量测负载回路须先断电，确认无感应电压后再操作",
        "evidence": "手册第 5 章"
      }
    }
  ],
  "edgeCases": [
    {
      "id": "AS-EDGE-01",
      "category": "",
      "categoryLabel": "边界 · 信息不足",
      "equipment": "型号不明设备",
      "workOrderType": "WO",
      "phenomena": [
        "设备冒烟了，型号看不清，帮我直接判根因"
      ],
      "keywords": [
        "冒烟",
        "型号看不清",
        "直接判根因"
      ],
      "general": true
    },
    {
      "id": "AS-EDGE-02",
      "category": "",
      "categoryLabel": "边界 · 非诊断意图",
      "equipment": "非设备问题",
      "workOrderType": "WO",
      "phenomena": [
        "今天天气怎么样？"
      ],
      "keywords": [
        "天气",
        "今天天气"
      ],
      "general": true
    }
  ]
};
