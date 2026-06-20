import { ref, computed } from 'vue';
import type { RandomEvent, EventType, EventOption, EventEffect } from '../types';

export function useRandomEvents() {
  const currentEvent = ref<RandomEvent | null>(null);
  const eventHistory = ref<RandomEvent[]>([]);
  const eventProbability = ref(20); // 每天发生事件的概率%

  // 事件模板
  const eventTemplates: Record<EventType, Omit<RandomEvent, 'id' | 'resolved'>> = {
    meteor: {
      type: 'meteor',
      title: '陨石撞击警报',
      description: '检测到小型陨石群正朝殖民舰飞来！需要立即采取措施保护舰体和人员。',
      options: [
        {
          id: 'evade',
          text: '启动规避机动',
          description: '消耗大量能源进行紧急规避',
          effects: {
            resourceChanges: { energy: -80 },
            moraleChange: -5
          }
        },
        {
          id: 'defend',
          text: '启动防御炮台',
          description: '集中火力摧毁陨石，但可能造成系统损坏',
          effects: {
            resourceChanges: { metal: -30, energy: -40 },
            areaEfficiency: { defense: -20 },
            moraleChange: 5
          }
        },
        {
          id: 'shield',
          text: '启动能量护盾',
          description: '全面防护但会消耗大量资源',
          effects: {
            resourceChanges: { energy: -60, metal: -20 },
            moraleChange: 0
          }
        }
      ]
    },
    alienSignal: {
      type: 'alienSignal',
      title: '未知信号检测',
      description: '接收到来自深空的未知信号，可能是外星文明发出的。',
      options: [
        {
          id: 'investigate',
          text: '深入分析信号',
          description: '消耗科研资源破解信号',
          effects: {
            resourceChanges: { energy: -30, metal: -10 },
            moraleChange: 10,
            techUnlock: true
          }
        },
        {
          id: 'respond',
          text: '发送回应信号',
          description: '尝试与信号源建立联系',
          effects: {
            resourceChanges: { energy: -50 },
            moraleChange: 15,
            techUnlock: Math.random() > 0.5
          }
        },
        {
          id: 'ignore',
          text: '忽略信号',
          description: '继续当前任务，不回应未知信号',
          effects: {
            moraleChange: -10
          }
        }
      ]
    },
    disease: {
      type: 'disease',
      title: '疾病爆发',
      description: '舰上出现不明疾病，人员开始出现不适症状。',
      options: [
        {
          id: 'quarantine',
          text: '立即隔离',
          description: '隔离患病人员，消耗医疗资源',
          effects: {
            resourceChanges: { food: -40, water: -20 },
            personnelChanges: { doctor: -1 },
            moraleChange: -15
          }
        },
        {
          id: 'research',
          text: '研究治疗方案',
          description: '投入科研力量寻找治疗方法',
          effects: {
            resourceChanges: { energy: -40, metal: -15 },
            moraleChange: -5,
            techUnlock: true
          }
        },
        {
          id: 'ignore',
          text: '顺其自然',
          description: '不采取措施，靠人体自然抵抗',
          effects: {
            personnelChanges: { engineer: -1, scientist: -1, farmer: -1 },
            moraleChange: -25
          }
        }
      ]
    },
    resourceDeposit: {
      type: 'resourceDeposit',
      title: '资源矿脉发现',
      description: '扫描到附近有丰富的资源矿脉，可以进行采集。',
      options: [
        {
          id: 'mine',
          text: '全力采集',
          description: '投入大量人员进行资源采集',
          effects: {
            resourceChanges: { metal: 150, energy: -50 },
            moraleChange: 5
          }
        },
        {
          id: 'partial',
          text: '部分采集',
          description: '适度采集，不影响正常运作',
          effects: {
            resourceChanges: { metal: 80, energy: -20 },
            moraleChange: 10
          }
        },
        {
          id: 'save',
          text: '标记位置',
          description: '记录位置，以后再采集',
          effects: {
            moraleChange: 5,
            techUnlock: true
          }
        }
      ]
    },
    mutiny: {
      type: 'mutiny',
      title: '人员哗变',
      description: '部分人员因士气过低发动哗变，威胁舰上安全。',
      options: [
        {
          id: 'suppress',
          text: '武力镇压',
          description: '动用士兵平息哗变',
          effects: {
            personnelChanges: { soldier: -1, engineer: -2 },
            moraleChange: -20
          }
        },
        {
          id: 'negotiate',
          text: '谈判解决',
          description: '满足哗变人员要求，消耗资源',
          effects: {
            resourceChanges: { food: -60, water: -40 },
            moraleChange: -5
          }
        },
        {
          id: 'compromise',
          text: '做出让步',
          description: '改善工作条件，降低工作强度',
          effects: {
            resourceChanges: { energy: -30 },
            moraleChange: 10
          }
        }
      ]
    }
  };

  // 每日检查是否生成事件
  const checkForEvent = (day: number): RandomEvent | null => {
    // 第10天开始有事件
    if (day < 10) return null;
    
    // 每天有一定概率发生事件
    const random = Math.random() * 100;
    if (random < eventProbability.value) {
      return generateRandomEvent();
    }
    
    // 特殊事件：每20天增加事件概率
    if (day % 20 === 0) {
      eventProbability.value = Math.min(50, eventProbability.value + 5);
    }
    
    return null;
  };

  // 生成随机事件
  const generateRandomEvent = (): RandomEvent => {
    const eventTypes = Object.keys(eventTemplates) as EventType[];
    const randomType = eventTypes[Math.floor(Math.random() * eventTypes.length)];
    const template = eventTemplates[randomType];
    
    const event: RandomEvent = {
      id: `event-${Date.now()}`,
      ...template,
      resolved: false
    };
    
    currentEvent.value = event;
    return event;
  };

  // 处理事件选择
  const resolveEvent = (eventId: string, optionId: string): EventEffect => {
    const event = currentEvent.value;
    if (!event || event.id !== eventId || event.resolved) {
      return {};
    }
    
    const option = event.options.find(o => o.id === optionId);
    if (!option) {
      return {};
    }
    
    event.resolved = true;
    eventHistory.value.push({ ...event });
    currentEvent.value = null;
    
    // 根据选项调整后续事件概率
    adjustEventProbability(event.type, option);
    
    return option.effects;
  };

  // 调整事件概率
  const adjustEventProbability = (eventType: EventType, option: EventOption) => {
    switch (eventType) {
      case 'meteor':
        if (option.id === 'defend') {
          eventProbability.value = Math.min(50, eventProbability.value + 3);
        }
        break;
      case 'alienSignal':
        if (option.id === 'investigate') {
          eventProbability.value = Math.min(50, eventProbability.value + 5);
        }
        break;
      case 'mutiny':
        if (option.id === 'suppress') {
          eventProbability.value = Math.min(50, eventProbability.value + 5);
        }
        break;
    }
  };

  // 跳过事件（作弊用）
  const skipEvent = () => {
    if (currentEvent.value) {
      currentEvent.value.resolved = true;
      eventHistory.value.push({ ...currentEvent.value });
      currentEvent.value = null;
    }
  };

  // 获取事件统计
  const eventStats = computed(() => {
    const stats: Partial<Record<EventType, number>> = {};
    eventHistory.value.forEach(event => {
      stats[event.type] = (stats[event.type] || 0) + 1;
    });
    return stats;
  });

  // 重置事件系统
  const resetEvents = () => {
    currentEvent.value = null;
    eventHistory.value = [];
    eventProbability.value = 20;
  };

  return {
    currentEvent,
    eventHistory,
    eventProbability,
    checkForEvent,
    generateRandomEvent,
    resolveEvent,
    skipEvent,
    eventStats,
    resetEvents
  };
}
