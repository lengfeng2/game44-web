<template>
  <div class="game-page" ref="gameContainer">
    <!-- 游戏头部信息 -->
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

    <!-- 主游戏区域 -->
    <div class="game-main">
      <!-- 订单队列区域 -->
      <div class="order-queue">
        <h3 class="queue-title">📋 订单队列</h3>
        <div class="order-list">
          <div 
            v-for="order in orderStore.waitingOrders" 
            :key="order.id"
            class="order-card waiting"
            @click="selectOrder(order.id)"
          >
            <div class="order-customer">
              <span class="customer-avatar">{{ order.customerAvatar }}</span>
              <span class="customer-name">{{ order.customerName }}</span>
            </div>
            <div class="order-details">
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
              <div class="order-price">💰 {{ order.basePrice }}</div>
            </div>
            <div class="order-timer">
              <div 
                class="timer-bar"
                :style="{ 
                  width: (order.remainingTime / order.timeLimit) * 100 + '%',
                  backgroundColor: order.remainingTime / order.timeLimit > 0.5 ? '#4CAF50' : 
                                   order.remainingTime / order.timeLimit > 0.2 ? '#FF9800' : '#f44336'
                }"
              ></div>
              <span class="timer-text">{{ formatTime(order.remainingTime) }}</span>
            </div>
          </div>
        </div>
        <div v-if="orderStore.waitingOrders.length === 0" class="empty-queue">
          <p>暂无新订单</p>
        </div>
      </div>

      <!-- 游戏制作区域 -->
      <div class="game-area">
        <canvas ref="canvasElement" class="game-canvas"></canvas>
        
        <!-- 制作控制面板 -->
        <div v-if="orderStore.currentOrder" class="control-panel">
          <div class="current-order-info">
            <div class="order-header">
              <span class="customer-avatar">{{ orderStore.currentOrder.customerAvatar }}</span>
              <div class="order-info-text">
                <span class="customer-name">{{ orderStore.currentOrder.customerName }} 的订单</span>
                <span class="order-price">💰 {{ orderStore.currentOrder.basePrice }}</span>
              </div>
            </div>
            
            <div class="steps-progress">
              <div 
                v-for="(step, index) in orderStore.currentOrder.steps" 
                :key="step"
                class="step-indicator"
                :class="{
                  'completed': index < orderStore.preparation.completedSteps.length,
                  'current': index === orderStore.preparation.completedSteps.length,
                  'upcoming': index > orderStore.preparation.completedSteps.length
                }"
              >
                <div class="step-icon">{{ getStepIcon(step) }}</div>
                <div class="step-name">{{ getStepName(step) }}</div>
                <div class="step-line" v-if="index < orderStore.currentOrder.steps.length - 1"></div>
              </div>
            </div>
          </div>

          <!-- 操作按钮 -->
          <div class="action-buttons">
            <!-- 加热按钮 -->
            <button 
              v-if="orderStore.preparation.currentStep === 'heat'"
              class="action-btn heat-btn"
              :class="{ 'active': orderStore.preparation.isHeating }"
              @mousedown="startHeating"
              @mouseup="stopHeating"
              @mouseleave="stopHeating"
            >
              <span class="btn-icon">🔥</span>
              <span class="btn-text">加热平底锅</span>
              <div class="progress-ring" v-if="orderStore.preparation.isHeating">
                <svg width="60" height="60">
                  <circle cx="30" cy="30" r="25" fill="none" stroke="#FF9800" stroke-width="5" stroke-dasharray="157" :stroke-dashoffset="157 - (orderStore.preparation.heatProgress / 100) * 157"/>
                </svg>
              </div>
            </button>

            <!-- 摊饼按钮 -->
            <button 
              v-if="orderStore.preparation.currentStep === 'spread'"
              class="action-btn spread-btn"
              :class="{ 'active': orderStore.preparation.isSpreading }"
              @mousedown="startSpreading"
              @mouseup="stopSpreading"
              @mouseleave="stopSpreading"
            >
              <span class="btn-icon">🥄</span>
              <span class="btn-text">摊开面糊</span>
              <div class="progress-ring" v-if="orderStore.preparation.isSpreading">
                <svg width="60" height="60">
                  <circle cx="30" cy="30" r="25" fill="none" stroke="#8BC34A" stroke-width="5" stroke-dasharray="157" :stroke-dashoffset="157 - (orderStore.preparation.spreadProgress / 100) * 157"/>
                </svg>
              </div>
            </button>

            <!-- 打蛋按钮 -->
            <button 
              v-if="orderStore.preparation.currentStep === 'egg'"
              class="action-btn egg-btn"
              @click="executeStep('egg')"
            >
              <span class="btn-icon">🥚</span>
              <span class="btn-text">打鸡蛋</span>
            </button>

            <!-- 刷酱按钮 -->
            <button 
              v-if="orderStore.preparation.currentStep === 'sauce'"
              class="action-btn sauce-btn"
              @click="executeStep('sauce')"
            >
              <span class="btn-icon">🫙</span>
              <span class="btn-text">刷酱料</span>
            </button>

            <!-- 加料按钮区域 -->
            <div v-if="orderStore.preparation.currentStep === 'toppings'" class="toppings-section">
              <p class="toppings-label">选择配料:</p>
              <div class="toppings-buttons">
                <button 
                  v-for="ingredient in availableToppings" 
                  :key="ingredient.id"
                  class="topping-btn"
                  :class="{ 'selected': orderStore.preparation.ingredients.includes(ingredient.id) }"
                  @click="addIngredient(ingredient.id)"
                >
                  <span class="topping-icon">{{ ingredient.icon }}</span>
                  <span class="topping-name">{{ ingredient.name }}</span>
                </button>
              </div>
              <button 
                class="confirm-btn"
                @click="confirmToppings"
                :disabled="!allToppingsAdded"
              >
                确认加料
              </button>
            </div>

            <!-- 卷饼按钮 -->
            <button 
              v-if="orderStore.preparation.currentStep === 'roll'"
              class="action-btn roll-btn"
              @click="executeStep('roll')"
            >
              <span class="btn-icon">🌯</span>
              <span class="btn-text">卷煎饼</span>
            </button>

            <!-- 出餐按钮 -->
            <button 
              v-if="orderStore.preparation.currentStep === 'serve'"
              class="action-btn serve-btn"
              @click="executeStep('serve')"
            >
              <span class="btn-icon">🍽️</span>
              <span class="btn-text">出餐</span>
            </button>
          </div>
        </div>

        <!-- 空状态提示 -->
        <div v-else class="no-order-message">
          <div class="message-icon">👆</div>
          <p>点击左侧订单开始制作</p>
        </div>
      </div>

      <!-- 已完成订单区域 -->
      <div class="completed-orders">
        <h3 class="section-title">✅ 已完成 ({{ orderStore.completedOrdersCount }})</h3>
        <div class="completed-list">
          <div 
            v-for="order in completedOrdersDisplay" 
            :key="order.id"
            class="completed-card success"
          >
            <span class="customer-avatar">{{ order.customerAvatar }}</span>
            <span class="reward">+{{ order.basePrice }}💰</span>
          </div>
        </div>

        <h3 class="section-title failed">❌ 已失败 ({{ orderStore.failedOrdersCount }})</h3>
        <div class="completed-list">
          <div 
            v-for="order in failedOrdersDisplay" 
            :key="order.id"
            class="completed-card failed"
          >
            <span class="customer-avatar">{{ order.customerAvatar }}</span>
            <span class="reward">超时了 😢</span>
          </div>
        </div>
      </div>
    </div>

    <!-- 暂停遮罩 -->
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
import { ref, computed, onMounted, onUnmounted, watch, nextTick } from 'vue'
import { useGameStore } from '../stores/gameStore'
import { useOrderStore } from '../stores/orderStore'
import { useInventoryStore } from '../stores/inventoryStore'
import * as PIXI from 'pixi.js'
import type { OrderStep, Ingredient } from '../types'

const props = defineProps<{
  level: number
}>()

const emit = defineEmits<{
  (e: 'backToLevel'): void
  (e: 'gameOver', result: any): void
}>()

const gameContainer = ref<HTMLElement | null>(null)
const canvasElement = ref<HTMLCanvasElement | null>(null)

const gameStore = useGameStore()
const orderStore = useOrderStore()
const inventoryStore = useInventoryStore()

let app: PIXI.Application | null = null
let gameLoop: number | null = null
let lastTime: number = 0
let orderTimer: number = 0
let nextOrderTime: number = 0

// 加热和摊饼状态
const isHeating = ref(false)
const isSpreading = ref(false)

// 可用配料
const availableToppings = computed<Ingredient[]>(() => {
  const toppings: Ingredient[] = []
  if (orderStore.currentOrder?.requiredIngredients.includes('lettuce')) {
    toppings.push(inventoryStore.ingredients.find(i => i.id === 'lettuce')!)
  }
  if (orderStore.currentOrder?.requiredIngredients.includes('ham')) {
    toppings.push(inventoryStore.ingredients.find(i => i.id === 'ham')!)
  }
  if (orderStore.currentOrder?.requiredIngredients.includes('cheese')) {
    toppings.push(inventoryStore.ingredients.find(i => i.id === 'cheese')!)
  }
  return toppings
})

// 检查是否所有配料都已添加
const allToppingsAdded = computed(() => {
  if (!orderStore.currentOrder) return false
  const requiredToppings = orderStore.currentOrder.requiredIngredients.filter(
    id => ['lettuce', 'ham', 'cheese'].includes(id)
  )
  return requiredToppings.every(id => orderStore.preparation.ingredients.includes(id))
})

// 显示的已完成订单
const completedOrdersDisplay = computed(() => {
  return orderStore.orders.filter(o => o.status === 'completed').slice(-5)
})

// 显示的失败订单
const failedOrdersDisplay = computed(() => {
  return orderStore.orders.filter(o => o.status === 'failed').slice(-5)
})

// 格式化时间
const formatTime = (seconds: number) => {
  const mins = Math.floor(Math.max(0, seconds) / 60)
  const secs = Math.floor(Math.max(0, seconds) % 60)
  return `${mins}:${secs.toString().padStart(2, '0')}`
}

// 获取步骤名称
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

// 获取步骤图标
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

// 初始化PixiJS应用
const initPixi = async () => {
  if (!canvasElement.value || !gameContainer.value) return

  const width = gameContainer.value.offsetWidth * 0.5
  const height = gameContainer.value.offsetHeight - 150

  app = new PIXI.Application({
    canvas: canvasElement.value,
    width,
    height,
    backgroundColor: 0xf5f5f5,
    antialias: true
  })

  // 创建游戏场景
  createGameScene()
}

// 创建游戏场景
const createGameScene = () => {
  if (!app) return

  // 创建平底锅
  const pan = new PIXI.Graphics()
  pan.beginFill(0x333333)
  pan.drawCircle(app.screen.width / 2, app.screen.height / 2, 120)
  pan.endFill()
  pan.name = 'pan'
  app.stage.addChild(pan)

  // 平底锅边缘
  const panEdge = new PIXI.Graphics()
  panEdge.lineStyle(8, 0x555555)
  panEdge.drawCircle(app.screen.width / 2, app.screen.height / 2, 120)
  panEdge.endFill()
  app.stage.addChild(panEdge)

  // 平底锅把手
  const handle = new PIXI.Graphics()
  handle.beginFill(0x666666)
  handle.drawRoundedRect(
    app.screen.width / 2 + 100,
    app.screen.height / 2 - 15,
    80,
    30,
    10
  )
  handle.endFill()
  app.stage.addChild(handle)

  // 加热效果（初始隐藏）
  const heatEffect = new PIXI.Graphics()
  heatEffect.beginFill(0xFF6600, 0.5)
  heatEffect.drawCircle(app.screen.width / 2, app.screen.height / 2, 115)
  heatEffect.endFill()
  heatEffect.alpha = 0
  heatEffect.name = 'heatEffect'
  app.stage.addChild(heatEffect)

  // 煎饼（初始隐藏）
  const pancake = new PIXI.Graphics()
  pancake.beginFill(0xF4A460)
  pancake.drawCircle(app.screen.width / 2, app.screen.height / 2, 100)
  pancake.endFill()
  pancake.alpha = 0
  pancake.name = 'pancake'
  app.stage.addChild(pancake)
}

// 更新加热效果
const updateHeatEffect = (progress: number) => {
  if (!app) return
  const heatEffect = app.stage.getChildByName('heatEffect') as PIXI.Graphics
  const pancake = app.stage.getChildByName('pancake') as PIXI.Graphics

  if (heatEffect) {
    heatEffect.alpha = progress / 100 * 0.7
  }

  if (pancake && progress > 50) {
    pancake.alpha = (progress - 50) / 50
  }
}

// 更新摊饼效果
const updateSpreadEffect = (progress: number) => {
  if (!app) return
  const pancake = app.stage.getChildByName('pancake') as PIXI.Graphics
  if (pancake) {
    // 可以在这里添加摊饼的动画效果
    pancake.scale.set(0.8 + progress / 100 * 0.4)
  }
}

// 游戏循环
const update = (delta: number) => {
  if (gameStore.gameState !== 'playing' || gameStore.isPaused) return

  const currentTime = performance.now()
  const dt = (currentTime - lastTime) / 1000
  lastTime = currentTime

  // 更新游戏时间
  gameStore.updateGameTime(dt)

  // 更新订单时间
  orderStore.updateOrderTimes(dt)

  // 更新加热进度
  if (isHeating.value) {
    const speed = 50 * (1 + inventoryStore.getEquipmentLevel('pan') * 0.2)
    orderStore.updateHeatProgress(dt * speed)
    updateHeatEffect(orderStore.preparation.heatProgress)
  }

  // 更新摊饼进度
  if (isSpreading.value) {
    const speed = 40 * (1 + inventoryStore.getEquipmentLevel('spatula') * 0.25)
    orderStore.updateSpreadProgress(dt * speed)
    updateSpreadEffect(orderStore.preparation.spreadProgress)
  }

  // 生成新订单
  orderTimer += dt
  if (orderTimer >= nextOrderTime && orderStore.waitingOrders.length < 3) {
    orderStore.addOrder(props.level)
    orderTimer = 0
    nextOrderTime = gameStore.currentLevelData.orderSpeed + Math.random() * 5
  }

  // 检查游戏结束
  if (gameStore.timeRemaining <= 0) {
    endGame()
  }
}

// 开始游戏
const startGame = () => {
  gameStore.startGame(props.level)
  orderStore.resetOrders()
  lastTime = performance.now()
  orderTimer = 0
  nextOrderTime = 3 // 3秒后生成第一个订单

  // 启动游戏循环
  if (gameLoop) cancelAnimationFrame(gameLoop)
  
  const loop = () => {
    update(1)
    gameLoop = requestAnimationFrame(loop)
  }
  gameLoop = requestAnimationFrame(loop)
}

// 结束游戏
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

// 选择订单
const selectOrder = (orderId: string) => {
  orderStore.selectOrder(orderId)
}

// 执行步骤
const executeStep = (step: OrderStep) => {
  orderStore.executeStep(step)
}

// 添加配料
const addIngredient = (ingredientId: string) => {
  orderStore.addIngredient(ingredientId)
}

// 确认加料
const confirmToppings = () => {
  if (allToppingsAdded.value) {
    orderStore.executeStep('toppings')
  }
}

// 开始加热
const startHeating = () => {
  isHeating.value = true
  orderStore.startHeating()
}

// 停止加热
const stopHeating = () => {
  isHeating.value = false
}

// 开始摊饼
const startSpreading = () => {
  isSpreading.value = true
  orderStore.startSpreading()
}

// 停止摊饼
const stopSpreading = () => {
  isSpreading.value = false
}

// 暂停/继续
const togglePause = () => {
  if (gameStore.isPaused) {
    gameStore.resumeGame()
  } else {
    gameStore.pauseGame()
  }
}

// 返回关卡选择
const handleBack = () => {
  if (gameLoop) {
    cancelAnimationFrame(gameLoop)
    gameLoop = null
  }
  gameStore.endGame()
  emit('backToLevel')
}

// 监听订单完成
watch(
  () => orderStore.currentOrder,
  (newOrder, oldOrder) => {
    // 如果订单从有到无，说明完成了
    if (oldOrder && !newOrder) {
      const completedOrder = orderStore.orders.find(o => o.id === oldOrder.id)
      if (completedOrder && completedOrder.status === 'completed') {
        // 添加收入
        const timeRatio = completedOrder.remainingTime / completedOrder.timeLimit
        const satisfactionBonus = Math.floor(timeRatio * 20)
        const finalPrice = completedOrder.basePrice + satisfactionBonus
        
        gameStore.addRevenue(finalPrice)
        gameStore.addSatisfaction(completedOrder.satisfaction)
        inventoryStore.addCoins(finalPrice)

        // 检查是否达到目标
        if (gameStore.revenue >= gameStore.currentLevelData.targetRevenue) {
          // 可以提前结束或者继续
        }
      }
    }
  }
)

// 组件挂载
onMounted(async () => {
  await nextTick()
  await initPixi()
  startGame()
})

// 组件卸载
onUnmounted(() => {
  if (gameLoop) {
    cancelAnimationFrame(gameLoop)
  }
  if (app) {
    app.destroy(true)
  }
})
</script>

<style scoped>
.game-page {
  width: 100%;
  height: 100%;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  display: flex;
  flex-direction: column;
  overflow: hidden;
}

.game-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 15px 20px;
  background: rgba(255, 255, 255, 0.95);
  box-shadow: 0 2px 10px rgba(0, 0, 0, 0.1);
}

.header-left, .header-right {
  display: flex;
  align-items: center;
  gap: 15px;
}

.back-button, .pause-button {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  border: none;
  border-radius: 25px;
  padding: 10px 20px;
  color: white;
  cursor: pointer;
  display: flex;
  align-items: center;
  gap: 8px;
  transition: all 0.3s ease;
  font-size: 0.95rem;
}

.back-button:hover, .pause-button:hover {
  transform: translateY(-2px);
  box-shadow: 0 5px 15px rgba(102, 126, 234, 0.4);
}

.level-info {
  display: flex;
  align-items: center;
  gap: 10px;
}

.level-badge {
  background: linear-gradient(135deg, #FFD700 0%, #FFA500 100%);
  color: white;
  padding: 5px 15px;
  border-radius: 15px;
  font-weight: bold;
}

.level-name {
  color: #333;
  font-weight: 500;
}

.header-center {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8px;
  flex: 1;
  max-width: 400px;
}

.time-display {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 1.2rem;
}

.time-value {
  font-weight: bold;
  color: #333;
  font-size: 1.3rem;
}

.time-value.warning {
  color: #f44336;
  animation: pulse 1s ease-in-out infinite;
}

.progress-bar {
  width: 100%;
  height: 20px;
  background: #e0e0e0;
  border-radius: 10px;
  overflow: hidden;
  position: relative;
}

.progress-fill {
  height: 100%;
  background: linear-gradient(135deg, #4CAF50 0%, #8BC34A 100%);
  border-radius: 10px;
  transition: width 0.3s ease;
}

.progress-text {
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  font-size: 0.85rem;
  font-weight: bold;
  color: white;
  text-shadow: 0 1px 2px rgba(0, 0, 0, 0.3);
  white-space: nowrap;
}

.game-main {
  display: flex;
  flex: 1;
  gap: 20px;
  padding: 20px;
  overflow: hidden;
}

.order-queue, .completed-orders {
  width: 250px;
  background: rgba(255, 255, 255, 0.95);
  border-radius: 15px;
  padding: 15px;
  overflow-y: auto;
  display: flex;
  flex-direction: column;
}

.queue-title, .section-title {
  margin: 0 0 15px 0;
  color: #764ba2;
  font-size: 1.1rem;
  text-align: center;
}

.section-title.failed {
  color: #f44336;
}

.order-list, .completed-list {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.order-card {
  background: #f8f9fa;
  border-radius: 10px;
  padding: 12px;
  cursor: pointer;
  transition: all 0.3s ease;
  border: 2px solid transparent;
}

.order-card:hover {
  background: #e9ecef;
  transform: translateX(5px);
}

.order-card.waiting {
  border-left: 4px solid #FF9800;
}

.order-customer {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 8px;
}

.customer-avatar {
  font-size: 1.5rem;
}

.customer-name {
  font-weight: bold;
  color: #333;
}

.order-details {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 8px;
}

.order-steps {
  display: flex;
  gap: 3px;
}

.step-badge {
  font-size: 0.8rem;
  background: #e0e0e0;
  padding: 2px 5px;
  border-radius: 3px;
}

.order-price {
  font-weight: bold;
  color: #4CAF50;
}

.order-timer {
  position: relative;
}

.timer-bar {
  height: 4px;
  background: #e0e0e0;
  border-radius: 2px;
  overflow: hidden;
  margin-bottom: 3px;
}

.timer-text {
  font-size: 0.8rem;
  color: #666;
}

.empty-queue {
  text-align: center;
  color: #999;
  padding: 20px;
}

.game-area {
  flex: 1;
  display: flex;
  flex-direction: column;
  background: rgba(255, 255, 255, 0.95);
  border-radius: 15px;
  padding: 15px;
  position: relative;
}

.game-canvas {
  width: 100%;
  flex: 1;
  border-radius: 10px;
  background: #f5f5f5;
}

.control-panel {
  margin-top: 15px;
  background: #f8f9fa;
  border-radius: 10px;
  padding: 15px;
}

.current-order-info {
  margin-bottom: 15px;
}

.order-header {
  display: flex;
  align-items: center;
  gap: 10px;
  margin-bottom: 15px;
}

.order-info-text {
  display: flex;
  flex-direction: column;
}

.steps-progress {
  display: flex;
  justify-content: center;
  align-items: center;
  gap: 5px;
  margin-bottom: 15px;
}

.step-indicator {
  display: flex;
  flex-direction: column;
  align-items: center;
  position: relative;
}

.step-indicator.completed .step-icon {
  background: #4CAF50;
  color: white;
}

.step-indicator.current .step-icon {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
  animation: pulse 1.5s ease-in-out infinite;
}

.step-indicator.upcoming .step-icon {
  background: #e0e0e0;
  color: #999;
}

.step-icon {
  width: 40px;
  height: 40px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 1.2rem;
  margin-bottom: 5px;
  transition: all 0.3s ease;
}

.step-name {
  font-size: 0.75rem;
  color: #666;
  white-space: nowrap;
}

.step-line {
  position: absolute;
  top: 20px;
  left: 100%;
  width: 30px;
  height: 2px;
  background: #e0e0e0;
  margin-left: 5px;
}

.step-indicator.completed .step-line {
  background: #4CAF50;
}

.action-buttons {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
  justify-content: center;
}

.action-btn {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  border: none;
  border-radius: 10px;
  padding: 15px 25px;
  color: white;
  cursor: pointer;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 5px;
  transition: all 0.3s ease;
  min-width: 100px;
  position: relative;
}

.action-btn:hover {
  transform: translateY(-2px);
  box-shadow: 0 5px 15px rgba(0, 0, 0, 0.2);
}

.action-btn:active {
  transform: translateY(0);
}

.action-btn.active {
  background: linear-gradient(135deg, #FF9800 0%, #FF5722 100%);
}

.btn-icon {
  font-size: 1.8rem;
}

.btn-text {
  font-size: 0.9rem;
  font-weight: bold;
}

.progress-ring {
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  pointer-events: none;
}

.progress-ring svg {
  transform: rotate(-90deg);
}

.toppings-section {
  width: 100%;
  text-align: center;
}

.toppings-label {
  margin: 0 0 10px 0;
  color: #333;
  font-weight: bold;
}

.toppings-buttons {
  display: flex;
  gap: 10px;
  justify-content: center;
  margin-bottom: 15px;
}

.topping-btn {
  background: #f5f5f5;
  border: 2px solid #e0e0e0;
  border-radius: 10px;
  padding: 10px 20px;
  cursor: pointer;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 5px;
  transition: all 0.3s ease;
}

.topping-btn:hover {
  background: #e9ecef;
}

.topping-btn.selected {
  background: linear-gradient(135deg, #4CAF50 0%, #8BC34A 100%);
  border-color: #4CAF50;
  color: white;
}

.topping-icon {
  font-size: 1.5rem;
}

.topping-name {
  font-size: 0.85rem;
}

.confirm-btn {
  background: linear-gradient(135deg, #4CAF50 0%, #8BC34A 100%);
  border: none;
  border-radius: 25px;
  padding: 12px 30px;
  color: white;
  cursor: pointer;
  font-size: 1rem;
  font-weight: bold;
  transition: all 0.3s ease;
}

.confirm-btn:hover:not(:disabled) {
  transform: scale(1.05);
}

.confirm-btn:disabled {
  background: #ccc;
  cursor: not-allowed;
}

.no-order-message {
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  text-align: center;
  color: #999;
}

.message-icon {
  font-size: 3rem;
  margin-bottom: 10px;
}

.completed-card {
  background: #f8f9fa;
  border-radius: 8px;
  padding: 10px;
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.completed-card.success {
  border-left: 4px solid #4CAF50;
}

.completed-card.failed {
  border-left: 4px solid #f44336;
  opacity: 0.7;
}

.reward {
  font-weight: bold;
  color: #4CAF50;
  font-size: 0.9rem;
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
  padding: 40px;
  text-align: center;
}

.pause-menu h2 {
  margin: 0 0 30px 0;
  color: #764ba2;
}

.pause-buttons {
  display: flex;
  flex-direction: column;
  gap: 15px;
}

.pause-btn {
  border: none;
  border-radius: 25px;
  padding: 15px 40px;
  font-size: 1.1rem;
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
  transform: translateY(-2px);
}

@keyframes pulse {
  0%, 100% {
    opacity: 1;
  }
  50% {
    opacity: 0.6;
  }
}
</style>
