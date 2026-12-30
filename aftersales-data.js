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
    },
    {
      "id": "D107",
      "name": "SOP-ELV 抱闸与平层制动检查（脱敏演示）",
      "section": "SOP P34 · 抱闸反馈与平层精度",
      "summary": "抱闸反馈异常须区分触点/信号线与机械制动间隙；平层超差优先核对平层感应器与感应板位置，再查编码器反馈与输入点硬件。"
    },
    {
      "id": "D108",
      "name": "EC-300 电梯驱动与功率模块检修手册（脱敏演示）",
      "section": "第 8 章 · 过流与功率模块量测",
      "summary": "运行中过流跳停先分机械负载与电气参数，再量测 IGBT 模块、制动电阻与电机绝缘；严禁未放电直接触碰直流母线。"
    },
    {
      "id": "D109",
      "name": "EC-300 控制电源与通讯链路排查 SOP（脱敏演示）",
      "section": "SOP P38 · 24V 电源与串行总线",
      "summary": "主控板无 24V 输出先查输入熔断器与开关电源模块；通讯中断按端子紧固、屏蔽单端接地、站号/波特率顺序排查，最后定位通讯接口硬件。"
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
      },
      "alarmGroup": "驱动器通用"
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
      },
      "alarmGroup": "驱动器通用"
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
      },
      "alarmGroup": "门系统"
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
      },
      "alarmGroup": "安全回路"
    },
    {
      "id": "AS-ELV-03",
      "category": "ELV",
      "categoryLabel": "电梯控制柜",
      "alarmGroup": "门系统",
      "equipment": "EC-300 电梯控制柜",
      "workOrderType": "WO",
      "phenomena": [
        "关门受阻后反复重开",
        "门机报过流报警"
      ],
      "keywords": [
        "关门受阻",
        "反复重开",
        "门机过流",
        "过流报警",
        "阻力"
      ],
      "locatedPart": "门机机械传动与电流检测回路",
      "locatedPartEvidence": "关门过程出现堵转与过流，应先排除机械卡阻与力矩参数，再进入门机功率硬件排查",
      "candidates": [
        {
          "rank": 1,
          "title": "门导轨异物或滑块卡阻导致关门阻力过大",
          "confidence": 0.45,
          "verify": "上电置检修态手动推拉门扇，目检导轨异物、滑块磨损与联动钢丝绳张紧（无需拆机）",
          "verifyType": "power_on",
          "evidence": "门机过流报警首查机械负载"
        },
        {
          "rank": 2,
          "title": "门机关门力矩/电流限制参数设置偏低",
          "confidence": 0.3,
          "verify": "上电读取门机控制器关门力矩与过流阈值，与标准配置比对后复核参数",
          "verifyType": "power_on",
          "evidence": "维保调参或参数丢失易导致误报过流"
        },
        {
          "rank": 3,
          "title": "门机电机绕组绝缘下降或功率模块异常",
          "confidence": 0.25,
          "verify": "拆机量测门机电机绕组绝缘电阻与功率模块输出相间电阻",
          "verifyType": "disassemble",
          "evidence": "机械与参数均正常且持续过流时进入硬件量测"
        }
      ],
      "sources": [
        {
          "tag": "手册第 6 章",
          "type": "doc",
          "docId": "D103"
        },
        {
          "tag": "案例 2026-0612",
          "type": "case",
          "docId": "D103"
        }
      ],
      "action": {
        "steps": [
          "清除门导轨异物并校正滑块与门扇垂直度",
          "核对并恢复门机力矩/过流参数，执行开关门自学习",
          "仍报过流则量测门机电机绝缘与功率模块，必要时更换"
        ],
        "recommendParts": [
          "门机滑块（备选）",
          "门机控制器（备选）"
        ],
        "estimatedTime": "1~2 小时",
        "riskNote": "检修门机须置检修态并确认轿厢停靠可靠，严禁短接门机安全信号",
        "evidence": "手册第 6 章"
      }
    },
    {
      "id": "AS-ELV-04",
      "category": "ELV",
      "categoryLabel": "电梯控制柜",
      "alarmGroup": "抱闸与曳引",
      "equipment": "EC-300 电梯控制柜",
      "workOrderType": "R-",
      "phenomena": [
        "抱闸反馈开关异常",
        "平层后偶发溜车"
      ],
      "keywords": [
        "抱闸反馈",
        "反馈开关",
        "溜车",
        "制动瓦",
        "抱闸间隙"
      ],
      "locatedPart": "抱闸机械制动与反馈回路",
      "locatedPartEvidence": "反馈异常与平层溜车并存，须同时核对电气反馈链路与机械制动力，不能只换反馈开关",
      "candidates": [
        {
          "rank": 1,
          "title": "抱闸反馈触点接触不良或反馈线松脱",
          "confidence": 0.5,
          "verify": "上电在检修态目检反馈开关安装与端子紧固，量测抱闸吸合/释放时的反馈通断",
          "verifyType": "power_on",
          "evidence": "振动导致反馈触点与端子松动高发"
        },
        {
          "rank": 2,
          "title": "抱闸间隙过大或制动瓦磨损导致制动力不足",
          "confidence": 0.3,
          "verify": "拆机量测抱闸间隙、制动瓦厚度与弹簧预紧，按标准值调整并做空载制动验证",
          "verifyType": "disassemble",
          "evidence": "平层溜车指向机械制动力衰减"
        },
        {
          "rank": 3,
          "title": "抱闸反馈输入点或继电器硬件损坏",
          "confidence": 0.2,
          "verify": "拆机量测抱闸继电器线圈电阻与主控板反馈输入点电平",
          "verifyType": "disassemble",
          "evidence": "外部接线与机械间隙正常时排查输入硬件"
        }
      ],
      "sources": [
        {
          "tag": "SOP P34",
          "type": "doc",
          "docId": "D107"
        },
        {
          "tag": "返修案例 2026-0741",
          "type": "case",
          "docId": "D107"
        }
      ],
      "action": {
        "steps": [
          "置检修态紧固反馈开关与端子，核对吸合/释放反馈时序",
          "拆检抱闸间隙与制动瓦磨损，按手册调整并复核制动力",
          "空载验证无溜车后再恢复正常运行"
        ],
        "recommendParts": [
          "抱闸反馈开关（备选）",
          "制动瓦组件（备选）"
        ],
        "estimatedTime": "2~3 小时",
        "riskNote": "抱闸调整与制动验证必须在无负载条件下进行，严禁屏蔽抱闸反馈运行",
        "evidence": "SOP P34"
      }
    },
    {
      "id": "AS-ELV-05",
      "category": "ELV",
      "categoryLabel": "电梯控制柜",
      "alarmGroup": "平层与井道信号",
      "equipment": "EC-300 电梯控制柜",
      "workOrderType": "WO",
      "phenomena": [
        "平层精度超差",
        "平层后频繁再平层动作"
      ],
      "keywords": [
        "平层精度",
        "平层超差",
        "再平层",
        "感应板",
        "感应器"
      ],
      "locatedPart": "井道平层感应器与平层信号输入回路",
      "locatedPartEvidence": "反复再平层说明平层位置判据不稳，优先核对井道感应器与感应板，再查反馈与输入点",
      "candidates": [
        {
          "rank": 1,
          "title": "平层感应器或隔磁板位置偏移",
          "confidence": 0.55,
          "verify": "上电置检修态目检感应器支架与隔磁板相对位置，用信号指示核对平层触发点（无需拆机）",
          "verifyType": "power_on",
          "evidence": "井道振动或维保后移位高发"
        },
        {
          "rank": 2,
          "title": "曳引机编码器反馈信号抖动",
          "confidence": 0.25,
          "verify": "上电读取编码器脉冲与转速反馈曲线，检查编码器线缆屏蔽与端子压接",
          "verifyType": "power_on",
          "evidence": "反馈抖动会造成平层计算偏差"
        },
        {
          "rank": 3,
          "title": "平层输入点或计数板硬件异常",
          "confidence": 0.2,
          "verify": "拆机量测平层输入点电平与计数板供电，必要时替换验证",
          "verifyType": "disassemble",
          "evidence": "感应器与反馈均正常时排查输入硬件"
        }
      ],
      "sources": [
        {
          "tag": "SOP P34",
          "type": "doc",
          "docId": "D107"
        },
        {
          "tag": "手册第 6 章",
          "type": "doc",
          "docId": "D103"
        }
      ],
      "action": {
        "steps": [
          "校正平层感应器与隔磁板位置并紧固支架",
          "复核编码器反馈与线缆屏蔽，必要时重做平层自学习",
          "复测平层精度，仍超差则量测平层输入点与计数板"
        ],
        "recommendParts": [
          "平层感应器（备选）",
          "隔磁板支架（备选）"
        ],
        "estimatedTime": "1~2 小时",
        "riskNote": "井道作业须置检修态并确认轿厢可靠停靠，严禁在运行时调整感应器支架",
        "evidence": "SOP P34"
      }
    },
    {
      "id": "AS-ELV-06",
      "category": "ELV",
      "categoryLabel": "电梯控制柜",
      "alarmGroup": "驱动与功率",
      "equipment": "EC-300 电梯控制柜",
      "workOrderType": "R-",
      "phenomena": [
        "运行中报变频器过流跳停",
        "复位后再次跳停"
      ],
      "keywords": [
        "变频器过流",
        "过流跳停",
        "复位后跳停",
        "IGBT",
        "制动电阻"
      ],
      "locatedPart": "曳引变频器功率驱动回路",
      "locatedPartEvidence": "反复过流跳停须区分负载/参数与功率硬件，返修台按上电参数→拆机量测顺序收敛",
      "candidates": [
        {
          "rank": 1,
          "title": "功率模块 IGBT 老化或短路",
          "confidence": 0.5,
          "verify": "拆机量测 IGBT 模块三相输出对地阻值与驱动波形，必要时离线测试",
          "verifyType": "disassemble",
          "evidence": "复位即跳停且伴随模块温升异常时优先怀疑"
        },
        {
          "rank": 2,
          "title": "制动电阻开路或选型偏小导致母线过压连带过流",
          "confidence": 0.3,
          "verify": "拆机量测制动电阻阻值与制动单元导通状态，核对功率与阻值选型",
          "verifyType": "disassemble",
          "evidence": "减速段跳停与制动回路强相关"
        },
        {
          "rank": 3,
          "title": "速度环参数整定不当引起转矩冲击",
          "confidence": 0.2,
          "verify": "上电读取变频器速度环比例/积分与加减速时间，对照标准整定值复核",
          "verifyType": "power_on",
          "evidence": "更换驱动板或参数恢复后易出现"
        }
      ],
      "sources": [
        {
          "tag": "手册第 8 章",
          "type": "doc",
          "docId": "D108"
        }
      ],
      "action": {
        "steps": [
          "上电核对速度环参数与加减速曲线，排除参数冲击",
          "拆机量测制动电阻与制动单元，核对选型",
          "量测 IGBT 模块阻值并做离线测试，异常则更换功率模块"
        ],
        "recommendParts": [
          "功率模块（备选）",
          "制动电阻（备选）"
        ],
        "estimatedTime": "2~4 小时",
        "riskNote": "高压母线电容残余电压危险，未放电严禁触碰母线端子；更换后须做绝缘耐压复检",
        "evidence": "手册第 8 章"
      }
    },
    {
      "id": "AS-ELV-07",
      "category": "ELV",
      "categoryLabel": "电梯控制柜",
      "alarmGroup": "电源与通讯",
      "equipment": "EC-300 电梯控制柜",
      "workOrderType": "WO",
      "phenomena": [
        "主控板与门机控制器通讯中断",
        "间歇报通讯故障"
      ],
      "keywords": [
        "通讯中断",
        "通讯故障",
        "主控板通讯",
        "门机控制器通讯",
        "屏蔽接地"
      ],
      "locatedPart": "控制通讯总线与门机控制器接口",
      "locatedPartEvidence": "间歇性通讯中断多为链路与干扰问题，先紧固与接地，再核对参数，最后定位接口硬件",
      "candidates": [
        {
          "rank": 1,
          "title": "通讯端子松动或屏蔽层双端接地引入干扰",
          "confidence": 0.55,
          "verify": "上电目检通讯端子压接与屏蔽层单端接地状态，轻晃线缆观察故障是否复现（无需拆机）",
          "verifyType": "power_on",
          "evidence": "间歇中断且无规律多为接触与干扰"
        },
        {
          "rank": 2,
          "title": "站号或通讯波特率参数不一致",
          "confidence": 0.25,
          "verify": "上电分别读取主控板与门机控制器站号、波特率与校验位，逐项比对",
          "verifyType": "power_on",
          "evidence": "更换门机控制器或参数重置后易发生"
        },
        {
          "rank": 3,
          "title": "门机控制器通讯接口芯片或电源损坏",
          "confidence": 0.2,
          "verify": "拆机量测通讯接口供电与收发电平，替换门机板交叉验证",
          "verifyType": "disassemble",
          "evidence": "链路与参数均正常时定位硬件"
        }
      ],
      "sources": [
        {
          "tag": "SOP P38",
          "type": "doc",
          "docId": "D109"
        }
      ],
      "action": {
        "steps": [
          "紧固通讯端子并整改屏蔽层为单端接地",
          "核对主控板与门机控制器站号/波特率/校验位参数",
          "交叉替换验证门机控制器通讯接口硬件"
        ],
        "recommendParts": [
          "通讯线缆组件（备选）",
          "门机控制板（备选）"
        ],
        "estimatedTime": "1~2 小时",
        "riskNote": "检修通讯线缆须断电操作，严禁带电插拔通讯端子或短接 24V 与信号线",
        "evidence": "SOP P38"
      }
    },
    {
      "id": "AS-ELV-08",
      "category": "ELV",
      "categoryLabel": "电梯控制柜",
      "alarmGroup": "电源与通讯",
      "equipment": "EC-300 电梯控制柜",
      "workOrderType": "R-",
      "phenomena": [
        "上电主控板无显示",
        "无 24V 控制电源输出"
      ],
      "keywords": [
        "主控板无显示",
        "无24V",
        "24V输出",
        "开关电源",
        "输入熔断器"
      ],
      "locatedPart": "控制电源输入与 24V 开关电源回路",
      "locatedPartEvidence": "无 24V 输出时从输入侧逐级向开关电源与主控板供电入口排查",
      "candidates": [
        {
          "rank": 1,
          "title": "输入熔断器熔断或断路器未合到位",
          "confidence": 0.5,
          "verify": "上电目检输入断路器与熔断器状态，量测开关电源输入端电压（无需拆机）",
          "verifyType": "power_on",
          "evidence": "上电无输出首查输入侧保护器件"
        },
        {
          "rank": 2,
          "title": "24V 开关电源模块无输出",
          "confidence": 0.35,
          "verify": "拆机离线量测开关电源模块输入端与 24V 输出端，核对铭牌额定功率",
          "verifyType": "disassemble",
          "evidence": "输入正常但无 24V 输出时定位模块"
        },
        {
          "rank": 3,
          "title": "主控板 24V 入口端子松动或局部短路",
          "confidence": 0.15,
          "verify": "上电目检主控板供电端子紧固状态，断电后量测 24V 对地阻值排除短路",
          "verifyType": "power_on",
          "evidence": "端子松动或后级短路会拉低母线"
        }
      ],
      "sources": [
        {
          "tag": "SOP P38",
          "type": "doc",
          "docId": "D109"
        },
        {
          "tag": "返修案例 2026-0803",
          "type": "case",
          "docId": "D109"
        }
      ],
      "action": {
        "steps": [
          "检查输入断路器与熔断器，恢复输入电压",
          "量测开关电源模块 24V 输出，异常则更换同规格模块",
          "检查主控板供电端子与 24V 对地阻值，排除短路后上电复测"
        ],
        "recommendParts": [
          "24V 开关电源模块（备选）",
          "输入熔断器（备选）"
        ],
        "estimatedTime": "1~2 小时",
        "riskNote": "上电前须确认 24V 回路无对地短路；严禁以大容量熔断器替代原规格保护器件",
        "evidence": "SOP P38"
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
      },
      "alarmGroup": "PLC 通用"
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
      },
      "alarmGroup": "PLC 通用"
    }
  ],
  "edgeCases": [
    {
      "id": "AS-EDGE-01",
      "category": "",
      "categoryLabel": "边界 · 信息不足",
      "equipment": "型号不明设备",
      "workOrderType": "",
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
      "workOrderType": "",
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
