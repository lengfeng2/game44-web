import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import type { GameState, GameResult, Level } from '../types'

export const useGameStore = defineStore('game', () => {
  // 游戏状态
  const gameState = ref<GameState>('idle')
  const currentLevel = ref<number>(1)
  const revenue = ref<number>(0)
  const totalSatisfaction = ref<number>(0)
  const gameTime = ref<number>(0)
  const isPaused = ref<boolean>(false)

  // 关卡数据
  const levels = ref<Level[]>([
    {
      level: 1,
      name: '新手入门',
      description: '学习基本的煎饼制作流程',
      targetRevenue: 50,
      timeLimit: 120,
      orderSpeed: 15,
      unlocked: true,
      completed: false,
      stars: 0
    },
    {
      level: 2,
      name: '忙碌早晨',
      description: '应对更多的顾客订单',
      targetRevenue: 100,
      timeLimit: 150,
      orderSpeed: 12,
      unlocked: false,
      completed: false,
      stars: 0
    },
    {
      level: 3,
      name: '午餐高峰',
      description: '在限定时间内完成更多订单',
      targetRevenue: 200,
      timeLimit: 180,
      orderSpeed: 10,
      unlocked: false,
      completed: false,
      stars: 0
    },
    {
      level: 4,
      name: '夜市狂欢',
      description: '挑战更高难度的订单组合',
      targetRevenue: 300,
      timeLimit: 200,
      orderSpeed: 8,
      unlocked: false,
      completed: false,
      stars: 0
    },
    {
      level: 5,
      name: '煎饼大师',
      description: '成为真正的煎饼摊大师',
      targetRevenue: 500,
      timeLimit: 240,
      orderSpeed: 6,
      unlocked: false,
      completed: false,
      stars: 0
    }
  ])

  // 计算属性
  const currentLevelData = computed(() => {
    return levels.value.find(l => l.level === currentLevel.value) || levels.value[0]
  })

  const timeRemaining = computed(() => {
    return Math.max(0, currentLevelData.value.timeLimit - gameTime.value)
  })

  const progress = computed(() => {
    return Math.min(100, (revenue.value / currentLevelData.value.targetRevenue) * 100)
  })

  // 方法
  const startGame = (level: number) => {
    currentLevel.value = level
    gameState.value = 'playing'
    revenue.value = 0
    totalSatisfaction.value = 0
    gameTime.value = 0
    isPaused.value = false
  }

  const pauseGame = () => {
    if (gameState.value === 'playing') {
      gameState.value = 'paused'
      isPaused.value = true
    }
  }

  const resumeGame = () => {
    if (gameState.value === 'paused') {
      gameState.value = 'playing'
      isPaused.value = false
    }
  }

  const addRevenue = (amount: number) => {
    revenue.value += amount
  }

  const addSatisfaction = (amount: number) => {
    totalSatisfaction.value += amount
  }

  const updateGameTime = (delta: number) => {
    if (gameState.value === 'playing' && !isPaused.value) {
      gameTime.value += delta
    }
  }

  const calculateResult = (completedOrders: number, failedOrders: number): GameResult => {
    const target = currentLevelData.value.targetRevenue
    const success = revenue.value >= target
    
    let stars = 0
    if (success) {
      const ratio = revenue.value / target
      if (ratio >= 1.5) stars = 3
      else if (ratio >= 1.2) stars = 2
      else stars = 1
    }

    // 更新关卡状态
    const levelIndex = levels.value.findIndex(l => l.level === currentLevel.value)
    if (levelIndex !== -1) {
      if (success) {
        levels.value[levelIndex].completed = true
        if (stars > levels.value[levelIndex].stars) {
          levels.value[levelIndex].stars = stars
        }
      }
      
      // 解锁下一关
      if (levelIndex + 1 < levels.value.length && success) {
        levels.value[levelIndex + 1].unlocked = true
      }
    }

    return {
      success,
      revenue: revenue.value,
      targetRevenue: target,
      satisfaction: totalSatisfaction.value,
      completedOrders,
      failedOrders,
      level: currentLevel.value,
      stars
    }
  }

  const endGame = () => {
    gameState.value = 'idle'
  }

  return {
    // 状态
    gameState,
    currentLevel,
    revenue,
    totalSatisfaction,
    gameTime,
    isPaused,
    levels,
    // 计算属性
    currentLevelData,
    timeRemaining,
    progress,
    // 方法
    startGame,
    pauseGame,
    resumeGame,
    addRevenue,
    addSatisfaction,
    updateGameTime,
    calculateResult,
    endGame
  }
})
