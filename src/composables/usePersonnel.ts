import { ref, computed } from 'vue';
import type { Personnel, PersonnelType, AreaType } from '../types';

export function usePersonnel() {
  const personnel = ref<Personnel[]>([]);

  // 初始化人员
  const initPersonnel = () => {
    const types: PersonnelType[] = ['engineer', 'scientist', 'doctor', 'farmer', 'soldier'];
    const names = {
      engineer: ['张工', '李工', '王工', '赵工'],
      scientist: ['陈博士', '刘博士', '周博士', '吴博士'],
      doctor: ['孙医官', '郑医官', '冯医官', '褚医官'],
      farmer: ['卫农', '蒋农', '沈农', '韩农'],
      soldier: ['杨队', '朱队', '秦队', '尤队']
    };

    personnel.value = types.flatMap(type => 
      Array.from({ length: 3 }, (_, i) => ({
        id: `${type}-${i + 1}`,
        type,
        name: names[type as keyof typeof names][i],
        fatigue: 20,
        morale: 70,
        isWorking: true,
        isStriking: false,
        assignedArea: null
      } as Personnel))
    );
  };

  // 获取特定类型的人员数量
  const getPersonnelCount = computed(() => {
    const counts: Partial<Record<PersonnelType, number>> = {};
    personnel.value.forEach(p => {
      counts[p.type] = (counts[p.type] || 0) + 1;
    });
    return counts;
  });

  // 获取可工作的人员数量
  const getAvailablePersonnel = computed(() => {
    return personnel.value.filter(p => !p.isStriking && p.morale > 20);
  });

  // 分配人员到区域
  const assignPersonnel = (personnelId: string, areaType: AreaType | null) => {
    const p = personnel.value.find(p => p.id === personnelId);
    if (p) {
      p.assignedArea = areaType;
      p.isWorking = areaType !== null;
    }
  };

  // 人员每日状态变化
  const updatePersonnelDaily = () => {
    personnel.value.forEach(p => {
      // 工作增加疲劳
      if (p.isWorking) {
        p.fatigue = Math.min(100, p.fatigue + 15);
        // 工作获得士气提升
        p.morale = Math.min(100, p.morale + 5);
      } else {
        // 休息减少疲劳
        p.fatigue = Math.max(0, p.fatigue - 20);
        // 不工作士气下降
        p.morale = Math.max(0, p.morale - 10);
      }

      // 疲劳影响士气
      if (p.fatigue > 80) {
        p.morale = Math.max(0, p.morale - 15);
      } else if (p.fatigue < 30) {
        p.morale = Math.min(100, p.morale + 5);
      }

      // 士气过低会罢工
      p.isStriking = p.morale <= 20 && Math.random() < 0.3;
      if (p.isStriking) {
        p.isWorking = false;
        p.assignedArea = null;
      }
    });
  };

  // 增加人员
  const addPersonnel = (type: PersonnelType) => {
    const count = personnel.value.filter(p => p.type === type).length;
    const names = {
      engineer: ['张工', '李工', '王工', '赵工', '钱工', '孙工'],
      scientist: ['陈博士', '刘博士', '周博士', '吴博士', '郑博士', '王博士'],
      doctor: ['孙医官', '郑医官', '冯医官', '褚医官', '卫医官', '蒋医官'],
      farmer: ['卫农', '蒋农', '沈农', '韩农', '杨农', '朱农'],
      soldier: ['杨队', '朱队', '秦队', '尤队', '许队', '何队']
    };

    personnel.value.push({
      id: `${type}-${Date.now()}`,
      type,
      name: names[type as keyof typeof names][count] || `${type}${count + 1}`,
      fatigue: 20,
      morale: 70,
      isWorking: false,
      isStriking: false,
      assignedArea: null
    });
  };

  // 减少人员
  const removePersonnel = (personnelId: string) => {
    const index = personnel.value.findIndex(p => p.id === personnelId);
    if (index > -1) {
      personnel.value.splice(index, 1);
    }
  };

  // 重置人员状态
  const resetPersonnel = () => {
    initPersonnel();
  };

  return {
    personnel,
    initPersonnel,
    getPersonnelCount,
    getAvailablePersonnel,
    assignPersonnel,
    updatePersonnelDaily,
    addPersonnel,
    removePersonnel,
    resetPersonnel
  };
}
