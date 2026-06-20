<template>
  <div id="app">
    <header class="app-header">
      <h1 class="app-title">🌌 星际殖民模拟器</h1>
      <p class="app-subtitle">带领你的船员在太空中建立新家园</p>
    </header>

    <main class="app-main">
      <!-- 时间控制 -->
      <TimeControls
        :day="day"
        :is-paused="isPaused"
        :speed="speed"
        :game-over="gameOver"
        :game-won="gameWon"
        :tech-unlocked="techUnlocked"
        :formatted-time="formattedTime"
        :speed-label="speedLabel"
        @toggle-pause="togglePause"
        @set-speed="setSpeed"
        @advance-day="advanceDay"
      />

      <!-- 主要内容区域 -->
      <div class="main-content">
        <!-- 资源管理 -->
        <ResourceManagement :resources="resources" />

        <!-- 区域管理 -->
        <AreaManagement
          :areas="areas"
          @assign-personnel="showAssignPersonnelDialog"
          @repair-area="repairArea"
        />

        <!-- 人员管理 -->
        <PersonnelManagement :personnel="personnel" />

        <!-- 目标追踪 -->
        <GoalTracker
          :day="day"
          :tech-unlocked="techUnlocked"
          :personnel="personnel"
          :resources="resources"
          :game-won="gameWon"
          :sub-goals="subGoals"
          :goal-status="goalStatus"
        />

        <!-- 存档管理 -->
        <SaveManager
          :save-display-info="saveDisplayInfo"
          :save-count="saveCount"
          :max-save-slots="10"
          :auto-save-interval="10"
          @quick-save="quickSave"
          @load-last-save="loadLastSave"
          @rollback="rollbackToLastDay"
          @load-save="loadSave"
          @delete-save="deleteSave"
          @clear-all-saves="clearAllSaves"
        />
      </div>
    </main>

    <!-- 事件模态框 -->
    <EventModal
      :event="currentEvent"
      @close="closeEvent"
      @select-option="selectEventOption"
    />

    <!-- 游戏结果模态框 -->
    <GameResult
      :visible="gameOver || gameWon"
      :day="day"
      :tech-unlocked="techUnlocked"
      :personnel="personnel"
      :resources="resources"
      :game-won="gameWon"
      :final-score="finalScore"
      @restart="restartGame"
      @back-to-menu="showMainMenu"
    />

    <!-- 人员分配对话框 -->
    <div class="dialog-overlay" v-if="showAssignDialog" @click.self="hideAssignPersonnelDialog">
      <div class="dialog">
        <h3>分配人员到 {{ selectedAreaName }}</h3>
        <div class="personnel-selector">
          <div 
            class="personnel-option"
            v-for="p in availablePersonnel"
            :key="p.id"
            :class="{ selected: p.assignedArea === selectedArea }"
            @click="togglePersonnelAssignment(p)"
          >
            <span class="personnel-name">{{ p.name }}</span>
            <span class="personnel-role">{{ typeLabels[p.type] }}</span>
            <span class="personnel-status" v-if="p.isStriking">罢工中</span>
          </div>
        </div>
        <div class="dialog-actions">
          <button class="btn btn-primary" @click="confirmPersonnelAssignment">
            确认分配
          </button>
          <button class="btn btn-secondary" @click="hideAssignPersonnelDialog">
            取消
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue';
import TimeControls from './components/TimeControls.vue';
import ResourceManagement from './components/ResourceManagement.vue';
import AreaManagement from './components/AreaManagement.vue';
import PersonnelManagement from './components/PersonnelManagement.vue';
import GoalTracker from './components/GoalTracker.vue';
import SaveManager from './components/SaveManager.vue';
import EventModal from './components/EventModal.vue';
import GameResult from './components/GameResult.vue';
import { usePersonnel } from './composables/usePersonnel';
import { useResources } from './composables/useResources';
import { useAreas } from './composables/useAreas';
import { useTime } from './composables/useTime';
import { useRandomEvents } from './composables/useRandomEvents';
import { useSaveSystem } from './composables/useSaveSystem';
import { useGoals } from './composables/useGoals';
import type { AreaType, PersonnelType, TimeSpeed } from './types';

// 初始化所有 composables
const { personnel, initPersonnel, getAvailablePersonnel, updatePersonnelDaily, assignPersonnel } = usePersonnel();
const { resources, initResources, updateDailyResources, consumeResources, addResources, checkGameOver } = useResources();
const { areas, initAreas, getTotalProduction, assignPersonnelToArea, repairArea, updateDailyAreas } = useAreas();
const { day, isPaused, speed, gameOver, gameWon, techUnlocked, formattedTime, speedLabel, togglePause, setSpeed, advanceDay, resetTime, endGame, winGame, unlockTech, onDayAdvance } = useTime();
const { currentEvent, checkForEvent, resolveEvent } = useRandomEvents();
const { createSave, loadSave: loadSaveData, deleteSave: deleteSaveData, quickSave: doQuickSave, getSaveDisplayInfo, createRollbackSave, loadRollbackSave, clearAllSaves: clearAllSavesData } = useSaveSystem();
const { checkGoals, calculateFinalScore, getGoalStatus, resetGoals, subGoals } = useGoals();

// 对话框状态
const showAssignDialog = ref(false);
const selectedArea = ref<AreaType | null>(null);
const selectedAreaName = ref('');
const personnelToAssign = ref<string[]>([]);

// 类型标签
const typeLabels: Record<PersonnelType, string> = {
  engineer: '工程师',
  scientist: '科学家',
  doctor: '医生',
  farmer: '农民',
  soldier: '士兵'
};

// 计算属性
const availablePersonnel = computed(() => {
  return getAvailablePersonnel.value.filter(p => !p.isStriking);
});

const saveCount = computed(() => getSaveDisplayInfo.value ? getSaveDisplayInfo.value.length : 0);

const goalStatus = computed(() => getGoalStatus.value);

const finalScore = computed(() => {
  return calculateFinalScore(
    day.value,
    techUnlocked.value,
    personnel.value,
    resources.value,
    gameWon.value
  );
});

// 初始化游戏
const initGame = () => {
  initPersonnel();
  initResources();
  initAreas();
  resetTime();
  resetGoals();
};

// 每日更新
const dailyUpdate = () => {
  // 1. 更新人员状态
  updatePersonnelDaily();
  
  // 2. 更新区域状态
  updateDailyAreas();
  
  // 3. 更新资源
  updateDailyResources();
  
  // 4. 检查目标完成情况
  checkGoals(day.value, techUnlocked.value, personnel.value, resources.value, areas.value);
  
  // 5. 检查游戏是否结束
  if (checkGameOver.value) {
    endGame();
    return;
  }
  
  // 6. 检查随机事件
  const event = checkForEvent(day.value);
  if (event) {
    // 暂停游戏以处理事件
    if (!isPaused.value) {
      togglePause();
    }
  }
  
  // 7. 自动存档
  createRollbackSave(
    day.value,
    personnel.value,
    resources.value,
    areas.value,
    {
      day: day.value,
      gameOver: gameOver.value,
      gameWon: gameWon.value,
      techUnlocked: techUnlocked.value
    }
  );
  
  // 8. 每10天自动存档
  if (day.value % 10 === 0) {
    createSave(
      day.value,
      personnel.value,
      resources.value,
      areas.value,
      {
        day: day.value,
        gameOver: gameOver.value,
        gameWon: gameWon.value,
        techUnlocked: techUnlocked.value
      }
    );
  }
};

// 人员分配对话框
const showAssignPersonnelDialog = (areaType: AreaType) => {
  selectedArea.value = areaType;
  const area = areas.value.find(a => a.type === areaType);
  selectedAreaName.value = area?.name || '';
  showAssignDialog.value = true;
  
  // 初始化已分配人员
  personnelToAssign.value = personnel.value
    .filter(p => p.assignedArea === areaType)
    .map(p => p.id);
};

const hideAssignPersonnelDialog = () => {
  showAssignDialog.value = false;
  selectedArea.value = null;
  personnelToAssign.value = [];
};

const togglePersonnelAssignment = (p: any) => {
  const index = personnelToAssign.value.indexOf(p.id);
  if (index > -1) {
    personnelToAssign.value.splice(index, 1);
  } else {
    personnelToAssign.value.push(p.id);
  }
};

const confirmPersonnelAssignment = () => {
  if (!selectedArea.value) return;
  
  // 先清除该区域的所有人员分配
  personnel.value
    .filter(p => p.assignedArea === selectedArea.value)
    .forEach(p => assignPersonnel(p.id, null));
  
  // 分配新的人员
  personnelToAssign.value.forEach(id => {
    assignPersonnel(id, selectedArea.value!);
  });
  
  // 更新区域的人员数量
  const area = areas.value.find(a => a.type === selectedArea.value);
  if (area) {
    area.assignedPersonnel = personnelToAssign.value.length;
    area.efficiency = Math.min(100, 70 + area.assignedPersonnel * 5);
  }
  
  hideAssignPersonnelDialog();
};

// 处理事件选择
const selectEventOption = (optionId: string) => {
  if (!currentEvent.value) return;
  
  const effects = resolveEvent(currentEvent.value.id, optionId);
  
  // 应用事件影响
  if (effects.resourceChanges) {
    Object.entries(effects.resourceChanges).forEach(([type, value]) => {
      if (value > 0) {
        addResources({ [type as keyof typeof effects.resourceChanges]: value });
      } else {
        consumeResources({ [type as keyof typeof effects.resourceChanges]: -value });
      }
    });
  }
  
  if (effects.moraleChange !== undefined) {
    personnel.value.forEach(p => {
      if (!p.isStriking) {
        p.morale = Math.max(0, Math.min(100, p.morale + effects.moraleChange));
      }
    });
  }
  
  if (effects.techUnlock) {
    unlockTech();
  }
  
  // 继续游戏
  if (isPaused.value && !gameOver.value && !gameWon.value) {
    togglePause();
  }
};

const closeEvent = () => {
  if (currentEvent.value) {
    currentEvent.value.resolved = true;
  }
};

// 存档功能
const quickSave = () => {
  doQuickSave(
    day.value,
    personnel.value,
    resources.value,
    areas.value,
    {
      day: day.value,
      gameOver: gameOver.value,
      gameWon: gameWon.value,
      techUnlocked: techUnlocked.value
    }
  );
  alert('快速保存完成！');
};

const loadLastSave = () => {
  if (getSaveDisplayInfo.value.length === 0) {
    alert('没有可用存档！');
    return;
  }
  const saveData = loadSaveData(0);
  if (saveData) {
    applySaveData(saveData);
  }
};

const applySaveData = (saveData: any) => {
  personnel.value = saveData.personnel;
  resources.value = saveData.resources;
  areas.value = saveData.areas;
  day.value = saveData.day;
  techUnlocked.value = saveData.gameState.techUnlocked;
  gameOver.value = saveData.gameState.gameOver;
  gameWon.value = saveData.gameState.gameWon;
  
  if (gameOver.value || gameWon.value) {
    if (!isPaused.value) {
      togglePause();
    }
  }
  
  alert(`已加载第 ${saveData.day} 天的存档！`);
};

const rollbackToLastDay = () => {
  const rollbackData = loadRollbackSave();
  if (!rollbackData) {
    alert('没有可用的回退存档！');
    return;
  }
  
  // 应用回退数据
  personnel.value = rollbackData.personnel;
  resources.value = rollbackData.resources;
  areas.value = rollbackData.areas;
  day.value = rollbackData.day;
  techUnlocked.value = rollbackData.gameState.techUnlocked;
  
  alert('已回退到上一天的状态！');
};

const loadSave = (index: number) => {
  const saveData = loadSaveData(index);
  if (saveData) {
    applySaveData(saveData);
  }
};

const deleteSave = (index: number) => {
  if (confirm('确定要删除这个存档吗？')) {
    deleteSaveData(index);
    alert('存档已删除！');
  }
};

const clearAllSaves = () => {
  if (confirm('确定要清除所有存档吗？此操作不可恢复！')) {
    clearAllSavesData();
    alert('所有存档已清除！');
  }
};

// 游戏控制
const restartGame = () => {
  if (confirm('确定要重新开始游戏吗？当前进度将丢失！')) {
    initGame();
  }
};

const showMainMenu = () => {
  alert('返回主菜单功能开发中...');
};

// 注册每日更新事件
onDayAdvance((day) => {
  dailyUpdate();
});

// 初始化
onMounted(() => {
  initGame();
});
</script>

<style scoped>
.app-header {
  text-align: center;
  padding: 30px 20px;
  background: linear-gradient(135deg, rgba(26, 26, 46, 0.9) 0%, rgba(22, 33, 62, 0.9) 100%);
  border-bottom: 2px solid rgba(78, 205, 196, 0.5);
  margin-bottom: 20px;
}

.app-title {
  font-size: 36px;
  font-weight: bold;
  margin-bottom: 10px;
  color: #ffffff;
  text-shadow: 0 0 20px rgba(78, 205, 196, 0.5);
}

.app-subtitle {
  font-size: 16px;
  color: rgba(255, 255, 255, 0.7);
}

.app-main {
  max-width: 1400px;
  margin: 0 auto;
  padding: 0 20px;
}

.main-content {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(350px, 1fr));
  gap: 20px;
  margin-top: 20px;
}

@media (max-width: 768px) {
  .app-title {
    font-size: 28px;
  }
  
  .main-content {
    grid-template-columns: 1fr;
  }
}

/* 对话框样式 */
.dialog-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.8);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1500;
  padding: 20px;
}

.dialog {
  background: linear-gradient(135deg, #1a1a2e 0%, #16213e 100%);
  border: 1px solid rgba(255, 255, 255, 0.2);
  border-radius: 12px;
  padding: 25px;
  max-width: 500px;
  width: 100%;
  max-height: 80vh;
  overflow-y: auto;
}

.dialog h3 {
  margin-bottom: 20px;
  font-size: 20px;
  text-align: center;
}

.personnel-selector {
  max-height: 400px;
  overflow-y: auto;
  margin-bottom: 20px;
}

.personnel-option {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 12px;
  margin-bottom: 8px;
  background: rgba(255, 255, 255, 0.05);
  border: 1px solid rgba(255, 255, 255, 0.1);
  border-radius: 8px;
  cursor: pointer;
  transition: all 0.3s ease;
}

.personnel-option:hover {
  border-color: #4ecdc4;
  background: rgba(78, 205, 196, 0.1);
}

.personnel-option.selected {
  border-color: #4ecdc4;
  background: rgba(78, 205, 196, 0.2);
}

.personnel-name {
  font-weight: bold;
}

.personnel-role {
  font-size: 12px;
  background: rgba(255, 255, 255, 0.1);
  padding: 2px 6px;
  border-radius: 10px;
}

.personnel-status {
  font-size: 10px;
  color: #ff6b6b;
  background: rgba(255, 107, 107, 0.2);
  padding: 1px 4px;
  border-radius: 6px;
}

.dialog-actions {
  display: flex;
  gap: 10px;
}

.dialog-actions .btn {
  flex: 1;
}

.btn-secondary {
  background: rgba(255, 255, 255, 0.2);
  color: white;
}

.btn-secondary:hover {
  background: rgba(255, 255, 255, 0.3);
}
</style>
