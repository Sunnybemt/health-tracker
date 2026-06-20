export type GoalType = 'lose_fat' | 'gain_muscle' | 'shape' | 'maintain';
export const GOAL_LABELS: Record<GoalType, string> = {
  lose_fat: '减脂', gain_muscle: '增肌', shape: '塑形', maintain: '保持健康',
};

export interface UserProfile {
  id: string; goal: GoalType; daily_calories: number;
  height: number | null; target_weight: number | null; created_at: string;
}

export interface BodyRecord {
  id: string; date: string; weight: number | null; height: number | null;
  sleep_hours: number | null; metrics: Record<string, number>; note: string | null; created_at: string;
}

export interface CustomMetric { id: string; name: string; unit: string; type: string; created_at: string; }
export interface FoodItem { id: string; name: string; category: string; calories_per_100g: number; protein: number; carbs: number; fat: number; }
export interface KnowledgeCard { id: string; title: string; content: string; category: string; source: string | null; verified: number; }

export const KNOWLEDGE_CATEGORIES = ['nutrient', 'supplement', 'myth', 'funfact'] as const;
export const KNOWLEDGE_LABELS: Record<string, string> = {
  nutrient: '营养素', supplement: '补剂科普', myth: '误区纠正', funfact: '冷知识',
};

export const FOOD_CATEGORIES = ['主食', '肉类', '蔬菜', '水果', '零食', '饮品', '食堂菜'] as const;

export const EXERCISE_PARTS = [
  { key: 'abs', label: '腹部' }, { key: 'arms', label: '手臂' }, { key: 'chest', label: '胸部' },
  { key: 'back', label: '背部' }, { key: 'legs', label: '腿部' }, { key: 'glutes', label: '臀部' }, { key: 'full', label: '全身综合' },
] as const;

export const EXERCISE_VIDEOS: Record<string, string[]> = {
  abs: ['平板支撑', '卷腹', '俄罗斯转体', '仰卧抬腿', '死虫式'],
  arms: ['哑铃弯举', '锤式弯举', '三头臂屈伸', '窄距俯卧撑'],
  chest: ['标准俯卧撑', '宽距俯卧撑', '哑铃飞鸟', '上斜俯卧撑'],
  back: ['引体向上', '哑铃划船', '超人式', '反向飞鸟'],
  legs: ['深蹲', '弓步蹲', '臀桥', '保加利亚分腿蹲'],
  glutes: ['臀桥', '蚌式开合', '驴踢', '单腿硬拉'],
  full: ['波比跳', '开合跳', '登山跑', '高抬腿'],
};
