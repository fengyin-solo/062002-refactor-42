import { ref, computed } from 'vue';
import type { Personnel, Resource } from '../types';

export function useGoals() {
  const mainGoalProgress = ref(0);
  const subGoalsCompleted = ref(0);
  const totalSubGoals = 8;

  // 子目标定义
  const subGoals = ref([
    {
      id: 'survive-10',
      name: '生存10天',
      description: '在恶劣的太空环境中生存10天',
      completed: false,
      points: 50,
      check: (day: number) => day >= 10
    },
    {
      id: 'tech-3',
      name: '解锁3项科技',
      description: '通过研究和探索解锁至少3项新技术',
      completed: false,
      points: 80,
      check: (day: number, techUnlocked: number) => techUnlocked >= 3
    },
    {
      id: 'population-20',
      name: '人口达到20',
      description: '保持至少20名人员存活',
      completed: false,
      points: 60,
      check: (day: number, techUnlocked: number, personnel: Personnel[]) => personnel.length >= 20
    },
    {
      id: 'resource-1000',
      name: '资源储备',
      description: '总资源储备达到1000单位',
      completed: false,
      points: 70,
      check: (day: number, techUnlocked: number, personnel: Personnel[], resources: Resource[]) => {
        return resources.reduce((sum, r) => sum + r.amount, 0) >= 1000;
      }
    },
    {
      id: 'survive-50',
      name: '生存50天',
      description: '成功在太空中生存50天',
      completed: false,
      points: 100,
      check: (day: number) => day >= 50
    },
    {
      id: 'tech-6',
      name: '解锁6项科技',
      description: '解锁大部分科技树',
      completed: false,
      points: 120,
      check: (day: number, techUnlocked: number) => techUnlocked >= 6
    },
    {
      id: 'all-areas-operational',
      name: '全区域运作',
      description: '保持所有区域正常运作',
      completed: false,
      points: 90,
      check: (day: number, techUnlocked: number, personnel: Personnel[], resources: Resource[], areas: any[]) => {
        return areas.every(area => area.isOperational);
      }
    },
    {
      id: 'morale-70',
      name: '高士气',
      description: '整体士气保持在70以上',
      completed: false,
      points: 80,
      check: (day: number, techUnlocked: number, personnel: Personnel[]) => {
        if (personnel.length === 0) return false;
        const avgMorale = personnel.reduce((sum, p) => sum + p.morale, 0) / personnel.length;
        return avgMorale >= 70;
      }
    }
  ]);

  // 检查目标完成情况
  const checkGoals = (
    day: number,
    techUnlocked: number,
    personnel: Personnel[],
    resources: Resource[],
    areas: any[]
  ) => {
    let newCompletions = 0;
    
    subGoals.value.forEach(goal => {
      if (!goal.completed && goal.check(day, techUnlocked, personnel, resources, areas)) {
        goal.completed = true;
        newCompletions++;
      }
    });
    
    if (newCompletions > 0) {
      subGoalsCompleted.value = subGoals.value.filter(g => g.completed).length;
      updateMainGoalProgress();
    }
    
    return newCompletions;
  };

  // 更新主目标进度
  const updateMainGoalProgress = () => {
    const completed = subGoals.value.filter(g => g.completed).length;
    mainGoalProgress.value = Math.min(100, Math.round((completed / totalSubGoals) * 100));
  };

  // 计算最终评分
  const calculateFinalScore = (
    day: number,
    techUnlocked: number,
    personnel: Personnel[],
    resources: Resource[],
    gameWon: boolean
  ) => {
    let score = 0;
    
    // 基础分：生存天数
    score += day * 10;
    
    // 人员存活分
    score += personnel.length * 50;
    
    // 科技解锁分
    score += techUnlocked * 30;
    
    // 资源结余分
    const totalResources = resources.reduce((sum, r) => sum + r.amount, 0);
    score += Math.floor(totalResources / 10);
    
    // 子目标完成分
    const completedGoals = subGoals.value.filter(g => g.completed);
    score += completedGoals.reduce((sum, g) => sum + g.points, 0);
    
    // 胜利奖励
    if (gameWon && day <= 100) {
      score += 500; // 提前完成奖励
      score += Math.max(0, (100 - day) * 10); // 剩余天数奖励
    } else if (gameWon) {
      score += 300; // 按时完成奖励
    }
    
    // 惩罚分：人员死亡过多
    const initialPersonnel = 15; // 初始15人
    const deaths = initialPersonnel - personnel.length;
    if (deaths > 5) {
      score -= Math.max(0, (deaths - 5) * 20);
    }
    
    // 最低分0分
    score = Math.max(0, score);
    
    // 评级
    let rank = 'F';
    if (score >= 2500) rank = 'S';
    else if (score >= 2000) rank = 'A';
    else if (score >= 1500) rank = 'B';
    else if (score >= 1000) rank = 'C';
    else if (score >= 500) rank = 'D';
    
    return {
      totalScore: score,
      rank,
      breakdown: {
        daysSurvived: day * 10,
        personnel: personnel.length * 50,
        technology: techUnlocked * 30,
        resources: Math.floor(totalResources / 10),
        subGoals: completedGoals.reduce((sum, g) => sum + g.points, 0),
        bonus: gameWon ? (day <= 100 ? 500 + Math.max(0, (100 - day) * 10) : 300) : 0,
        penalty: deaths > 5 ? Math.max(0, (deaths - 5) * 20) : 0
      }
    };
  };

  // 获取目标状态
  const getGoalStatus = computed(() => {
    return {
      mainGoalProgress: mainGoalProgress.value,
      subGoalsCompleted: subGoalsCompleted.value,
      totalSubGoals,
      completedSubGoals: subGoals.value.filter(g => g.completed),
      incompleteSubGoals: subGoals.value.filter(g => !g.completed)
    };
  });

  // 重置目标
  const resetGoals = () => {
    mainGoalProgress.value = 0;
    subGoalsCompleted.value = 0;
    subGoals.value.forEach(goal => {
      goal.completed = false;
    });
  };

  return {
    checkGoals,
    calculateFinalScore,
    getGoalStatus,
    resetGoals,
    subGoals
  };
}
