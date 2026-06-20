// 人员类型
export type PersonnelType = 'engineer' | 'scientist' | 'doctor' | 'farmer' | 'soldier';

// 人员状态
export interface Personnel {
  id: string;
  type: PersonnelType;
  name: string;
  fatigue: number; // 0-100
  morale: number; // 0-100
  isWorking: boolean;
  isStriking: boolean;
  assignedArea: AreaType | null;
}

// 资源类型
export type ResourceType = 'energy' | 'food' | 'metal' | 'water' | 'oxygen';

// 资源数据
export interface Resource {
  type: ResourceType;
  amount: number;
  maxAmount: number;
  production: number;
  consumption: number;
}

// 区域类型
export type AreaType = 'engine' | 'lab' | 'greenhouse' | 'waterCycle' | 'defense';

// 区域状态
export interface Area {
  type: AreaType;
  name: string;
  isOperational: boolean;
  efficiency: number; // 0-100%
  failureChance: number; // 0-100%
  assignedPersonnel: number;
  baseProduction: Record<ResourceType, number>;
}

// 时间速度
export type TimeSpeed = 1 | 5 | 10;

// 游戏状态
export interface GameState {
  day: number;
  isPaused: boolean;
  speed: TimeSpeed;
  gameOver: boolean;
  gameWon: boolean;
  techUnlocked: number;
}

// 随机事件类型
export type EventType = 'meteor' | 'alienSignal' | 'disease' | 'resourceDeposit' | 'mutiny';

// 随机事件
export interface RandomEvent {
  id: string;
  type: EventType;
  title: string;
  description: string;
  options: EventOption[];
  resolved: boolean;
}

// 事件选项
export interface EventOption {
  id: string;
  text: string;
  description: string;
  effects: EventEffect;
}

// 事件影响
export interface EventEffect {
  resourceChanges?: Partial<Record<ResourceType, number>>;
  personnelChanges?: Partial<Record<PersonnelType, number>>;
  areaEfficiency?: Partial<Record<AreaType, number>>;
  moraleChange?: number;
  fatigueChange?: number;
  techUnlock?: boolean;
  gameOver?: boolean;
}

// 存档数据
export interface SaveData {
  timestamp: number;
  day: number;
  personnel: Personnel[];
  resources: Resource[];
  areas: Area[];
  gameState: Omit<GameState, 'isPaused' | 'speed'>;
}
