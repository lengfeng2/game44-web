import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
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
      unlockLevel: 3,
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
    // 这里应该从游戏状态中获取，暂时返回5（全部解锁）
    return 5
  }

  // 检查食材是否解锁
  const isIngredientUnlocked = (ingredientId: string): boolean => {
    const ingredient = ingredients.value.find(i => i.id === ingredientId)
    if (!ingredient) return false
    return ingredient.unlockLevel <= getMaxCompletedLevel()
  }

  // 获取设备等级
  const getEquipmentLevel = (equipmentId: string): number => {
    const eq = equipment.value.find(e => e.id === equipmentId)
    return eq?.level || 1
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

  // 重置库存（关卡开始时）
  const resetInventory = () => {
    // 重置设备等级为初始状态
    equipment.value.forEach(eq => {
      eq.level = 1
    })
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
    upgradeEquipment,
    addCoins,
    spendCoins,
    resetInventory
  }
})
