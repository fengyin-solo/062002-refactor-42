<template>
  <div class="event-modal-overlay" v-if="event" @click.self="$emit('close')">
    <div class="event-modal">
      <div class="modal-header">
        <div class="event-icon">{{ getEventIcon(event.type) }}</div>
        <h2 class="h2">{{ event.title }}</h2>
        <button class="close-btn" @click="$emit('close')">×</button>
      </div>
      
      <div class="modal-body">
        <div class="event-description">
          {{ event.description }}
        </div>
        
        <div class="event-options">
          <h3>可用选项</h3>
          <div 
            class="option-card" 
            v-for="option in event.options" 
            :key="option.id"
            @click="$emit('select-option', option.id)"
          >
            <div class="option-header">
              <span class="option-text">{{ option.text }}</span>
            </div>
            <div class="option-description">
              {{ option.description }}
            </div>
            <div class="option-effects">
              <div class="effect-preview" v-if="option.effects.resourceChanges">
                <div class="effect-label">资源变化:</div>
                <div class="effect-details">
                  <span 
                    class="resource-change" 
                    v-for="(value, type) in option.effects.resourceChanges"
                    :key="type"
                  >
                    {{ resourceLabels[type as keyof typeof resourceLabels] }}: 
                    <span :class="{ positive: value > 0, negative: value < 0 }">
                      {{ value > 0 ? '+' : '' }}{{ value }}
                    </span>
                  </span>
                </div>
              </div>
              
              <div class="effect-preview" v-if="option.effects.personnelChanges">
                <div class="effect-label">人员变化:</div>
                <div class="effect-details">
                  <span 
                    class="personnel-change" 
                    v-for="(value, type) in option.effects.personnelChanges"
                    :key="type"
                  >
                    {{ personnelLabels[type as keyof typeof personnelLabels] }}: 
                    <span :class="{ negative: value < 0 }">
                      {{ value > 0 ? '+' : '' }}{{ value }}
                    </span>
                  </span>
                </div>
              </div>
              
              <div class="effect-preview" v-if="option.effects.moraleChange !== undefined">
                <div class="effect-label">士气变化:</div>
                <div class="effect-details">
                  <span class="morale-change" :class="{ positive: option.effects.moraleChange > 0, negative: option.effects.moraleChange < 0 }">
                    {{ option.effects.moraleChange > 0 ? '+' : '' }}{{ option.effects.moraleChange }}
                  </span>
                </div>
              </div>
              
              <div class="effect-preview" v-if="option.effects.techUnlock">
                <div class="effect-label">科技解锁:</div>
                <div class="effect-details">
                  <span class="tech-unlock">是</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import type { RandomEvent, EventType } from '../types';

interface Props {
  event: RandomEvent | null;
}

const props = defineProps<Props>();

defineEmits<{
  'close': [];
  'select-option': [optionId: string];
}>();

const resourceLabels: Record<string, string> = {
  energy: '能源',
  food: '食物',
  metal: '金属',
  water: '水',
  oxygen: '氧气'
};

const personnelLabels: Record<string, string> = {
  engineer: '工程师',
  scientist: '科学家',
  doctor: '医生',
  farmer: '农民',
  soldier: '士兵'
};

const getEventIcon = (type: EventType): string => {
  const icons: Record<EventType, string> = {
    meteor: '☄️',
    alienSignal: '🛸',
    disease: '🦠',
    resourceDeposit: '💎',
    mutiny: '⚔️'
  };
  return icons[type] || '⚠️';
};
</script>

<style scoped>
.event-modal-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.8);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1000;
  padding: 20px;
}

.event-modal {
  background: linear-gradient(135deg, #1a1a2e 0%, #16213e 100%);
  border: 1px solid rgba(255, 255, 255, 0.2);
  border-radius: 12px;
  max-width: 600px;
  width: 100%;
  max-height: 80vh;
  overflow-y: auto;
  backdrop-filter: blur(10px);
}

.modal-header {
  display: flex;
  align-items: center;
  gap: 15px;
  padding: 20px;
  border-bottom: 1px solid rgba(255, 255, 255, 0.1);
  position: relative;
}

.event-icon {
  font-size: 36px;
}

.modal-header h2 {
  flex: 1;
  margin: 0;
}

.close-btn {
  background: none;
  border: none;
  color: rgba(255, 255, 255, 0.7);
  font-size: 24px;
  cursor: pointer;
  padding: 0;
  width: 30px;
  height: 30px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.close-btn:hover {
  color: white;
}

.modal-body {
  padding: 20px;
}

.event-description {
  font-size: 16px;
  line-height: 1.6;
  margin-bottom: 20px;
  padding: 15px;
  background: rgba(255, 255, 255, 0.05);
  border-radius: 8px;
}

.event-options h3 {
  margin-bottom: 15px;
  font-size: 18px;
}

.option-card {
  background: rgba(255, 255, 255, 0.05);
  border: 1px solid rgba(255, 255, 255, 0.1);
  border-radius: 8px;
  padding: 15px;
  margin-bottom: 15px;
  cursor: pointer;
  transition: all 0.3s ease;
}

.option-card:hover {
  border-color: #4ecdc4;
  background: rgba(78, 205, 196, 0.1);
  transform: translateY(-2px);
}

.option-header {
  margin-bottom: 8px;
}

.option-text {
  font-size: 16px;
  font-weight: bold;
}

.option-description {
  font-size: 14px;
  color: rgba(255, 255, 255, 0.8);
  margin-bottom: 12px;
  line-height: 1.5;
}

.option-effects {
  font-size: 12px;
}

.effect-preview {
  margin-bottom: 8px;
}

.effect-label {
  color: rgba(255, 255, 255, 0.6);
  margin-bottom: 4px;
}

.effect-details {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.resource-change, .personnel-change, .morale-change, .tech-unlock {
  background: rgba(255, 255, 255, 0.1);
  padding: 2px 6px;
  border-radius: 4px;
}

.resource-change.positive, .morale-change.positive {
  color: #4ecdc4;
  background: rgba(78, 205, 196, 0.2);
}

.resource-change.negative, .personnel-change.negative, .morale-change.negative {
  color: #ff6b6b;
  background: rgba(255, 107, 107, 0.2);
}

.tech-unlock {
  color: #feca57;
  background: rgba(254, 202, 87, 0.2);
}

@media (max-width: 768px) {
  .event-modal-overlay {
    padding: 10px;
  }
  
  .event-modal {
    max-height: 90vh;
  }
  
  .modal-header {
    padding: 15px;
  }
  
  .modal-body {
    padding: 15px;
  }
}
</style>
