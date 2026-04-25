import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import type { Order, OrderStep, PreparationState } from '../types'

export const useOrderStore = defineStore('order', () => {
  // 订单队列
  const orders = ref<Order[]>([])
  const currentOrder = ref<Order | null>(null)
  
  // 制作状态
  const preparation = ref<PreparationState>({
    currentStep: null,
    completedSteps: [],
    ingredients: [],
    isHeating: false,
    heatProgress: 0,
    isSpreading: false,
    spreadProgress: 0
  })

  // 统计数据
  const completedOrdersCount = ref(0)
  const failedOrdersCount = ref(0)

  // 计算属性
  const waitingOrders = computed(() => {
    return orders.value.filter(o => o.status === 'waiting')
  })

  const preparingOrders = computed(() => {
    return orders.value.filter(o => o.status === 'preparing')
  })

  // 生成随机顾客名称
  const customerNames = [
    '小明', '小红', '小华', '小李', '小王', '小张', '小陈', '小林',
    '小美', '大壮', '阿福', '翠花', '铁柱', '小芳', '阿杰', '小丽'
  ]

  // 生成随机订单
  const generateOrder = (level: number): Order => {
    // 根据关卡难度调整订单复杂度
    const baseSteps: OrderStep[] = ['heat', 'spread', 'roll', 'serve']
    const optionalSteps: OrderStep[] = ['egg', 'sauce', 'toppings']
    
    // 根据关卡添加可选步骤
    const steps = [...baseSteps]
    if (level >= 2) steps.splice(3, 0, 'sauce')
    if (level >= 3) steps.splice(3, 0, 'egg')
    if (level >= 4) steps.splice(5, 0, 'toppings')

    // 基础价格
    let basePrice = 10
    if (level >= 2) basePrice += 2
    if (level >= 3) basePrice += 3
    if (level >= 4) basePrice += 5
    if (level >= 5) basePrice += 5

    // 时间限制
    const timeLimit = 60 + (5 - Math.min(level, 5)) * 10

    // 随机选择顾客
    const customerName = customerNames[Math.floor(Math.random() * customerNames.length)]
    const avatars = ['👨', '👩', '👴', '👵', '👦', '👧', '🧑', '👱']
    const customerAvatar = avatars[Math.floor(Math.random() * avatars.length)]

    // 所需食材
    const requiredIngredients: string[] = ['flour']
    if (steps.includes('egg')) requiredIngredients.push('egg')
    if (steps.includes('sauce')) requiredIngredients.push('sauce')
    if (steps.includes('toppings')) {
      const toppings = ['lettuce', 'ham', 'cheese']
      const selectedToppings = toppings.slice(0, Math.min(level, toppings.length))
      requiredIngredients.push(...selectedToppings)
    }

    return {
      id: `order_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      customerName,
      customerAvatar,
      steps,
      requiredIngredients,
      basePrice,
      timeLimit,
      remainingTime: timeLimit,
      satisfaction: 100,
      status: 'waiting'
    }
  }

  // 添加订单到队列
  const addOrder = (level: number) => {
    const order = generateOrder(level)
    orders.value.push(order)
    return order
  }

  // 选择订单开始制作
  const selectOrder = (orderId: string) => {
    const order = orders.value.find(o => o.id === orderId)
    if (order && order.status === 'waiting') {
      order.status = 'preparing'
      currentOrder.value = order
      
      // 重置制作状态
      preparation.value = {
        currentStep: order.steps[0],
        completedSteps: [],
        ingredients: [],
        isHeating: false,
        heatProgress: 0,
        isSpreading: false,
        spreadProgress: 0
      }
    }
  }

  // 执行制作步骤
  const executeStep = (step: OrderStep): boolean => {
    if (!currentOrder.value || preparation.value.currentStep !== step) {
      return false
    }

    // 验证步骤顺序
    const stepIndex = currentOrder.value.steps.indexOf(step)
    const completedCount = preparation.value.completedSteps.length
    
    if (stepIndex !== completedCount) {
      return false
    }

    // 标记步骤完成
    preparation.value.completedSteps.push(step)

    // 检查是否完成所有步骤
    if (preparation.value.completedSteps.length === currentOrder.value.steps.length) {
      completeOrder()
    } else {
      // 移动到下一步
      preparation.value.currentStep = currentOrder.value.steps[stepIndex + 1]
    }

    return true
  }

  // 添加食材
  const addIngredient = (ingredientId: string): boolean => {
    if (!currentOrder.value) return false
    
    // 检查食材是否需要
    if (!currentOrder.value.requiredIngredients.includes(ingredientId)) {
      return false
    }

    // 检查是否已经添加
    if (preparation.value.ingredients.includes(ingredientId)) {
      return false
    }

    preparation.value.ingredients.push(ingredientId)
    return true
  }

  // 开始加热
  const startHeating = () => {
    if (preparation.value.currentStep === 'heat' && !preparation.value.isHeating) {
      preparation.value.isHeating = true
      preparation.value.heatProgress = 0
    }
  }

  // 更新加热进度
  const updateHeatProgress = (delta: number) => {
    if (preparation.value.isHeating) {
      preparation.value.heatProgress += delta
      if (preparation.value.heatProgress >= 100) {
        preparation.value.heatProgress = 100
        preparation.value.isHeating = false
        executeStep('heat')
      }
    }
  }

  // 开始摊饼
  const startSpreading = () => {
    if (preparation.value.currentStep === 'spread' && !preparation.value.isSpreading) {
      preparation.value.isSpreading = true
      preparation.value.spreadProgress = 0
    }
  }

  // 更新摊饼进度
  const updateSpreadProgress = (delta: number) => {
    if (preparation.value.isSpreading) {
      preparation.value.spreadProgress += delta
      if (preparation.value.spreadProgress >= 100) {
        preparation.value.spreadProgress = 100
        preparation.value.isSpreading = false
        executeStep('spread')
      }
    }
  }

  // 完成订单
  const completeOrder = () => {
    if (!currentOrder.value) return

    currentOrder.value.status = 'completed'
    completedOrdersCount.value++
    
    // 计算满意度奖金
    const timeRatio = currentOrder.value.remainingTime / currentOrder.value.timeLimit
    const satisfactionBonus = Math.floor(timeRatio * 20)
    const finalPrice = currentOrder.value.basePrice + satisfactionBonus
    
    // 重置当前订单
    currentOrder.value = null
    preparation.value = {
      currentStep: null,
      completedSteps: [],
      ingredients: [],
      isHeating: false,
      heatProgress: 0,
      isSpreading: false,
      spreadProgress: 0
    }

    return finalPrice
  }

  // 订单超时
  const failOrder = (orderId: string) => {
    const order = orders.value.find(o => o.id === orderId)
    if (order) {
      order.status = 'failed'
      order.satisfaction = 0
      failedOrdersCount.value++
      
      if (currentOrder.value?.id === orderId) {
        currentOrder.value = null
        preparation.value = {
          currentStep: null,
          completedSteps: [],
          ingredients: [],
          isHeating: false,
          heatProgress: 0,
          isSpreading: false,
          spreadProgress: 0
        }
      }
    }
  }

  // 更新订单时间
  const updateOrderTimes = (delta: number) => {
    orders.value.forEach(order => {
      if (order.status === 'waiting' || order.status === 'preparing') {
        order.remainingTime -= delta
        // 满意度随时间下降
        const timeRatio = order.remainingTime / order.timeLimit
        order.satisfaction = Math.max(0, Math.floor(timeRatio * 100))
        
        if (order.remainingTime <= 0) {
          failOrder(order.id)
        }
      }
    })
  }

  // 重置订单状态
  const resetOrders = () => {
    orders.value = []
    currentOrder.value = null
    preparation.value = {
      currentStep: null,
      completedSteps: [],
      ingredients: [],
      isHeating: false,
      heatProgress: 0,
      isSpreading: false,
      spreadProgress: 0
    }
    completedOrdersCount.value = 0
    failedOrdersCount.value = 0
  }

  return {
    // 状态
    orders,
    currentOrder,
    preparation,
    completedOrdersCount,
    failedOrdersCount,
    // 计算属性
    waitingOrders,
    preparingOrders,
    // 方法
    generateOrder,
    addOrder,
    selectOrder,
    executeStep,
    addIngredient,
    startHeating,
    updateHeatProgress,
    startSpreading,
    updateSpreadProgress,
    completeOrder,
    failOrder,
    updateOrderTimes,
    resetOrders
  }
})
