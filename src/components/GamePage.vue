<template>
  <div class="game-page">
    <div class="game-header">
      <div class="header-left">
        <button class="back-button" @click="handleBack">
          <span class="back-icon">←</span>
          <span>返回</span>
        </button>
        <div class="level-info">
          <span class="level-badge">关卡 {{ level }}</span>
          <span class="level-name">{{ gameStore.currentLevelData.name }}</span>
        </div>
      </div>

      <div class="header-center">
        <div class="time-display">
          <span class="time-icon">⏱️</span>
          <span class="time-value" :class="{ 'warning': gameStore.timeRemaining <= 30 }">
            {{ formatTime(gameStore.timeRemaining) }}
          </span>
        </div>
        <div class="progress-bar">
          <div 
            class="progress-fill" 
            :style="{ width: gameStore.progress + '%' }"
          ></div>
          <div class="progress-text">
            目标: {{ gameStore.revenue }} / {{ gameStore.currentLevelData.targetRevenue }} 💰
          </div>
        </div>
      </div>

      <div class="header-right">
        <button class="pause-button" @click="togglePause">
          <span>{{ gameStore.isPaused ? '▶️ 继续' : '⏸️ 暂停' }}</span>
        </button>
      </div>
    </div>

    <div class="game-body">
      <div class="left-panel">
        <div class="order-queue-section">
          <h3 class="section-title">📋 订单队列</h3>
          <div class="order-list" v-if="orderStore.waitingOrders.length > 0">
            <div 
              v-for="order in orderStore.waitingOrders" 
              :key="order.id"
              class="order-card"
              :class="{ 'selected': orderStore.currentOrder?.id === order.id }"
              @click="selectOrder(order.id)"
            >
              <div class="order-header">
                <span class="customer-avatar">{{ order.customerAvatar }}</span>
                <span class="customer-name">{{ order.customerName }}</span>
              </div>
              <div class="order-steps">
                <span 
                  v-for="step in order.steps" 
                  :key="step"
                  class="step-badge"
                  :title="getStepName(step)"
                >
                  {{ getStepIcon(step) }}
                </span>
              </div>
              <div class="order-footer">
                <span class="order-price">💰 {{ order.basePrice }}</span>
                <span class="order-time">{{ formatTime(order.remainingTime) }}</span>
              </div>
            </div>
          </div>
          <div v-else class="empty-state">
            <p>等待新订单中...</p>
          </div>
        </div>
      </div>

      <div class="main-area">
        <div class="game-workstation">
          <h3 class="workstation-title">🍳 制作工作台</h3>
          
          <div class="workstation-grid">
            <div 
              class="workstation-item"
              :class="{ 
                'active': isHeatingActive || orderStore.preparation.currentStep === 'heat',
                'completed': orderStore.preparation.completedSteps.includes('heat')
              }"
              @click="handleHeaterClick"
            >
              <div class="workstation-icon">
                <div class="heater-visual">
                  <span class="flame" :class="{ 'burning': isHeatingActive }">🔥</span>
                  <span class="pan">🍳</span>
                </div>
              </div>
              <div class="workstation-name">加热炉</div>
              <div v-if="isHeatingActive" class="progress-display">
                <div class="progress-bar-small">
                  <div class="progress-fill-small" :style="{ width: heatProgress + '%' }"></div>
                </div>
                <span class="progress-text-small">{{ Math.round(heatProgress) }}%</span>
              </div>
              <div v-else-if="orderStore.preparation.completedSteps.includes('heat')" class="check-mark">✓</div>
            </div>

            <div 
              class="workstation-item"
              :class="{ 
                'active': isSpreadingActive || orderStore.preparation.currentStep === 'spread',
                'completed': orderStore.preparation.completedSteps.includes('spread')
              }"
              @click="handleBatterClick"
            >
              <div class="workstation-icon">
                <span class="batter-icon">🥣</span>
              </div>
              <div class="workstation-name">面糊桶</div>
              <div v-if="isSpreadingActive" class="progress-display">
                <div class="progress-bar-small">
                  <div class="progress-fill-small" :style="{ width: spreadProgress + '%' }"></div>
                </div>
                <span class="progress-text-small">{{ Math.round(spreadProgress) }}%</span>
              </div>
              <div v-else-if="orderStore.preparation.completedSteps.includes('spread')" class="check-mark">✓</div>
            </div>

            <div 
              class="workstation-item"
              :class="{ 
                'active': orderStore.preparation.currentStep === 'egg',
                'completed': eggAdded
              }"
              @click="handleEggClick"
            >
              <div class="workstation-icon">
                <span class="ingredient-icon">🥚</span>
              </div>
              <div class="workstation-name">鸡蛋</div>
              <div v-if="eggAdded" class="check-mark">✓</div>
            </div>

            <div 
              class="workstation-item"
              :class="{ 
                'active': orderStore.preparation.currentStep === 'sauce',
                'completed': sauceAdded
              }"
              @click="handleSauceClick"
            >
              <div class="workstation-icon">
                <span class="ingredient-icon">🫙</span>
              </div>
              <div class="workstation-name">酱料</div>
              <div v-if="sauceAdded" class="check-mark">✓</div>
            </div>

            <div 
              class="workstation-item toppings-item"
              :class="{ 'active': orderStore.preparation.currentStep === 'toppings' }"
            >
              <div class="workstation-name">配料盘</div>
              <div class="toppings-container">
                <div 
                  class="topping-option"
                  :class="{ 
                    'active': orderStore.preparation.currentStep === 'toppings' && !lettuceAdded,
                    'completed': lettuceAdded
                  }"
                  @click="handleLettuceClick"
                >
                  <span class="topping-icon-small">🥬</span>
                  <span class="topping-name-small">生菜</span>
                  <div v-if="lettuceAdded" class="check-mark-small">✓</div>
                </div>
                <div 
                  class="topping-option"
                  :class="{ 
                    'active': orderStore.preparation.currentStep === 'toppings' && !hamAdded && level >= 3,
                    'completed': hamAdded,
                    'locked': level < 3
                  }"
                  @click="handleHamClick"
                >
                  <span class="topping-icon-small">🥓</span>
                  <span class="topping-name-small">火腿</span>
                  <div v-if="hamAdded" class="check-mark-small">✓</div>
                  <div v-if="level < 3" class="lock-small">🔒</div>
                </div>
                <div 
                  class="topping-option"
                  :class="{ 
                    'active': orderStore.preparation.currentStep === 'toppings' && !cheeseAdded && level >= 4,
                    'completed': cheeseAdded,
                    'locked': level < 4
                  }"
                  @click="handleCheeseClick"
                >
                  <span class="topping-icon-small">🧀</span>
                  <span class="topping-name-small">芝士</span>
                  <div v-if="cheeseAdded" class="check-mark-small">✓</div>
                  <div v-if="level < 4" class="lock-small">🔒</div>
                </div>
              </div>
            </div>

            <div 
              class="workstation-item"
              :class="{ 
                'active': orderStore.preparation.currentStep === 'roll',
                'completed': orderStore.preparation.completedSteps.includes('roll')
              }"
              @click="handleRollClick"
            >
              <div class="workstation-icon">
                <span class="roll-icon">🌯</span>
              </div>
              <div class="workstation-name">卷饼</div>
              <div v-if="orderStore.preparation.completedSteps.includes('roll')" class="check-mark">✓</div>
            </div>

            <div 
              class="workstation-item"
              :class="{ 
                'active': orderStore.preparation.currentStep === 'serve',
                'completed': orderStore.preparation.completedSteps.includes('serve')
              }"
              @click="handleServeClick"
            >
              <div class="workstation-icon">
                <span class="serve-icon">🍽️</span>
              </div>
              <div class="workstation-name">出餐</div>
              <div v-if="orderStore.preparation.completedSteps.includes('serve')" class="check-mark">✓</div>
            </div>
          </div>
        </div>

        <div class="current-order-panel" v-if="orderStore.currentOrder">
          <h4 class="panel-title">当前订单 - {{ orderStore.currentOrder.customerName }}</h4>
          <div class="steps-progress">
            <div 
              v-for="(step, index) in orderStore.currentOrder.steps" 
              :key="step"
              class="step-indicator"
              :class="getStepStatus(step, index)"
            >
              <span class="step-indicator-icon">{{ getStepIcon(step) }}</span>
              <span class="step-indicator-name">{{ getStepName(step) }}</span>
            </div>
          </div>
          <div class="action-hint">
            <span v-if="orderStore.preparation.currentStep">
              当前步骤: <strong>{{ getStepName(orderStore.preparation.currentStep) }}</strong>
              <span v-if="orderStore.preparation.currentStep === 'heat'"> - 点击加热炉</span>
              <span v-else-if="orderStore.preparation.currentStep === 'spread'"> - 点击面糊桶</span>
              <span v-else-if="orderStore.preparation.currentStep === 'egg'"> - 点击鸡蛋</span>
              <span v-else-if="orderStore.preparation.currentStep === 'sauce'"> - 点击酱料</span>
              <span v-else-if="orderStore.preparation.currentStep === 'toppings'"> - 选择配料</span>
              <span v-else-if="orderStore.preparation.currentStep === 'roll'"> - 点击卷饼</span>
              <span v-else-if="orderStore.preparation.currentStep === 'serve'"> - 点击出餐</span>
            </span>
            <span v-else>
              👆 点击左侧订单开始制作
            </span>
          </div>
        </div>

        <div class="no-order-panel" v-else>
          <div class="no-order-icon">📋</div>
          <h3>选择订单开始制作</h3>
          <p>点击左侧订单队列中的订单</p>
        </div>
      </div>

      <div class="right-panel">
        <div class="completed-section">
          <h3 class="section-title success">✅ 已完成 ({{ orderStore.completedOrdersCount }})</h3>
          <div class="completed-list" v-if="completedOrdersDisplay.length > 0">
            <div 
              v-for="order in completedOrdersDisplay" 
              :key="order.id"
              class="completed-item success"
            >
              <span class="completed-avatar">{{ order.customerAvatar }}</span>
              <span class="completed-reward">+{{ order.basePrice }}💰</span>
            </div>
          </div>
          <div v-else class="empty-state">
            <p>还没有完成订单</p>
          </div>
        </div>

        <div class="failed-section">
          <h3 class="section-title failed">❌ 已失败 ({{ orderStore.failedOrdersCount }})</h3>
          <div class="completed-list" v-if="failedOrdersDisplay.length > 0">
            <div 
              v-for="order in failedOrdersDisplay" 
              :key="order.id"
              class="completed-item failed"
            >
              <span class="completed-avatar">{{ order.customerAvatar }}</span>
              <span class="completed-reward">超时了</span>
            </div>
          </div>
          <div v-else class="empty-state">
            <p>继续保持！</p>
          </div>
        </div>
      </div>
    </div>

    <div v-if="gameStore.isPaused" class="pause-overlay">
      <div class="pause-menu">
        <h2>游戏暂停</h2>
        <div class="pause-buttons">
          <button class="pause-btn resume" @click="togglePause">
            ▶️ 继续游戏
          </button>
          <button class="pause-btn quit" @click="handleBack">
            🏠 退出关卡
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted, watch } from 'vue'
import { useGameStore } from '../stores/gameStore'
import { useOrderStore } from '../stores/orderStore'
import { useInventoryStore } from '../stores/inventoryStore'
import type { OrderStep } from '../types'

const props = defineProps<{
  level: number
}>()

const emit = defineEmits<{
  (e: 'backToLevel'): void
  (e: 'gameOver', result: any): void
}>()

const gameStore = useGameStore()
const orderStore = useOrderStore()
const inventoryStore = useInventoryStore()

let gameLoop: number | null = null
let lastTime: number = 0
let orderTimer: number = 0
let nextOrderTime: number = 0

const isHeatingActive = ref(false)
const isSpreadingActive = ref(false)
const heatProgress = ref(0)
const spreadProgress = ref(0)

const eggAdded = ref(false)
const sauceAdded = ref(false)
const lettuceAdded = ref(false)
const hamAdded = ref(false)
const cheeseAdded = ref(false)

const completedOrdersDisplay = computed(() => {
  return orderStore.orders.filter(o => o.status === 'completed').slice(-5)
})

const failedOrdersDisplay = computed(() => {
  return orderStore.orders.filter(o => o.status === 'failed').slice(-5)
})

const formatTime = (seconds: number) => {
  const mins = Math.floor(Math.max(0, seconds) / 60)
  const secs = Math.floor(Math.max(0, seconds) % 60)
  return `${mins}:${secs.toString().padStart(2, '0')}`
}

const getStepName = (step: OrderStep): string => {
  const names: Record<OrderStep, string> = {
    heat: '加热',
    spread: '摊饼',
    egg: '打蛋',
    sauce: '刷酱',
    toppings: '加料',
    roll: '卷饼',
    serve: '出餐'
  }
  return names[step]
}

const getStepIcon = (step: OrderStep): string => {
  const icons: Record<OrderStep, string> = {
    heat: '🔥',
    spread: '🥄',
    egg: '🥚',
    sauce: '🫙',
    toppings: '🥬',
    roll: '🌯',
    serve: '🍽️'
  }
  return icons[step]
}

const getStepStatus = (step: OrderStep, index: number): string => {
  const completedSteps = orderStore.preparation.completedSteps
  const currentStep = orderStore.preparation.currentStep
  
  if (completedSteps.includes(step)) {
    return 'completed'
  }
  if (currentStep === step) {
    return 'current'
  }
  return 'upcoming'
}

const resetStepStates = () => {
  isHeatingActive.value = false
  isSpreadingActive.value = false
  heatProgress.value = 0
  spreadProgress.value = 0
  eggAdded.value = false
  sauceAdded.value = false
  lettuceAdded.value = false
  hamAdded.value = false
  cheeseAdded.value = false
}

const update = () => {
  if (gameStore.gameState !== 'playing' || gameStore.isPaused) {
    gameLoop = requestAnimationFrame(update)
    return
  }

  const currentTime = performance.now()
  const dt = (currentTime - lastTime) / 1000
  lastTime = currentTime

  gameStore.updateGameTime(dt)
  orderStore.updateOrderTimes(dt)

  if (isHeatingActive.value) {
    const speed = 30 * (1 + inventoryStore.getEquipmentLevel('pan') * 0.2)
    heatProgress.value += dt * speed
    
    if (heatProgress.value >= 100) {
      heatProgress.value = 100
      isHeatingActive.value = false
      orderStore.executeStep('heat')
    }
  }

  if (isSpreadingActive.value) {
    const speed = 25 * (1 + inventoryStore.getEquipmentLevel('spatula') * 0.25)
    spreadProgress.value += dt * speed
    
    if (spreadProgress.value >= 100) {
      spreadProgress.value = 100
      isSpreadingActive.value = false
      orderStore.executeStep('spread')
    }
  }

  orderTimer += dt
  if (orderTimer >= nextOrderTime && orderStore.waitingOrders.length < 3) {
    orderStore.addOrder(props.level)
    orderTimer = 0
    nextOrderTime = gameStore.currentLevelData.orderSpeed + Math.random() * 5
  }

  if (gameStore.timeRemaining <= 0) {
    endGame()
    return
  }

  gameLoop = requestAnimationFrame(update)
}

const startGame = () => {
  gameStore.startGame(props.level)
  orderStore.resetOrders()
  resetStepStates()
  lastTime = performance.now()
  orderTimer = 0
  nextOrderTime = 1

  orderStore.addOrder(props.level)

  if (gameLoop) cancelAnimationFrame(gameLoop)
  gameLoop = requestAnimationFrame(update)
}

const endGame = () => {
  if (gameLoop) {
    cancelAnimationFrame(gameLoop)
    gameLoop = null
  }

  const result = gameStore.calculateResult(
    orderStore.completedOrdersCount,
    orderStore.failedOrdersCount
  )

  gameStore.endGame()
  emit('gameOver', result)
}

const selectOrder = (orderId: string) => {
  if (orderStore.currentOrder) {
    resetStepStates()
  }
  
  orderStore.selectOrder(orderId)
  resetStepStates()
}

const handleHeaterClick = () => {
  if (!orderStore.currentOrder) return
  
  if (orderStore.preparation.currentStep === 'heat' && !isHeatingActive.value) {
    isHeatingActive.value = true
  }
}

const handleBatterClick = () => {
  if (!orderStore.currentOrder) return
  
  if (orderStore.preparation.currentStep === 'spread' && !isSpreadingActive.value) {
    isSpreadingActive.value = true
  }
}

const handleEggClick = () => {
  if (!orderStore.currentOrder) return
  
  if (orderStore.preparation.currentStep === 'egg' && !eggAdded.value) {
    eggAdded.value = true
    orderStore.executeStep('egg')
  }
}

const handleSauceClick = () => {
  if (!orderStore.currentOrder) return
  
  if (orderStore.preparation.currentStep === 'sauce' && !sauceAdded.value) {
    sauceAdded.value = true
    orderStore.executeStep('sauce')
  }
}

const handleLettuceClick = () => {
  if (!orderStore.currentOrder) return
  
  if (orderStore.preparation.currentStep === 'toppings' && !lettuceAdded.value) {
    if (orderStore.currentOrder.requiredIngredients.includes('lettuce')) {
      lettuceAdded.value = true
      orderStore.addIngredient('lettuce')
      checkAllToppingsAdded()
    }
  }
}

const handleHamClick = () => {
  if (!orderStore.currentOrder || props.level < 3) return
  
  if (orderStore.preparation.currentStep === 'toppings' && !hamAdded.value) {
    if (orderStore.currentOrder.requiredIngredients.includes('ham')) {
      hamAdded.value = true
      orderStore.addIngredient('ham')
      checkAllToppingsAdded()
    }
  }
}

const handleCheeseClick = () => {
  if (!orderStore.currentOrder || props.level < 4) return
  
  if (orderStore.preparation.currentStep === 'toppings' && !cheeseAdded.value) {
    if (orderStore.currentOrder.requiredIngredients.includes('cheese')) {
      cheeseAdded.value = true
      orderStore.addIngredient('cheese')
      checkAllToppingsAdded()
    }
  }
}

const checkAllToppingsAdded = () => {
  if (!orderStore.currentOrder) return
  
  const requiredToppings = orderStore.currentOrder.requiredIngredients.filter(
    id => ['lettuce', 'ham', 'cheese'].includes(id)
  )
  
  const addedCount = [
    lettuceAdded.value,
    hamAdded.value,
    cheeseAdded.value
  ].filter(Boolean).length
  
  if (requiredToppings.length === 0 || addedCount > 0) {
    orderStore.executeStep('toppings')
  }
}

const handleRollClick = () => {
  if (!orderStore.currentOrder) return
  
  if (orderStore.preparation.currentStep === 'roll') {
    orderStore.executeStep('roll')
  }
}

const handleServeClick = () => {
  if (!orderStore.currentOrder) return
  
  if (orderStore.preparation.currentStep === 'serve') {
    const order = orderStore.currentOrder
    const timeRatio = order.remainingTime / order.timeLimit
    const satisfactionBonus = Math.floor(timeRatio * 20)
    const finalPrice = order.basePrice + satisfactionBonus
    
    orderStore.executeStep('serve')
    
    if (!orderStore.currentOrder) {
      gameStore.addRevenue(finalPrice)
      gameStore.addSatisfaction(order.satisfaction)
      inventoryStore.addCoins(finalPrice)
      resetStepStates()
    }
  }
}

const togglePause = () => {
  if (gameStore.isPaused) {
    gameStore.resumeGame()
    lastTime = performance.now()
  } else {
    gameStore.pauseGame()
  }
}

const handleBack = () => {
  if (gameLoop) {
    cancelAnimationFrame(gameLoop)
    gameLoop = null
  }
  gameStore.endGame()
  emit('backToLevel')
}

watch(
  () => orderStore.currentOrder,
  (newOrder, oldOrder) => {
    if (oldOrder && !newOrder) {
      const completedOrder = orderStore.orders.find(o => o.id === oldOrder.id)
      if (completedOrder && completedOrder.status === 'completed') {
        resetStepStates()
      }
    }
  }
)

onMounted(() => {
  startGame()
})

onUnmounted(() => {
  if (gameLoop) {
    cancelAnimationFrame(gameLoop)
  }
})
</script>

<style scoped>
.game-page {
  width: 100%;
  height: 100vh;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  display: flex;
  flex-direction: column;
  overflow: hidden;
}

.game-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 15px 30px;
  background: rgba(255, 255, 255, 0.95);
  box-shadow: 0 2px 10px rgba(0, 0, 0, 0.1);
  flex-shrink: 0;
}

.header-left, .header-right {
  display: flex;
  align-items: center;
  gap: 20px;
}

.back-button, .pause-button {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  border: none;
  border-radius: 25px;
  padding: 12px 25px;
  color: white;
  cursor: pointer;
  display: flex;
  align-items: center;
  gap: 8px;
  transition: all 0.3s ease;
  font-size: 1rem;
}

.back-button:hover, .pause-button:hover {
  transform: translateY(-2px);
  box-shadow: 0 5px 15px rgba(102, 126, 234, 0.4);
}

.level-info {
  display: flex;
  align-items: center;
  gap: 15px;
}

.level-badge {
  background: linear-gradient(135deg, #FFD700 0%, #FFA500 100%);
  color: white;
  padding: 8px 20px;
  border-radius: 20px;
  font-weight: bold;
  font-size: 1.1rem;
}

.level-name {
  color: #333;
  font-weight: 500;
  font-size: 1.1rem;
}

.header-center {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 10px;
  flex: 1;
  max-width: 500px;
  margin: 0 30px;
}

.time-display {
  display: flex;
  align-items: center;
  gap: 10px;
  font-size: 1.4rem;
}

.time-value {
  font-weight: bold;
  color: #333;
  font-size: 1.5rem;
}

.time-value.warning {
  color: #f44336;
  animation: pulse 1s ease-in-out infinite;
}

.progress-bar {
  width: 100%;
  height: 25px;
  background: #e0e0e0;
  border-radius: 12px;
  overflow: hidden;
  position: relative;
}

.progress-fill {
  height: 100%;
  background: linear-gradient(135deg, #4CAF50 0%, #8BC34A 100%);
  border-radius: 12px;
  transition: width 0.3s ease;
}

.progress-text {
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  font-size: 0.9rem;
  font-weight: bold;
  color: white;
  text-shadow: 0 1px 2px rgba(0, 0, 0, 0.3);
  white-space: nowrap;
}

.game-body {
  display: flex;
  flex: 1;
  gap: 20px;
  padding: 20px;
  overflow: hidden;
}

.left-panel, .right-panel {
  width: 280px;
  background: rgba(255, 255, 255, 0.95);
  border-radius: 15px;
  padding: 20px;
  overflow-y: auto;
  flex-shrink: 0;
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.main-area {
  flex: 1;
  background: rgba(255, 255, 255, 0.95);
  border-radius: 15px;
  padding: 20px;
  display: flex;
  flex-direction: column;
  min-width: 0;
}

.section-title {
  margin: 0 0 15px 0;
  color: #764ba2;
  font-size: 1.2rem;
  text-align: center;
}

.section-title.success {
  color: #4CAF50;
}

.section-title.failed {
  color: #f44336;
}

.order-list {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.order-card {
  background: linear-gradient(135deg, #f8f9fa 0%, #e9ecef 100%);
  border-radius: 12px;
  padding: 15px;
  cursor: pointer;
  transition: all 0.3s ease;
  border: 2px solid transparent;
}

.order-card:hover {
  transform: translateX(5px);
  box-shadow: 0 3px 10px rgba(0, 0, 0, 0.1);
}

.order-card.selected {
  border-color: #667eea;
  background: linear-gradient(135deg, rgba(102, 126, 234, 0.1) 0%, rgba(118, 75, 162, 0.1) 100%);
}

.order-header {
  display: flex;
  align-items: center;
  gap: 10px;
  margin-bottom: 10px;
}

.customer-avatar {
  font-size: 1.8rem;
}

.customer-name {
  font-weight: bold;
  color: #333;
  font-size: 1rem;
}

.order-steps {
  display: flex;
  gap: 5px;
  flex-wrap: wrap;
  margin-bottom: 10px;
}

.step-badge {
  font-size: 0.9rem;
  background: white;
  padding: 3px 6px;
  border-radius: 4px;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
}

.order-footer {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.order-price {
  font-weight: bold;
  color: #4CAF50;
  font-size: 1.1rem;
}

.order-time {
  color: #666;
  font-size: 0.9rem;
}

.empty-state {
  text-align: center;
  color: #999;
  padding: 30px 20px;
  font-size: 0.95rem;
}

.game-workstation {
  flex: 1;
  display: flex;
  flex-direction: column;
}

.workstation-title {
  margin: 0 0 20px 0;
  color: #667eea;
  font-size: 1.3rem;
  text-align: center;
}

.workstation-grid {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  grid-auto-rows: minmax(140px, auto);
  gap: 15px;
  flex: 1;
}

.workstation-item {
  background: linear-gradient(135deg, #f8f9fa 0%, #ffffff 100%);
  border-radius: 15px;
  padding: 15px;
  cursor: pointer;
  transition: all 0.3s ease;
  border: 3px solid #e0e0e0;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  position: relative;
}

.workstation-item:hover:not(.completed) {
  transform: translateY(-5px);
  box-shadow: 0 8px 20px rgba(0, 0, 0, 0.15);
}

.workstation-item.active {
  border-color: #667eea;
  background: linear-gradient(135deg, rgba(102, 126, 234, 0.1) 0%, rgba(118, 75, 162, 0.05) 100%);
  animation: glow 1.5s ease-in-out infinite;
}

.workstation-item.completed {
  border-color: #4CAF50;
  background: linear-gradient(135deg, rgba(76, 175, 80, 0.1) 0%, rgba(139, 195, 74, 0.05) 100%);
}

.workstation-item.toppings-item {
  grid-column: span 2;
}

.workstation-icon {
  font-size: 3rem;
  margin-bottom: 10px;
  display: flex;
  align-items: center;
  justify-content: center;
  height: 80px;
}

.heater-visual {
  position: relative;
  display: flex;
  flex-direction: column;
  align-items: center;
}

.flame {
  font-size: 2rem;
  position: absolute;
  top: -20px;
  opacity: 0;
  transition: all 0.3s ease;
}

.flame.burning {
  opacity: 1;
  animation: flame-flicker 0.3s ease-in-out infinite alternate;
}

.pan {
  font-size: 3rem;
}

.batter-icon, .ingredient-icon, .roll-icon, .serve-icon {
  font-size: 3rem;
}

.workstation-name {
  font-size: 1rem;
  color: #333;
  font-weight: 600;
  margin-bottom: 8px;
}

.progress-display {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 5px;
  width: 100%;
}

.progress-bar-small {
  width: 80%;
  height: 10px;
  background: #e0e0e0;
  border-radius: 5px;
  overflow: hidden;
}

.progress-fill-small {
  height: 100%;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  border-radius: 5px;
  transition: width 0.1s linear;
}

.progress-text-small {
  font-size: 0.85rem;
  color: #666;
  font-weight: bold;
}

.check-mark {
  position: absolute;
  top: 10px;
  right: 10px;
  background: #4CAF50;
  color: white;
  width: 28px;
  height: 28px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 1rem;
  font-weight: bold;
}

.toppings-container {
  display: flex;
  gap: 15px;
  margin-top: 10px;
}

.topping-option {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 10px;
  border-radius: 10px;
  cursor: pointer;
  transition: all 0.3s ease;
  border: 2px solid #e0e0e0;
  background: white;
  position: relative;
  min-width: 70px;
}

.topping-option:hover:not(.locked) {
  transform: translateY(-3px);
  box-shadow: 0 3px 10px rgba(0, 0, 0, 0.1);
}

.topping-option.active {
  border-color: #667eea;
  background: rgba(102, 126, 234, 0.1);
  animation: glow 1.5s ease-in-out infinite;
}

.topping-option.completed {
  border-color: #4CAF50;
  background: rgba(76, 175, 80, 0.1);
}

.topping-option.locked {
  opacity: 0.6;
  cursor: not-allowed;
}

.topping-icon-small {
  font-size: 2rem;
  margin-bottom: 5px;
}

.topping-name-small {
  font-size: 0.85rem;
  color: #666;
  font-weight: 500;
}

.check-mark-small {
  position: absolute;
  top: 3px;
  right: 3px;
  background: #4CAF50;
  color: white;
  width: 20px;
  height: 20px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 0.7rem;
  font-weight: bold;
}

.lock-small {
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  font-size: 1.5rem;
  opacity: 0.8;
}

.current-order-panel {
  background: linear-gradient(135deg, #f5f7fa 0%, #e9ecef 100%);
  border-radius: 12px;
  padding: 20px;
  margin-top: 20px;
  flex-shrink: 0;
}

.panel-title {
  margin: 0 0 15px 0;
  color: #333;
  font-size: 1.1rem;
}

.steps-progress {
  display: flex;
  justify-content: center;
  align-items: center;
  gap: 10px;
  margin-bottom: 15px;
  flex-wrap: wrap;
}

.step-indicator {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 10px 15px;
  border-radius: 10px;
  transition: all 0.3s ease;
}

.step-indicator.completed {
  background: rgba(76, 175, 80, 0.2);
}

.step-indicator.current {
  background: rgba(102, 126, 234, 0.2);
  animation: pulse 1s ease-in-out infinite;
}

.step-indicator.upcoming {
  background: rgba(224, 224, 224, 0.3);
  opacity: 0.6;
}

.step-indicator-icon {
  font-size: 1.5rem;
  margin-bottom: 5px;
}

.step-indicator-name {
  font-size: 0.8rem;
  color: #666;
}

.action-hint {
  text-align: center;
  padding: 12px;
  background: white;
  border-radius: 8px;
  color: #666;
  font-size: 0.95rem;
}

.action-hint strong {
  color: #667eea;
}

.no-order-panel {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  flex: 1;
  text-align: center;
  color: #666;
  padding: 40px;
}

.no-order-icon {
  font-size: 5rem;
  margin-bottom: 20px;
}

.no-order-panel h3 {
  margin: 0 0 15px 0;
  color: #333;
  font-size: 1.4rem;
}

.no-order-panel p {
  margin: 5px 0;
  font-size: 1rem;
}

.completed-list {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.completed-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 12px;
  border-radius: 10px;
}

.completed-item.success {
  background: linear-gradient(135deg, rgba(76, 175, 80, 0.1) 0%, rgba(139, 195, 74, 0.05) 100%);
  border-left: 4px solid #4CAF50;
}

.completed-item.failed {
  background: linear-gradient(135deg, rgba(244, 67, 54, 0.1) 0%, rgba(255, 152, 0, 0.05) 100%);
  border-left: 4px solid #f44336;
  opacity: 0.7;
}

.completed-avatar {
  font-size: 1.5rem;
}

.completed-reward {
  font-weight: bold;
  color: #4CAF50;
  font-size: 0.95rem;
}

.failed .completed-reward {
  color: #f44336;
}

.pause-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.7);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1000;
}

.pause-menu {
  background: white;
  border-radius: 20px;
  padding: 50px;
  text-align: center;
}

.pause-menu h2 {
  margin: 0 0 40px 0;
  color: #764ba2;
  font-size: 1.8rem;
}

.pause-buttons {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.pause-btn {
  border: none;
  border-radius: 25px;
  padding: 18px 50px;
  font-size: 1.2rem;
  cursor: pointer;
  transition: all 0.3s ease;
}

.pause-btn.resume {
  background: linear-gradient(135deg, #4CAF50 0%, #8BC34A 100%);
  color: white;
}

.pause-btn.quit {
  background: #f5f5f5;
  color: #666;
}

.pause-btn:hover {
  transform: translateY(-3px);
  box-shadow: 0 5px 15px rgba(0, 0, 0, 0.2);
}

@keyframes pulse {
  0%, 100% {
    opacity: 1;
  }
  50% {
    opacity: 0.6;
  }
}

@keyframes glow {
  0%, 100% { 
    box-shadow: 0 0 10px rgba(102, 126, 234, 0.3); 
  }
  50% { 
    box-shadow: 0 0 30px rgba(102, 126, 234, 0.6); 
  }
}

@keyframes flame-flicker {
  0% { transform: scale(1) translateY(0); }
  100% { transform: scale(1.1) translateY(-3px); }
}
</style>
