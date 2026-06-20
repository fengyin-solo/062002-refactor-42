<template>
  <div class="card">
    <h2 class="h2">资源管理</h2>
    
    <div class="resources-grid">
      <div 
        class="resource-card" 
        v-for="resource in resourceStatus" 
        :key="resource.type"
        :class="resource.status"
      >
        <div class="resource-header">
          <span class="resource-icon">{{ resourceIcons[resource.type] }}</span>
          <span class="resource-name">{{ resourceLabels[resource.type] }}</span>
        </div>
        
        <div class="resource-stats">
          <div class="amount-info">
            <span class="current">{{ resource.amount }}</span>
            <span class="max">/ {{ resource.maxAmount }}</span>
          </div>
          
          <div class="progress-bar">
            <div 
              class="progress-fill" 
              :style="{ width: (resource.amount / resource.maxAmount * 100) + '%', background: getResourceColor(resource.type) }"
            ></div>
          </div>
          
          <div class="production-info">
            <span class="production" :class="{ positive: resource.production > resource.consumption, negative: resource.production < resource.consumption }">
              {{ resource.production > resource.consumption ? '+' : '' }}{{ resource.production - resource.consumption }} / 天
            </span>
          </div>
        </div>
        
        <div class="resource-details">
          <div class="detail-row">
            <span class="label">生产:</span>
            <span class="value">{{ resource.production }}</span>
          </div>
          <div class="detail-row">
            <span class="label">消耗:</span>
            <span class="value">{{ resource.consumption }}</span>
          </div>
        </div>
      </div>
    </div>

    <div v-if="criticalResources.length > 0" class="critical-alert">
      <div class="alert-header">
        ⚠️ 资源警告
      </div>
      <div class="alert-content">
        <span v-for="resource in criticalResources" :key="resource.type">
          {{ resourceLabels[resource.type] }} 资源不足！
        </span>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue';
import type { Resource, ResourceType } from '../types';

interface Props {
  resources: Resource[];
}

const props = defineProps<Props>();

const resourceLabels: Record<ResourceType, string> = {
  energy: '能源',
  food: '食物',
  metal: '金属',
  water: '水',
  oxygen: '氧气'
};

const resourceIcons: Record<ResourceType, string> = {
  energy: '⚡',
  food: '🍎',
  metal: '🔧',
  water: '💧',
  oxygen: '🌬️'
};

const resourceColors: Record<ResourceType, string> = {
  energy: '#ffd700',
  food: '#32cd32',
  metal: '#c0c0c0',
  water: '#1e90ff',
  oxygen: '#4ecdc4'
};

const resourceStatus = computed(() => {
  return props.resources.map(r => {
    const percentage = (r.amount / r.maxAmount) * 100;
    let status: 'normal' | 'warning' | 'danger' = 'normal';
    
    if (percentage <= 10) {
      status = 'danger';
    } else if (percentage <= 30) {
      status = 'warning';
    }
    
    return {
      ...r,
      status,
      percentage
    };
  });
});

const criticalResources = computed(() => {
  return resourceStatus.value.filter(r => r.status === 'danger');
});

const getResourceColor = (type: ResourceType) => {
  return resourceColors[type];
};
</script>

<style scoped>
.resources-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 15px;
  margin-bottom: 20px;
}

.resource-card {
  background: rgba(255, 255, 255, 0.05);
  border: 1px solid rgba(255, 255, 255, 0.1);
  border-radius: 8px;
  padding: 15px;
  transition: all 0.3s ease;
}

.resource-card.warning {
  border-color: #feca57;
  background: rgba(254, 202, 87, 0.1);
}

.resource-card.danger {
  border-color: #ff6b6b;
  background: rgba(255, 107, 107, 0.1);
}

.resource-header {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 10px;
}

.resource-icon {
  font-size: 24px;
}

.resource-name {
  font-size: 16px;
  font-weight: bold;
}

.resource-stats {
  margin-bottom: 15px;
}

.amount-info {
  display: flex;
  align-items: baseline;
  gap: 8px;
  margin-bottom: 8px;
}

.current {
  font-size: 24px;
  font-weight: bold;
}

.max {
  font-size: 14px;
  color: rgba(255, 255, 255, 0.6);
}

.production-info {
  margin-top: 8px;
}

.production {
  font-size: 12px;
  padding: 2px 6px;
  border-radius: 4px;
  background: rgba(255, 255, 255, 0.1);
}

.production.positive {
  color: #4ecdc4;
  background: rgba(78, 205, 196, 0.2);
}

.production.negative {
  color: #ff6b6b;
  background: rgba(255, 107, 107, 0.2);
}

.resource-details {
  font-size: 12px;
}

.detail-row {
  display: flex;
  justify-content: space-between;
  margin-bottom: 4px;
}

.label {
  color: rgba(255, 255, 255, 0.6);
}

.value {
  font-weight: 500;
}

.critical-alert {
  background: rgba(255, 107, 107, 0.15);
  border: 1px solid #ff6b6b;
  border-radius: 8px;
  padding: 15px;
}

.alert-header {
  font-weight: bold;
  color: #ff6b6b;
  margin-bottom: 8px;
}

.alert-content {
  display: flex;
  flex-direction: column;
  gap: 4px;
  color: #ff6b6b;
  font-size: 14px;
}
</style>
