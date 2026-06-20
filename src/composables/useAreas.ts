import { ref, computed } from 'vue';
import type { Area, AreaType, ResourceType, Personnel } from '../types';

export function useAreas() {
  const areas = ref<Area[]>([]);

  // 初始化区域
  const initAreas = () => {
    areas.value = [
      {
        type: 'engine',
        name: '引擎室',
        isOperational: true,
        efficiency: 85,
        failureChance: 10,
        assignedPersonnel: 2,
        baseProduction: {
          energy: 25,
          food: 0,
          metal: -5,
          water: -3,
          oxygen: -2
        }
      },
      {
        type: 'lab',
        name: '实验室',
        isOperational: true,
        efficiency: 90,
        failureChance: 15,
        assignedPersonnel: 2,
        baseProduction: {
          energy: -8,
          food: 0,
          metal: -2,
          water: -2,
          oxygen: -1
        }
      },
      {
        type: 'greenhouse',
        name: '温室',
        isOperational: true,
        efficiency: 80,
        failureChance: 8,
        assignedPersonnel: 2,
        baseProduction: {
          energy: -5,
          food: 15,
          metal: -1,
          water: -8,
          oxygen: 5
        }
      },
      {
        type: 'waterCycle',
        name: '水循环系统',
        isOperational: true,
        efficiency: 95,
        failureChance: 5,
        assignedPersonnel: 1,
        baseProduction: {
          energy: -3,
          food: 0,
          metal: -1,
          water: 20,
          oxygen: 3
        }
      },
      {
        type: 'defense',
        name: '防御炮台',
        isOperational: true,
        efficiency: 75,
        failureChance: 20,
        assignedPersonnel: 1,
        baseProduction: {
          energy: -10,
          food: 0,
          metal: -4,
          water: -2,
          oxygen: -1
        }
      }
    ];
  };

  // 获取特定区域
  const getArea = (type: AreaType) => {
    return areas.value.find(a => a.type === type) || areas.value[0];
  };

  // 计算区域实际产量
  const calculateAreaProduction = (area: Area) => {
    if (!area.isOperational) return {};
    
    const production: Partial<Record<ResourceType, number>> = {};
    const efficiencyFactor = area.efficiency / 100;
    const personnelFactor = 1 + (area.assignedPersonnel * 0.1);
    
    Object.entries(area.baseProduction).forEach(([type, amount]) => {
      production[type as ResourceType] = Math.round(amount * efficiencyFactor * personnelFactor);
    });
    
    return production;
  };

  // 获取所有区域的总产量
  const getTotalProduction = computed(() => {
    const total: Partial<Record<ResourceType, number>> = {
      energy: 0,
      food: 0,
      metal: 0,
      water: 0,
      oxygen: 0
    };

    areas.value.forEach(area => {
      if (area.isOperational) {
        const production = calculateAreaProduction(area);
        Object.entries(production).forEach(([type, amount]) => {
          total[type as ResourceType]! += amount || 0;
        });
      }
    });

    return total;
  });

  // 分配人员到区域
  const assignPersonnelToArea = (areaType: AreaType, count: number, personnel: Personnel[]) => {
    const area = areas.value.find(a => a.type === areaType);
    if (!area) return;

    const availablePersonnel = personnel.filter(p => !p.isStriking && p.assignedArea !== areaType);
    const canAssign = Math.min(count, availablePersonnel.length);
    
    area.assignedPersonnel = Math.max(0, area.assignedPersonnel + canAssign);
    area.efficiency = Math.min(100, area.efficiency + canAssign * 5);
  };

  // 维修区域
  const repairArea = (areaType: AreaType, personnel: Personnel[]) => {
    const area = areas.value.find(a => a.type === areaType);
    if (!area || area.isOperational) return;

    const engineers = personnel.filter(p => p.type === 'engineer' && !p.isStriking);
    if (engineers.length === 0) return;

    // 维修需要工程师
    const repairProgress = engineers.length * 20;
    area.efficiency = Math.min(100, area.efficiency + repairProgress);
    
    if (area.efficiency >= 30) {
      area.isOperational = true;
      area.failureChance = Math.max(5, area.failureChance - 10);
    }
  };

  // 每日区域检查
  const updateDailyAreas = () => {
    areas.value.forEach(area => {
      // 运行中的区域可能故障
      if (area.isOperational) {
        const random = Math.random() * 100;
        if (random < area.failureChance) {
          area.efficiency = Math.max(0, area.efficiency - Math.random() * 30 - area.assignedPersonnel * 2);
          
          if (area.efficiency <= 0) {
            area.isOperational = false;
            area.failureChance = Math.min(50, area.failureChance + 15);
          }
        } else {
          // 正常运行提升效率
          area.efficiency = Math.min(100, area.efficiency + 1);
          area.failureChance = Math.max(5, area.failureChance - 0.5);
        }
      } else {
        // 故障区域恶化
        area.efficiency = Math.max(0, area.efficiency - 5);
        area.failureChance = Math.min(50, area.failureChance + 2);
      }
    });
  };

  // 计算区域效率对人员的需求
  const calculateNeededPersonnel = (area: Area) => {
    const baseNeed = 1;
    const efficiencyNeed = Math.max(0, Math.ceil((100 - area.efficiency) / 20));
    return baseNeed + efficiencyNeed;
  };

  // 重置区域
  const resetAreas = () => {
    initAreas();
  };

  return {
    areas,
    initAreas,
    getArea,
    calculateAreaProduction,
    getTotalProduction,
    assignPersonnelToArea,
    repairArea,
    updateDailyAreas,
    calculateNeededPersonnel,
    resetAreas
  };
}
