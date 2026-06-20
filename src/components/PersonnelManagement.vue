<template>
  <div class="card">
    <h2 class="h2">人员管理</h2>
    
    <div class="personnel-summary">
      <div class="summary-grid">
        <div class="summary-item" v-for="(count, type) in personnelCount" :key="type">
          <div class="count">{{ count }}</div>
          <div class="type">{{ typeLabels[type as keyof typeof typeLabels] }}</div>
        </div>
      </div>
    </div>

    <div class="personnel-list">
      <h3 class="h3">人员详情</h3>
      <div class="personnel-grid">
        <div 
          class="personnel-card" 
          v-for="p in personnel" 
          :key="p.id"
          :class="{ striking: p.isStriking, working: p.isWorking }"
        >
          <div class="personnel-header">
            <span class="name">{{ p.name }}</span>
            <span class="role">{{ typeLabels[p.type] }}</span>
          </div>
          
          <div class="personnel-stats">
            <div class="stat">
              <label>疲劳度</label>
              <div class="progress-bar">
                <div 
                  class="progress-fill" 
                  :style="{ width: p.fatigue + '%', background: getFatigueColor(p.fatigue) }"
                ></div>
              </div>
              <span class="stat-value">{{ p.fatigue }}%</span>
            </div>
            
            <div class="stat">
              <label>士气</label>
              <div class="progress-bar">
                <div 
                  class="progress-fill" 
                  :style="{ width: p.morale + '%', background: getMoraleColor(p.morale) }"
                ></div>
              </div>
              <span class="stat-value">{{ p.morale }}%</span>
            </div>
          </div>

          <div class="personnel-actions">
            <span class="status" v-if="p.isStriking">
              ⚠️ 罢工中
            </span>
            <span class="status" v-else-if="p.isWorking">
              🛠️ 工作中
            </span>
            <span class="status" v-else>
              🛌 休息中
            </span>
            
            <div class="assignment" v-if="p.assignedArea">
              分配到: {{ areaLabels[p.assignedArea] }}
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue';
import type { Personnel, PersonnelType, AreaType } from '../types';

interface Props {
  personnel: Personnel[];
}

const props = defineProps<Props>();

const typeLabels: Record<PersonnelType, string> = {
  engineer: '工程师',
  scientist: '科学家',
  doctor: '医生',
  farmer: '农民',
  soldier: '士兵'
};

const areaLabels: Record<AreaType, string> = {
  engine: '引擎室',
  lab: '实验室',
  greenhouse: '温室',
  waterCycle: '水循环系统',
  defense: '防御炮台'
};

const personnelCount = computed(() => {
  const counts: Partial<Record<PersonnelType, number>> = {};
  props.personnel.forEach(p => {
    counts[p.type] = (counts[p.type] || 0) + 1;
  });
  return counts;
});

const getFatigueColor = (fatigue: number): string => {
  if (fatigue < 30) return '#4ecdc4';
  if (fatigue < 60) return '#feca57';
  return '#ff6b6b';
};

const getMoraleColor = (morale: number): string => {
  if (morale > 70) return '#4ecdc4';
  if (morale > 40) return '#feca57';
  return '#ff6b6b';
};
</script>

<style scoped>
.personnel-summary {
  margin-bottom: 20px;
}

.summary-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(120px, 1fr));
  gap: 15px;
}

.summary-item {
  text-align: center;
  padding: 15px;
  background: rgba(255, 255, 255, 0.05);
  border-radius: 8px;
}

.summary-item .count {
  font-size: 32px;
  font-weight: bold;
  color: #4ecdc4;
  margin-bottom: 5px;
}

.summary-item .type {
  font-size: 14px;
  color: rgba(255, 255, 255, 0.7);
}

.personnel-list {
  margin-top: 20px;
}

.personnel-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
  gap: 15px;
  max-height: 600px;
  overflow-y: auto;
  padding-right: 10px;
}

.personnel-card {
  background: rgba(255, 255, 255, 0.05);
  border: 1px solid rgba(255, 255, 255, 0.1);
  border-radius: 8px;
  padding: 15px;
  transition: all 0.3s ease;
}

.personnel-card.striking {
  border-color: #ff6b6b;
  background: rgba(255, 107, 107, 0.1);
}

.personnel-card.working {
  border-color: #4ecdc4;
}

.personnel-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 10px;
}

.personnel-header .name {
  font-size: 16px;
  font-weight: bold;
}

.personnel-header .role {
  font-size: 12px;
  background: rgba(255, 255, 255, 0.1);
  padding: 2px 8px;
  border-radius: 12px;
}

.personnel-stats {
  margin-bottom: 15px;
}

.stat {
  margin-bottom: 10px;
}

.stat label {
  display: block;
  font-size: 12px;
  color: rgba(255, 255, 255, 0.7);
  margin-bottom: 5px;
}

.stat-value {
  font-size: 12px;
  color: rgba(255, 255, 255, 0.7);
  float: right;
  margin-top: -20px;
}

.personnel-actions {
  font-size: 12px;
}

.status {
  display: inline-block;
  margin-bottom: 5px;
}

.assignment {
  color: rgba(255, 255, 255, 0.7);
}

.personnel-grid::-webkit-scrollbar {
  width: 6px;
}

.personnel-grid::-webkit-scrollbar-track {
  background: rgba(255, 255, 255, 0.05);
  border-radius: 3px;
}

.personnel-grid::-webkit-scrollbar-thumb {
  background: rgba(255, 255, 255, 0.2);
  border-radius: 3px;
}

.personnel-grid::-webkit-scrollbar-thumb:hover {
  background: rgba(255, 255, 255, 0.3);
}
</style>
