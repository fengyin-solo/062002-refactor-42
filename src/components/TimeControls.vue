<template>
  <div class="card time-controls">
    <div class="time-display">
      <div class="day-counter">{{ formattedTime }}</div>
      <div class="game-status" v-if="!gameOver && !gameWon">
        <span class="status-text">{{ isPaused ? '已暂停' : '运行中' }}</span>
        <span class="speed-indicator">{{ speedLabel }}</span>
      </div>
      <div class="game-status game-over" v-else-if="gameOver">
        <span class="status-text">游戏结束</span>
      </div>
      <div class="game-status game-won" v-else-if="gameWon">
        <span class="status-text">游戏胜利！</span>
      </div>
    </div>

    <div class="control-buttons">
      <button 
        class="btn btn-primary play-pause-btn" 
        @click="togglePause"
        :disabled="gameOver || gameWon"
      >
        <span class="btn-icon">{{ isPaused ? '▶' : '⏸' }}</span>
        {{ isPaused ? '开始' : '暂停' }}
      </button>
      
      <div class="speed-buttons">
        <button 
          class="btn speed-btn" 
          :class="{ active: speed === 1 }"
          @click="setSpeed(1)"
          :disabled="isPaused || gameOver || gameWon"
        >
          1x
        </button>
        <button 
          class="btn speed-btn" 
          :class="{ active: speed === 5 }"
          @click="setSpeed(5)"
          :disabled="isPaused || gameOver || gameWon"
        >
          5x
        </button>
        <button 
          class="btn speed-btn" 
          :class="{ active: speed === 10 }"
          @click="setSpeed(10)"
          :disabled="isPaused || gameOver || gameWon"
        >
          10x
        </button>
      </div>

      <button 
        class="btn btn-warning advance-btn" 
        @click="advanceDay"
        :disabled="!isPaused || gameOver || gameWon"
      >
        ⏭ 推进一天
      </button>
    </div>

    <div class="progress-tracker" v-if="!gameOver && !gameWon">
      <label>任务进度</label>
      <div class="progress-bar">
        <div 
          class="progress-fill" 
          :style="{ width: (day / 100 * 100) + '%', background: '#4ecdc4' }"
        ></div>
      </div>
      <div class="progress-text">
        剩余天数: {{ 100 - day }} / 100
      </div>
    </div>

    <div class="tech-status">
      <div class="tech-item">
        <span class="tech-icon">🔬</span>
        <span class="tech-text">已解锁科技: {{ techUnlocked }}</span>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import type { TimeSpeed } from '../types';

interface Props {
  day: number;
  isPaused: boolean;
  speed: TimeSpeed;
  gameOver: boolean;
  gameWon: boolean;
  techUnlocked: number;
  formattedTime: string;
  speedLabel: string;
}

const props = defineProps<Props>();

const emit = defineEmits<{
  'toggle-pause': [];
  'set-speed': [speed: TimeSpeed];
  'advance-day': [];
}>();

const togglePause = () => {
  emit('toggle-pause');
};

const setSpeed = (speed: TimeSpeed) => {
  emit('set-speed', speed);
};

const advanceDay = () => {
  emit('advance-day');
};
</script>

<style scoped>
.time-controls {
  padding: 20px;
}

.time-display {
  text-align: center;
  margin-bottom: 20px;
}

.day-counter {
  font-size: 32px;
  font-weight: bold;
  margin-bottom: 10px;
}

.game-status {
  display: flex;
  justify-content: center;
  align-items: center;
  gap: 10px;
  font-size: 14px;
}

.game-status.game-over {
  color: #ff6b6b;
}

.game-status.game-won {
  color: #4ecdc4;
}

.status-text {
  background: rgba(255, 255, 255, 0.1);
  padding: 4px 12px;
  border-radius: 12px;
}

.speed-indicator {
  font-weight: bold;
  color: #4ecdc4;
}

.control-buttons {
  display: flex;
  flex-direction: column;
  gap: 15px;
  margin-bottom: 20px;
}

.play-pause-btn {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  font-size: 16px;
  padding: 12px;
}

.btn-icon {
  font-size: 18px;
}

.speed-buttons {
  display: flex;
  gap: 8px;
}

.speed-btn {
  flex: 1;
  background: rgba(255, 255, 255, 0.1);
  color: rgba(255, 255, 255, 0.8);
}

.speed-btn.active {
  background: var(--primary-color);
  color: white;
}

.advance-btn {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
}

.progress-tracker {
  margin-bottom: 20px;
}

.progress-tracker label {
  display: block;
  font-size: 14px;
  color: rgba(255, 255, 255, 0.7);
  margin-bottom: 8px;
  text-align: center;
}

.progress-text {
  text-align: center;
  font-size: 12px;
  color: rgba(255, 255, 255, 0.7);
  margin-top: 5px;
}

.tech-status {
  text-align: center;
  padding: 10px;
  background: rgba(255, 255, 255, 0.05);
  border-radius: 8px;
}

.tech-item {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  font-size: 14px;
}

.tech-icon {
  font-size: 18px;
}

@media (min-width: 768px) {
  .control-buttons {
    flex-direction: row;
    align-items: center;
  }
  
  .play-pause-btn {
    flex: 0 0 auto;
  }
  
  .speed-buttons {
    flex: 1;
    justify-content: center;
  }
  
  .advance-btn {
    flex: 0 0 auto;
  }
}
</style>
