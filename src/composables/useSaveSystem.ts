import { ref, computed } from 'vue';
import type { SaveData, Personnel, Resource, Area, GameState } from '../types';

export function useSaveSystem() {
  const saveSlots = ref<SaveData[]>([]);
  const autoSaveInterval = ref(10); // 每10天自动存档
  const maxSaveSlots = 10; // 最大存档槽位

  // 加载本地存储的存档
  const loadSavesFromStorage = () => {
    try {
      const saved = localStorage.getItem('spaceColonySaves');
      if (saved) {
        saveSlots.value = JSON.parse(saved);
      }
    } catch (error) {
      console.error('Failed to load saves:', error);
      saveSlots.value = [];
    }
  };

  // 保存存档到本地存储
  const saveSavesToStorage = () => {
    try {
      localStorage.setItem('spaceColonySaves', JSON.stringify(saveSlots.value));
    } catch (error) {
      console.error('Failed to save to storage:', error);
    }
  };

  // 创建新存档
  const createSave = (
    day: number,
    personnel: Personnel[],
    resources: Resource[],
    areas: Area[],
    gameState: Omit<GameState, 'isPaused' | 'speed'>
  ): SaveData => {
    const saveData: SaveData = {
      timestamp: Date.now(),
      day,
      personnel: JSON.parse(JSON.stringify(personnel)),
      resources: JSON.parse(JSON.stringify(resources)),
      areas: JSON.parse(JSON.stringify(areas)),
      gameState: JSON.parse(JSON.stringify(gameState))
    };

    // 添加到存档列表
    saveSlots.value.unshift(saveData);
    
    // 限制存档数量
    if (saveSlots.value.length > maxSaveSlots) {
      saveSlots.value = saveSlots.value.slice(0, maxSaveSlots);
    }
    
    saveSavesToStorage();
    return saveData;
  };

  // 自动存档检查
  const checkAutoSave = (
    day: number,
    personnel: Personnel[],
    resources: Resource[],
    areas: Area[],
    gameState: Omit<GameState, 'isPaused' | 'speed'>
  ) => {
    if (day % autoSaveInterval.value === 0) {
      createSave(day, personnel, resources, areas, gameState);
      return true;
    }
    return false;
  };

  // 加载存档
  const loadSave = (index: number): SaveData | null => {
    if (index < 0 || index >= saveSlots.value.length) {
      return null;
    }
    
    return saveSlots.value[index];
  };

  // 删除存档
  const deleteSave = (index: number) => {
    if (index < 0 || index >= saveSlots.value.length) {
      return false;
    }
    
    saveSlots.value.splice(index, 1);
    saveSavesToStorage();
    return true;
  };

  // 获取存档显示信息
  const getSaveDisplayInfo = computed(() => {
    return saveSlots.value.map((save, index) => {
      const date = new Date(save.timestamp);
      const totalPersonnel = save.personnel.length;
      const totalResources = save.resources.reduce((sum, r) => sum + r.amount, 0);
      
      return {
        index,
        day: save.day,
        date: date.toLocaleString('zh-CN'),
        totalPersonnel,
        totalResources,
        techUnlocked: save.gameState.techUnlocked,
        isAutoSave: save.day % autoSaveInterval.value === 0
      };
    });
  });

  // 快速保存
  const quickSave = (
    day: number,
    personnel: Personnel[],
    resources: Resource[],
    areas: Area[],
    gameState: Omit<GameState, 'isPaused' | 'speed'>
  ) => {
    // 如果第一个槽位是自动存档，替换它；否则添加新存档
    if (saveSlots.value.length > 0 && saveSlots.value[0].day % autoSaveInterval.value === 0) {
      saveSlots.value[0] = createSave(day, personnel, resources, areas, gameState);
    } else {
      createSave(day, personnel, resources, areas, gameState);
    }
    saveSavesToStorage();
  };

  // 回退到上一天
  const createRollbackSave = (
    day: number,
    personnel: Personnel[],
    resources: Resource[],
    areas: Area[],
    gameState: Omit<GameState, 'isPaused' | 'speed'>
  ) => {
    // 创建回退存档，单独存储
    const rollbackData: SaveData = {
      timestamp: Date.now(),
      day,
      personnel: JSON.parse(JSON.stringify(personnel)),
      resources: JSON.parse(JSON.stringify(resources)),
      areas: JSON.parse(JSON.stringify(areas)),
      gameState: JSON.parse(JSON.stringify(gameState))
    };
    
    try {
      localStorage.setItem('spaceColonyRollback', JSON.stringify(rollbackData));
    } catch (error) {
      console.error('Failed to create rollback save:', error);
    }
  };

  // 加载回退存档
  const loadRollbackSave = (): SaveData | null => {
    try {
      const rollback = localStorage.getItem('spaceColonyRollback');
      if (rollback) {
        return JSON.parse(rollback);
      }
    } catch (error) {
      console.error('Failed to load rollback save:', error);
    }
    return null;
  };

  // 清除所有存档
  const clearAllSaves = () => {
    saveSlots.value = [];
    localStorage.removeItem('spaceColonySaves');
    localStorage.removeItem('spaceColonyRollback');
  };

  // 初始化
  loadSavesFromStorage();

  return {
    saveSlots,
    getSaveDisplayInfo,
    createSave,
    loadSave,
    deleteSave,
    checkAutoSave,
    quickSave,
    createRollbackSave,
    loadRollbackSave,
    clearAllSaves,
    loadSavesFromStorage
  };
}
