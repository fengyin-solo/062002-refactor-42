<template>
  <div class="game-result-overlay" v-if="visible">
    <div class="game-result-modal">
      <div class="modal-header">
        <h2 class="h2" :class="{ victory: gameWon, defeat: !gameWon }">
          {{ gameWon ? '🎉 游戏胜利！' : '💀 游戏结束' }}
        </h2>
      </div>
      
      <div class="modal-body">
        <div class="result-summary">
          <div class="summary-item">
            <span class="summary-label">生存天数:</span>
            <span class="summary-value">{{ day }} 天</span>
          </div>
          <div class="summary-item">
            <span class="summary-label">存活人数:</span>
            <span class="summary-value">{{ personnelCount }} 人</span>
          </div>
          <div class="summary-item">
            <span class="summary-label">解锁科技:</span>
            <span class="summary-value">{{ techUnlocked }} 项</span>
          </div>
          <div class="summary-item">
            <span class="summary-label">资源结余:</span>
            <span class="summary-value">{{ totalResources }} 单位</span>
          </div>
        </div>

        <div class="final-score">
          <h3>最终评分</h3>
          <div class="score-display">
            <span class="score-number">{{ finalScore.totalScore }}</span>
            <span class="score-rank" :class="finalScore.rank.toLowerCase()">
              {{ finalScore.rank }}
            </span>
          </div>
        </div>

        <div class="score-breakdown">
          <h4>评分详情</h4>
          <div class="breakdown-items">
            <div class="breakdown-item">
              <span class="item-label">生存天数:</span>
              <span class="item-value">{{ finalScore.breakdown.daysSurvived }} 分</span>
            </div>
            <div class="breakdown-item">
              <span class="item-label">人员存活:</span>
              <span class="item-value">{{ finalScore.breakdown.personnel }} 分</span>
            </div>
            <div class="breakdown-item">
              <span class="item-label">科技解锁:</span>
              <span class="item-value">{{ finalScore.breakdown.technology }} 分</span>
            </div>
            <div class="breakdown-item">
              <span class="item-label">资源结余:</span>
              <span class="item-value">{{ finalScore.breakdown.resources }} 分</span>
            </div>
            <div class="breakdown-item">
              <span class="item-label">子目标完成:</span>
              <span class="item-value">{{ finalScore.breakdown.subGoals }} 分</span>
            </div>
            <div class="breakdown-item" v-if="finalScore.breakdown.bonus > 0">
              <span class="item-label">胜利奖励:</span>
              <span class="item-value positive">{{ finalScore.breakdown.bonus }} 分</span>
            </div>
            <div class="breakdown-item" v-if="finalScore.breakdown.penalty > 0">
              <span class="item-label">人员损失惩罚:</span>
              <span class="item-value negative">-{{ finalScore.breakdown.penalty }} 分</span>
            </div>
          </div>
        </div>

        <div class="result-message" :class="{ victory: gameWon, defeat: !gameWon }">
          <p v-if="gameWon">
            恭喜你成功在100天内建立了前哨站并找到了宜居行星！
            你的殖民舰船员们将在新家园开始新的生活。
          </p>
          <p v-else>
            很遗憾，你的殖民任务失败了。
            资源耗尽或人员损失过重导致无法继续航行。
          </p>
        </div>
      </div>

      <div class="modal-footer">
        <button class="btn btn-primary" @click="$emit('restart')">
          重新开始
        </button>
        <button class="btn btn-secondary" @click="$emit('back-to-menu')">
          返回主菜单
        </button>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue';
import type { Personnel, Resource } from '../types';

interface Props {
  visible: boolean;
  day: number;
  techUnlocked: number;
  personnel: Personnel[];
  resources: Resource[];
  gameWon: boolean;
  finalScore: any;
}

const props = defineProps<Props>();

defineEmits<{
  'restart': [];
  'back-to-menu': [];
}>();

const personnelCount = computed(() => props.personnel.length);

const totalResources = computed(() => {
  return props.resources.reduce((sum: number, r: Resource) => sum + r.amount, 0);
});
</script>

<style scoped>
.game-result-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.9);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 2000;
  padding: 20px;
}

.game-result-modal {
  background: linear-gradient(135deg, #1a1a2e 0%, #16213e 100%);
  border: 2px solid rgba(255, 255, 255, 0.2);
  border-radius: 12px;
  max-width: 600px;
  width: 100%;
  max-height: 90vh;
  overflow-y: auto;
  backdrop-filter: blur(10px);
}

.modal-header {
  padding: 20px;
  text-align: center;
  border-bottom: 1px solid rgba(255, 255, 255, 0.1);
}

.modal-header h2 {
  margin: 0;
}

.modal-header h2.victory {
  color: #4ecdc4;
}

.modal-header h2.defeat {
  color: #ff6b6b;
}

.modal-body {
  padding: 20px;
}

.result-summary {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 15px;
  margin-bottom: 20px;
  padding: 15px;
  background: rgba(255, 255, 255, 0.05);
  border-radius: 8px;
}

.summary-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  font-size: 14px;
}

.summary-label {
  color: rgba(255, 255, 255, 0.7);
}

.summary-value {
  font-weight: bold;
}

.final-score {
  text-align: center;
  margin-bottom: 20px;
  padding: 20px;
  background: rgba(254, 202, 87, 0.1);
  border: 1px solid rgba(254, 202, 87, 0.3);
  border-radius: 8px;
}

.final-score h3 {
  margin-bottom: 15px;
  color: #feca57;
}

.score-display {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 10px;
}

.score-number {
  font-size: 48px;
  font-weight: bold;
  color: #feca57;
}

.score-rank {
  font-size: 32px;
  font-weight: bold;
  padding: 8px 20px;
  border-radius: 20px;
}

.score-rank.s {
  background: rgba(255, 107, 107, 0.2);
  color: #ff6b6b;
}

.score-rank.a {
  background: rgba(255, 193, 7, 0.2);
  color: #ffc107;
}

.score-rank.b {
  background: rgba(78, 205, 196, 0.2);
  color: #4ecdc4;
}

.score-rank.c {
  background: rgba(40, 167, 69, 0.2);
  color: #28a745;
}

.score-rank.d {
  background: rgba(108, 117, 125, 0.2);
  color: #6c757d;
}

.score-rank.f {
  background: rgba(220, 53, 69, 0.2);
  color: #dc3545;
}

.score-breakdown h4 {
  margin-bottom: 15px;
  color: rgba(255, 255, 255, 0.9);
}

.breakdown-items {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.breakdown-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 8px 12px;
  background: rgba(255, 255, 255, 0.05);
  border-radius: 6px;
  font-size: 14px;
}

.item-label {
  color: rgba(255, 255, 255, 0.7);
}

.item-value {
  font-weight: 500;
}

.item-value.positive {
  color: #4ecdc4;
}

.item-value.negative {
  color: #ff6b6b;
}

.result-message {
  margin: 20px 0;
  padding: 15px;
  border-radius: 8px;
  text-align: center;
  line-height: 1.6;
}

.result-message.victory {
  background: rgba(78, 205, 196, 0.1);
  border: 1px solid rgba(78, 205, 196, 0.3);
  color: #4ecdc4;
}

.result-message.defeat {
  background: rgba(255, 107, 107, 0.1);
  border: 1px solid rgba(255, 107, 107, 0.3);
  color: #ff6b6b;
}

.modal-footer {
  display: flex;
  gap: 10px;
  padding: 20px;
  border-top: 1px solid rgba(255, 255, 255, 0.1);
}

.modal-footer .btn {
  flex: 1;
}

.btn-secondary {
  background: rgba(255, 255, 255, 0.2);
  color: white;
}

.btn-secondary:hover {
  background: rgba(255, 255, 255, 0.3);
}

@media (max-width: 768px) {
  .game-result-overlay {
    padding: 10px;
  }
  
  .result-summary {
    grid-template-columns: 1fr;
  }
}
</style>
