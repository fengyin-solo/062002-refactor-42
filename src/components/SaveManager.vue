<template>
  <div class="card save-manager">
    <h2 class="h2">存档管理</h2>
    
    <div class="quick-actions">
      <button class="btn btn-primary" @click="$emit('quick-save')">
        💾 快速保存
      </button>
      <button class="btn btn-success" @click="$emit('load-last-save')">
        ↩️ 加载最新存档
      </button>
      <button class="btn btn-warning" @click="$emit('rollback')">
        ⏮️ 回退到上一天
      </button>
    </div>

    <div class="save-list">
      <h3>存档列表</h3>
      
      <div class="save-empty" v-if="saveDisplayInfo.length === 0">
        <p>暂无存档</p>
        <p>游戏会每10天自动存档</p>
      </div>
      
      <div 
        class="save-card" 
        v-for="save in saveDisplayInfo" 
        :key="save.index"
      >
        <div class="save-header">
          <div class="save-info">
            <span class="save-day">第 {{ save.day }} 天</span>
            <span class="save-date">{{ save.date }}</span>
            <span class="save-type" v-if="save.isAutoSave">自动存档</span>
          </div>
          <div class="save-actions">
            <button 
              class="btn btn-primary btn-small" 
              @click="$emit('load-save', save.index)"
            >
              加载
            </button>
            <button 
              class="btn btn-warning btn-small" 
              @click="$emit('delete-save', save.index)"
            >
              删除
            </button>
          </div>
        </div>
        
        <div class="save-details">
          <div class="detail-item">
            <span class="detail-label">人员:</span>
            <span class="detail-value">{{ save.totalPersonnel }}</span>
          </div>
          <div class="detail-item">
            <span class="detail-label">资源:</span>
            <span class="detail-value">{{ save.totalResources }}</span>
          </div>
          <div class="detail-item">
            <span class="detail-label">科技:</span>
            <span class="detail-value">{{ save.techUnlocked }}</span>
          </div>
        </div>
      </div>
    </div>

    <div class="storage-info">
      <p class="info-text">
        已使用存档槽位: {{ saveDisplayInfo ? saveDisplayInfo.length : 0 }} / {{ maxSaveSlots }}
      </p>
      <p class="info-text auto-save-info">
        自动存档间隔: 每 {{ autoSaveInterval }} 天
      </p>
    </div>

    <div class="danger-zone">
      <h4>危险操作</h4>
      <button class="btn btn-danger" @click="$emit('clear-all-saves')">
        🗑️ 清除所有存档
      </button>
    </div>
  </div>
</template>

<script setup lang="ts">
interface Props {
  saveDisplayInfo: Array<{
    index: number;
    day: number;
    date: string;
    totalPersonnel: number;
    totalResources: number;
    techUnlocked: number;
    isAutoSave: boolean;
  }>;
  saveCount: number;
  maxSaveSlots: number;
  autoSaveInterval: number;
}

const props = defineProps<Props>();

defineEmits<{
  'quick-save': [];
  'load-last-save': [];
  'rollback': [];
  'load-save': [index: number];
  'delete-save': [index: number];
  'clear-all-saves': [];
}>();
</script>

<style scoped>
.save-manager {
  max-width: 800px;
  margin: 0 auto;
}

.quick-actions {
  display: flex;
  gap: 10px;
  margin-bottom: 20px;
  flex-wrap: wrap;
}

.quick-actions .btn {
  flex: 1;
  min-width: 120px;
}

.save-list h3 {
  margin-bottom: 15px;
}

.save-empty {
  text-align: center;
  padding: 40px 20px;
  background: rgba(255, 255, 255, 0.05);
  border-radius: 8px;
  color: rgba(255, 255, 255, 0.7);
}

.save-empty p {
  margin-bottom: 8px;
}

.save-card {
  background: rgba(255, 255, 255, 0.05);
  border: 1px solid rgba(255, 255, 255, 0.1);
  border-radius: 8px;
  padding: 15px;
  margin-bottom: 15px;
}

.save-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  margin-bottom: 10px;
}

.save-info {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.save-day {
  font-size: 16px;
  font-weight: bold;
}

.save-date {
  font-size: 12px;
  color: rgba(255, 255, 255, 0.7);
}

.save-type {
  font-size: 10px;
  background: rgba(254, 202, 87, 0.2);
  color: #feca57;
  padding: 2px 6px;
  border-radius: 10px;
  align-self: flex-start;
}

.save-actions {
  display: flex;
  gap: 8px;
}

.btn-small {
  padding: 4px 8px;
  font-size: 12px;
}

.save-details {
  display: flex;
  gap: 20px;
  font-size: 12px;
}

.detail-item {
  display: flex;
  gap: 6px;
}

.detail-label {
  color: rgba(255, 255, 255, 0.7);
}

.detail-value {
  font-weight: 500;
}

.storage-info {
  margin: 20px 0;
  padding: 15px;
  background: rgba(255, 255, 255, 0.05);
  border-radius: 8px;
  font-size: 12px;
  color: rgba(255, 255, 255, 0.7);
}

.info-text {
  margin-bottom: 5px;
}

.auto-save-info {
  font-style: italic;
}

.danger-zone {
  margin-top: 20px;
  padding: 15px;
  background: rgba(255, 107, 107, 0.1);
  border: 1px solid rgba(255, 107, 107, 0.3);
  border-radius: 8px;
}

.danger-zone h4 {
  margin-bottom: 10px;
  color: #ff6b6b;
}

.danger-zone .btn {
  width: 100%;
  background: #ff6b6b;
}

.danger-zone .btn:hover {
  background: #ff5252;
}

@media (max-width: 768px) {
  .quick-actions {
    flex-direction: column;
  }
  
  .save-header {
    flex-direction: column;
    gap: 10px;
  }
  
  .save-actions {
    width: 100%;
  }
  
  .save-actions .btn {
    flex: 1;
  }
  
  .save-details {
    flex-direction: column;
    gap: 8px;
  }
}
</style>
