// 食材类型
export interface Ingredient {
  id: string
  name: string
  price: number
  unlockLevel: number
  icon: string
}

// 设备类型
export interface Equipment {
  id: string
  name: string
  level: number
  maxLevel: number
  upgradeCost: number[]
  icon: string
}

// 订单步骤
export type OrderStep = 'heat' | 'spread' | 'egg' | 'sauce' | 'toppings' | 'roll' | 'serve'

// 订单类型
export interface Order {
  id: string
  customerName: string
  customerAvatar: string
  steps: OrderStep[]
  requiredIngredients: string[]
  basePrice: number
  timeLimit: number
  remainingTime: number
  satisfaction: number
  status: 'waiting' | 'preparing' | 'completed' | 'failed'
}

// 关卡类型
export interface Level {
  level: number
  name: string
  description: string
  targetRevenue: number
  timeLimit: number
  orderSpeed: number
  unlocked: boolean
  completed: boolean
  stars: number
}

// 游戏状态
export type GameState = 'idle' | 'playing' | 'paused' | 'completed' | 'failed'

// 游戏结果
export interface GameResult {
  success: boolean
  revenue: number
  targetRevenue: number
  satisfaction: number
  completedOrders: number
  failedOrders: number
  level: number
  stars: number
}

// 制作状态
export interface PreparationState {
  currentStep: OrderStep | null
  completedSteps: OrderStep[]
  ingredients: string[]
  isHeating: boolean
  heatProgress: number
  isSpreading: boolean
  spreadProgress: number
}
