import { ref, computed } from 'vue';
import type { Resource, ResourceType } from '../types';

export function useResources() {
  const resources = ref<Resource[]>([]);

  // 初始化资源
  const initResources = () => {
    resources.value = [
      {
        type: 'energy',
        amount: 500,
        maxAmount: 1000,
        production: 20,
        consumption: 15
      },
      {
        type: 'food',
        amount: 300,
        maxAmount: 800,
        production: 10,
        consumption: 8
      },
      {
        type: 'metal',
        amount: 200,
        maxAmount: 600,
        production: 5,
        consumption: 3
      },
      {
        type: 'water',
        amount: 400,
        maxAmount: 900,
        production: 15,
        consumption: 10
      },
      {
        type: 'oxygen',
        amount: 350,
        maxAmount: 700,
        production: 12,
        consumption: 9
      }
    ];
  };

  // 获取特定资源
  const getResource = (type: ResourceType) => {
    return resources.value.find(r => r.type === type) || { type, amount: 0, maxAmount: 0, production: 0, consumption: 0 };
  };

  // 获取资源总量
  const getTotalResources = computed(() => {
    return resources.value.reduce((sum, r) => sum + r.amount, 0);
  });

  // 检查资源是否足够
  const hasEnoughResources = (required: Partial<Record<ResourceType, number>>) => {
    return Object.entries(required).every(([type, amount]) => {
      const resource = getResource(type as ResourceType);
      return resource.amount >= amount;
    });
  };

  // 消耗资源
  const consumeResources = (costs: Partial<Record<ResourceType, number>>) => {
    Object.entries(costs).forEach(([type, amount]) => {
      const resource = resources.value.find(r => r.type === type);
      if (resource) {
        resource.amount = Math.max(0, resource.amount - amount);
      }
    });
  };

  // 添加资源
  const addResources = (gains: Partial<Record<ResourceType, number>>) => {
    Object.entries(gains).forEach(([type, amount]) => {
      const resource = resources.value.find(r => r.type === type);
      if (resource) {
        resource.amount = Math.min(resource.maxAmount, resource.amount + amount);
      }
    });
  };

  // 更新资源生产
  const updateProduction = (type: ResourceType, production: number) => {
    const resource = resources.value.find(r => r.type === type);
    if (resource) {
      resource.production = production;
    }
  };

  // 每日资源更新
  const updateDailyResources = () => {
    resources.value.forEach(resource => {
      // 计算净产量
      const netProduction = resource.production - resource.consumption;
      resource.amount = Math.max(0, Math.min(resource.maxAmount, resource.amount + netProduction));
    });
  };

  // 检查游戏是否结束（资源耗尽）
  const checkGameOver = computed(() => {
    return resources.value.some(r => r.amount <= 0 && r.consumption > 0);
  });

  // 获取资源状态文本
  const getResourceStatus = computed(() => {
    return resources.value.map(r => {
      const status = r.amount <= r.maxAmount * 0.1 ? 'danger' : 
                    r.amount <= r.maxAmount * 0.3 ? 'warning' : 'normal';
      return {
        ...r,
        status
      };
    });
  });

  // 重置资源
  const resetResources = () => {
    initResources();
  };

  return {
    resources,
    initResources,
    getResource,
    getTotalResources,
    hasEnoughResources,
    consumeResources,
    addResources,
    updateProduction,
    updateDailyResources,
    checkGameOver,
    getResourceStatus,
    resetResources
  };
}
