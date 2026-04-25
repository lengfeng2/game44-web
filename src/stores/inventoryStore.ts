import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import { useGameStore } from './gameStore'
import type { Ingredient, Equipment } from '../types'

export const useInventoryStore = defineStore('inventory', () => {
  // 食材列表
  const ingredients = ref<Ingredient[]>([
    {
      id: 'flour',
      name: '面粉',
      price: 0,
      unlockLevel: 1,
      icon: '🌾'
    },
    {
      id: 'egg',
      name: '鸡蛋',
      price: 1,
      unlockLevel: 2,
      icon: '🥚'
    },
    {
      id: 'sauce',
      name: '酱料',
      price: 0.5,
      unlockLevel: 2,
      icon: '🫙'
    },
    {
      id: 'lettuce',
      name: '生菜',
      price: 1,
      unlockLevel: 4,
      icon: '🥬'
    },
    {
      id: 'ham',
      name: '火腿',
      price: 2,
      unlockLevel: 4,
      icon: '🥓'
    },
    {
      id: 'cheese',
      name: '芝士',
      price: 2.5,
      unlockLevel: 4,
      icon: '🧀'
    }
  ])

  // 设备列表
  const equipment = ref<Equipment[]>([
    {
      id: 'pan',
      name: '平底锅',
      level: 1,
      maxLevel: 5,
      upgradeCost: [0, 50, 100, 200, 400],
      icon: '🍳'
    },
    {
      id: 'spatula',
      name: '锅铲',
      level: 1,
      maxLevel: 5,
      upgradeCost: [0, 30, 80, 150, 300],
      icon: '🥄'
    },
    {
      id: 'bowl',
      name: '面糊碗',
      level: 1,
      maxLevel: 3,
      upgradeCost: [0, 40, 100],
      icon: '🥣'
    }
  ])

  // 金币
  const coins = ref(100)

  // 计算属性
  const unlockedIngredients = computed(() => {
    return ingredients.value.filter(i => i.unlockLevel <= getMaxCompletedLevel())
  })

  // 获取最高已完成关卡
  const getMaxCompletedLevel = (): number => {
    try {
      const gameStore = useGameStore()
      const completedLevels = gameStore.levels.filter(l => l.completed)
      if (completedLevels.length === 0) return 1
      return Math.max(...completedLevels.map(l => l.level))
    } catch {
      return 1
    }
  }

  // 检查食材是否解锁
  const isIngredientUnlocked = (ingredientId: string, currentLevel: number = 1): boolean => {
    const ingredient = ingredients.value.find(i => i.id === ingredientId)
    if (!ingredient) return false
    // 食材在当前关卡或之前解锁
    return ingredient.unlockLevel <= currentLevel
  }

  // 获取设备等级
  const getEquipmentLevel = (equipmentId: string): number => {
    const eq = equipment.value.find(e => e.id === equipmentId)
    return eq?.level || 1
  }

  // 获取升级费用
  const getUpgradeCost = (equipmentId: string): number => {
    const eq = equipment.value.find(e => e.id === equipmentId)
    if (!eq || eq.level >= eq.maxLevel) return -1
    return eq.upgradeCost[eq.level]
  }

  // 升级设备
  const upgradeEquipment = (equipmentId: string): boolean => {
    const eq = equipment.value.find(e => e.id === equipmentId)
    if (!eq) return false

    const nextLevel = eq.level + 1
    if (nextLevel > eq.maxLevel) return false

    const cost = eq.upgradeCost[eq.level]
    if (coins.value < cost) return false

    coins.value -= cost
    eq.level = nextLevel
    return true
  }

  // 添加金币
  const addCoins = (amount: number) => {
    coins.value += amount
  }

  // 消耗金币
  const spendCoins = (amount: number): boolean => {
    if (coins.value >= amount) {
      coins.value -= amount
      return true
    }
    return false
  }

  // 重置库存（只在游戏完全重置时调用）
  const resetInventory = () => {
    // 注意：设备等级和金币应该在游戏会话中保持
    // 只有在完全重置游戏时才调用此函数
    equipment.value.forEach(eq => {
      eq.level = 1
    })
    coins.value = 100
  }

  return {
    // 状态
    ingredients,
    equipment,
    coins,
    // 计算属性
    unlockedIngredients,
    // 方法
    isIngredientUnlocked,
    getEquipmentLevel,
    getUpgradeCost,
    upgradeEquipment,
    addCoins,
    spendCoins,
    resetInventory
  }
})
