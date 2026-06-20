<template>
  <div class="card">
    <h2 class="h2">区域管理</h2>
    
    <div class="areas-grid">
      <div 
        class="area-card" 
        v-for="area in areas" 
        :key="area.type"
        :class="{ 'not-operational': !area.isOperational }"
      >
        <div class="area-header">
          <span class="area-icon">{{ areaIcons[area.type] }}</span>
          <span class="area-name">{{ area.name }}</span>
          <span 
            class="status-badge" 
            :class="{ operational: area.isOperational, damaged: !area.isOperational }"
          >
            {{ area.isOperational ? '运行中' : '已损坏' }}
          </span>
        </div>
        
        <div class="area-status">
          <div class="efficiency">
            <label>效率</label>
            <div class="progress-bar">
              <div 
                class="progress-fill" 
                :style="{ width: area.efficiency + '%', background: area.isOperational ? '#4ecdc4' : '#ff6b6b' }"
              ></div>
            </div>
            <span class="efficiency-value">{{ area.efficiency }}%</span>
          </div>
          
          <div class="failure-chance">
            <label>故障几率</label>
            <span class="value">{{ area.failureChance }}%</span>
          </div>
          
          <div class="personnel-assigned">
            <label>已分配人员</label>
            <span class="value">{{ area.assignedPersonnel }}</span>
          </div>
        </div>

        <div class="production-preview">
          <h4>产量预览</h4>
          <div class="production-items">
            <div 
              class="production-item" 
              v-for="(value, type) in calculateProduction(area)" 
              :key="type"
              v-if="value !== 0"
            >
              <span class="resource-type">{{ resourceLabels[type as keyof typeof resourceLabels] }}</span>
              <span class="resource-amount" :class="{ positive: value > 0, negative: value < 0 }">
                {{ value > 0 ? '+' : '' }}{{ value }}
              </span>
            </div>
          </div>
        </div>

        <div class="area-actions">
          <button 
            class="btn btn-primary" 
            @click="$emit('assign-personnel', area.type)"
            :disabled="!area.isOperational"
          >
            分配人员
          </button>
          <button 
            class="btn btn-warning" 
            @click="$emit('repair-area', area.type)"
            :disabled="area.isOperational"
          >
            立即维修
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import type { Area, AreaType, ResourceType } from '../types';
import { useAreas } from '../composables/useAreas';

const { calculateAreaProduction } = useAreas();

interface Props {
  areas: Area[];
}

defineProps<Props>();

defineEmits<{
  'assign-personnel': [areaType: AreaType];
  'repair-area': [areaType: AreaType];
}>();

const areaIcons: Record<AreaType, string> = {
  engine: '🚀',
  lab: '🔬',
  greenhouse: '🌱',
  waterCycle: '💧',
  defense: '🛡️'
};

const resourceLabels: Record<ResourceType, string> = {
  energy: '能源',
  food: '食物',
  metal: '金属',
  water: '水',
  oxygen: '氧气'
};

const calculateProduction = (area: Area) => {
  if (!area.isOperational) return {};
  return calculateAreaProduction(area);
};
</script>

<style scoped>
.areas-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
  gap: 20px;
}

.area-card {
  background: rgba(255, 255, 255, 0.05);
  border: 1px solid rgba(255, 255, 255, 0.1);
  border-radius: 8px;
  padding: 15px;
  transition: all 0.3s ease;
}

.area-card.not-operational {
  border-color: #ff6b6b;
  background: rgba(255, 107, 107, 0.1);
}

.area-header {
  display: flex;
  align-items: center;
  gap: 10px;
  margin-bottom: 15px;
}

.area-icon {
  font-size: 28px;
}

.area-name {
  font-size: 18px;
  font-weight: bold;
  flex: 1;
}

.status-badge {
  font-size: 12px;
  padding: 4px 8px;
  border-radius: 12px;
  font-weight: 500;
}

.status-badge.operational {
  background: rgba(78, 205, 196, 0.2);
  color: #4ecdc4;
}

.status-badge.damaged {
  background: rgba(255, 107, 107, 0.2);
  color: #ff6b6b;
}

.area-status {
  margin-bottom: 15px;
}

.efficiency {
  margin-bottom: 10px;
}

.efficiency label {
  display: block;
  font-size: 12px;
  color: rgba(255, 255, 255, 0.7);
  margin-bottom: 5px;
}

.efficiency-value {
  font-size: 14px;
  font-weight: bold;
  float: right;
  margin-top: -25px;
}

.failure-chance, .personnel-assigned {
  display: flex;
  justify-content: space-between;
  align-items: center;
  font-size: 12px;
  margin-bottom: 5px;
}

.failure-chance label, .personnel-assigned label {
  color: rgba(255, 255, 255, 0.7);
}

.production-preview {
  margin-bottom: 15px;
  padding: 10px;
  background: rgba(255, 255, 255, 0.05);
  border-radius: 6px;
}

.production-preview h4 {
  font-size: 14px;
  margin-bottom: 8px;
}

.production-items {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.production-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  font-size: 12px;
}

.resource-type {
  color: rgba(255, 255, 255, 0.7);
}

.resource-amount {
  font-weight: 500;
}

.resource-amount.positive {
  color: #4ecdc4;
}

.resource-amount.negative {
  color: #ff6b6b;
}

.area-actions {
  display: flex;
  gap: 8px;
}

.area-actions .btn {
  flex: 1;
  font-size: 12px;
  padding: 6px;
}
</style>
