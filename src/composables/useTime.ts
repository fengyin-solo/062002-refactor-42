import { ref, computed, onUnmounted } from 'vue';
import type { TimeSpeed, GameState } from '../types';

export function useTime() {
  const day = ref(1);
  const isPaused = ref(true);
  const speed = ref<TimeSpeed>(1);
  const gameOver = ref(false);
  const gameWon = ref(false);
  const techUnlocked = ref(0);

  let timer: number | null = null;
  let lastUpdateTime = 0;
  let accumulatedTime = 0;

  // 计算时间间隔（毫秒）
  const getTimeInterval = computed(() => {
    const baseInterval = 1000; // 1秒 = 1天
    return baseInterval / speed.value;
  });

  // 游戏状态
  const gameState = computed<GameState>(() => ({
    day: day.value,
    isPaused: isPaused.value,
    speed: speed.value,
    gameOver: gameOver.value,
    gameWon: gameWon.value,
    techUnlocked: techUnlocked.value
  }));

  // 时间格式化
  const formattedTime = computed(() => {
    return `第 ${day.value} 天`;
  });

  // 速度标签
  const speedLabel = computed(() => {
    return `${speed.value}x`;
  });

  // 时间加速
  const setSpeed = (newSpeed: TimeSpeed) => {
    speed.value = newSpeed;
    if (!isPaused.value) {
      restartTimer();
    }
  };

  // 暂停/继续
  const togglePause = () => {
    isPaused.value = !isPaused.value;
    if (isPaused.value) {
      stopTimer();
    } else {
      startTimer();
    }
  };

  // 开始计时器
  const startTimer = () => {
    if (timer) return;
    
    lastUpdateTime = Date.now();
    timer = window.setInterval(() => {
      const now = Date.now();
      const deltaTime = now - lastUpdateTime;
      lastUpdateTime = now;
      
      accumulatedTime += deltaTime;
      
      if (accumulatedTime >= getTimeInterval.value) {
        const daysToAdvance = Math.floor(accumulatedTime / getTimeInterval.value);
        accumulatedTime = accumulatedTime % getTimeInterval.value;
        
        for (let i = 0; i < daysToAdvance; i++) {
          advanceDay();
        }
      }
    }, 16); // ~60fps
  };

  // 停止计时器
  const stopTimer = () => {
    if (timer) {
      clearInterval(timer);
      timer = null;
    }
  };

  // 重启计时器
  const restartTimer = () => {
    stopTimer();
    startTimer();
  };

  // 推进一天
  const advanceDay = () => {
    if (gameOver.value || gameWon.value) return;
    
    day.value++;
    
    // 检查是否达到目标天数
    if (day.value >= 100) {
      gameWon.value = true;
      stopTimer();
    }
    
    // 触发每日更新事件
    dayAdvanceEvent.value?.(day.value);
  };

  // 直接推进指定天数
  const advanceDays = (days: number) => {
    if (gameOver.value || gameWon.value) return;
    
    day.value += days;
    
    if (day.value >= 100) {
      day.value = 100;
      gameWon.value = true;
      stopTimer();
    }
    
    dayAdvanceEvent.value?.(day.value);
  };

  // 重置时间
  const resetTime = () => {
    day.value = 1;
    isPaused.value = true;
    speed.value = 1;
    gameOver.value = false;
    gameWon.value = false;
    techUnlocked.value = 0;
    accumulatedTime = 0;
    stopTimer();
  };

  // 游戏结束
  const endGame = () => {
    gameOver.value = true;
    stopTimer();
  };

  // 游戏胜利
  const winGame = () => {
    gameWon.value = true;
    stopTimer();
  };

  // 科技解锁
  const unlockTech = () => {
    techUnlocked.value++;
  };

  // 每日更新事件
  const dayAdvanceEvent = ref<((day: number) => void) | null>(null);
  
  const onDayAdvance = (callback: (day: number) => void) => {
    dayAdvanceEvent.value = callback;
  };

  // 清理
  onUnmounted(() => {
    stopTimer();
  });

  return {
    day,
    isPaused,
    speed,
    gameOver,
    gameWon,
    techUnlocked,
    gameState,
    formattedTime,
    speedLabel,
    setSpeed,
    togglePause,
    startTimer,
    stopTimer,
    advanceDay,
    advanceDays,
    resetTime,
    endGame,
    winGame,
    unlockTech,
    onDayAdvance
  };
}
