<template>
  <div class="card goal-tracker">
    <h2 class="h2">目标追踪</h2>
    
    <div class="main-goal">
      <h3>主要目标</h3>
      <div class="main-progress">
        <div class="progress-info">
          <span class="progress-text">建立前哨站并找到宜居行星</span>
          <span class="progress-value">{{ goalStatus.mainGoalProgress }}%</span>
        </div>
        <div class="progress-bar">
          <div 
            class="progress-fill" 
            :style="{ width: goalStatus.mainGoalProgress + '%', background: '#4ecdc4' }"
          ></div>
        </div>
        <div class="sub-goal-stats">
          已完成子目标: {{ goalStatus.subGoalsCompleted }} / {{ goalStatus.totalSubGoals }}
        </div>
      </div>
    </div>

    <div class="sub-goals">
      <h3>子目标列表</h3>
      
      <div class="goals-grid">
        <div 
          class="goal-card" 
          v-for="goal in subGoals" 
          :key="goal.id"
          :class="{ completed: goal.completed }"
        >
          <div class="goal-header">
            <span class="goal-icon">{{ goal.completed ? '✅' : '🔲' }}</span>
            <span class="goal-name">{{ goal.name }}</span>
            <span class="goal-points" v-if="goal.completed">+{{ goal.points }} 分</span>
          </div>
          
          <div class="goal-description">
            {{ goal.description }}
          </div>
          
          <div class="goal-status" v-if="goal.completed">
            <span class="completed-text">已完成</span>
          </div>
        </div>
      </div>
    </div>

    <div class="score-preview">
      <h3>当前评分预估</h3>
      <div class="score-display">
        <div class="current-score">
          <span class="score-label">当前评分:</span>
          <span class="score-value">{{ estimatedScore }}</span>
        </div>
        <div class="rank-preview">
          <span class="rank-label">预估评级:</span>
          <span class="rank-value">{{ estimatedRank }}</span>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue';
import type { Personnel, Resource } from '../types';
import { useGoals } from '../composables/useGoals';

const { calculateFinalScore } = useGoals();

interface Props {
  day: number;
  techUnlocked: number;
  personnel: Personnel[];
  resources: Resource[];
  gameWon: boolean;
  subGoals: any[];
  goalStatus: any;
}

const props = defineProps<Props>();

const estimatedScore = computed(() => {
  const score = calculateFinalScore(
    props.day,
    props.techUnlocked,
    props.personnel,
    props.resources,
    props.gameWon
  );
  return score.totalScore;
});

const estimatedRank = computed(() => {
  const score = calculateFinalScore(
    props.day,
    props.techUnlocked,
    props.personnel,
    props.resources,
    props.gameWon
  );
  return score.rank;
});
</script>

<style scoped>
.goal-tracker {
  max-width: 900px;
  margin: 0 auto;
}

.main-goal {
  margin-bottom: 20px;
}

.main-goal h3 {
  margin-bottom: 15px;
}

.main-progress {
  background: rgba(255, 255, 255, 0.05);
  padding: 15px;
  border-radius: 8px;
}

.progress-info {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 10px;
}

.progress-text {
  font-size: 14px;
  font-weight: 500;
}

.progress-value {
  font-size: 16px;
  font-weight: bold;
  color: #4ecdc4;
}

.sub-goal-stats {
  text-align: center;
  font-size: 12px;
  color: rgba(255, 255, 255, 0.7);
  margin-top: 8px;
}

.sub-goals h3 {
  margin-bottom: 15px;
}

.goals-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
  gap: 15px;
}

.goal-card {
  background: rgba(255, 255, 255, 0.05);
  border: 1px solid rgba(255, 255, 255, 0.1);
  border-radius: 8px;
  padding: 15px;
  transition: all 0.3s ease;
}

.goal-card.completed {
  border-color: #4ecdc4;
  background: rgba(78, 205, 196, 0.1);
}

.goal-header {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 8px;
}

.goal-icon {
  font-size: 16px;
}

.goal-name {
  flex: 1;
  font-size: 14px;
  font-weight: bold;
}

.goal-points {
  font-size: 12px;
  color: #4ecdc4;
  background: rgba(78, 205, 196, 0.2);
  padding: 2px 6px;
  border-radius: 10px;
}

.goal-description {
  font-size: 12px;
  color: rgba(255, 255, 255, 0.8);
  line-height: 1.5;
  margin-bottom: 8px;
}

.goal-status {
  text-align: right;
}

.completed-text {
  font-size: 10px;
  color: #4ecdc4;
  background: rgba(78, 205, 196, 0.2);
  padding: 1px 4px;
  border-radius: 6px;
}

.score-preview {
  margin-top: 20px;
  padding: 15px;
  background: rgba(254, 202, 87, 0.1);
  border: 1px solid rgba(254, 202, 87, 0.3);
  border-radius: 8px;
}

.score-preview h3 {
  margin-bottom: 15px;
  color: #feca57;
}

.score-display {
  display: flex;
  justify-content: space-around;
  align-items: center;
}

.current-score, .rank-preview {
  text-align: center;
}

.score-label, .rank-label {
  display: block;
  font-size: 12px;
  color: rgba(255, 255, 255, 0.7);
  margin-bottom: 4px;
}

.score-value {
  font-size: 24px;
  font-weight: bold;
  color: #feca57;
}

.rank-value {
  font-size: 20px;
  font-weight: bold;
  color: #feca57;
}

@media (max-width: 768px) {
  .score-display {
    flex-direction: column;
    gap: 15px;
  }
}
</style>
