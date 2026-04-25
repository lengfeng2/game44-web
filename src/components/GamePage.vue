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
          <div class="tools-section">
            <h4 class="subsection-title">🔧 工具区 (拖拽到制作区)</h4>
            <div class="tools-container">
              <div 
                class="draggable-item"
                :class="{ 
                  'draggable': canDrag('heater'),
                  'disabled': !canDrag('heater'),
                  'completed': orderStore.preparation.completedSteps.includes('heat')
                }"
                draggable="false"
                @mousedown="startDrag($event, 'heater')"
                @touchstart="startDrag($event, 'heater')"
              >
                <div class="item-icon heater-icon">
                  <span class="flame-small" :class="{ 'burning': isHeatingActive }">🔥</span>
                  <span class="pan-small">🍳</span>
                </div>
                <span class="item-name">加热炉</span>
                <div v-if="isHeatingActive" class="mini-progress">
                  <div class="mini-progress-bar">
                    <div class="mini-progress-fill" :style="{ width: heatProgress + '%' }"></div>
                  </div>
                </div>
                <div v-else-if="orderStore.preparation.completedSteps.includes('heat')" class="check-small">✓</div>
              </div>

              <div 
                class="draggable-item"
                :class="{ 
                  'draggable': canDrag('batter'),
                  'disabled': !canDrag('batter'),
                  'completed': orderStore.preparation.completedSteps.includes('spread')
                }"
                draggable="false"
                @mousedown="startDrag($event, 'batter')"
                @touchstart="startDrag($event, 'batter')"
              >
                <div class="item-icon batter-icon">
                  <span>🥣</span>
                </div>
                <span class="item-name">面糊</span>
                <div v-if="isSpreadingActive" class="mini-progress">
                  <div class="mini-progress-bar">
                    <div class="mini-progress-fill" :style="{ width: spreadProgress + '%' }"></div>
                  </div>
                </div>
                <div v-else-if="orderStore.preparation.completedSteps.includes('spread')" class="check-small">✓</div>
              </div>

              <div 
                class="draggable-item"
                :class="{ 
                  'draggable': canDrag('egg'),
                  'disabled': !canDrag('egg'),
                  'completed': eggAdded
                }"
                draggable="false"
                @mousedown="startDrag($event, 'egg')"
                @touchstart="startDrag($event, 'egg')"
              >
                <div class="item-icon">
                  <span>🥚</span>
                </div>
                <span class="item-name">鸡蛋</span>
                <div v-if="eggAdded" class="check-small">✓</div>
              </div>

              <div 
                class="draggable-item"
                :class="{ 
                  'draggable': canDrag('sauce'),
                  'disabled': !canDrag('sauce'),
                  'completed': sauceAdded
                }"
                draggable="false"
                @mousedown="startDrag($event, 'sauce')"
                @touchstart="startDrag($event, 'sauce')"
              >
                <div class="item-icon">
                  <span>🫙</span>
                </div>
                <span class="item-name">酱料</span>
                <div v-if="sauceAdded" class="check-small">✓</div>
              </div>
            </div>
          </div>

          <div class="making-area"
            ref="makingAreaRef"
            @dragover.prevent
            @drop.prevent="handleDrop"
            :class="{ 
              'highlighted': isDragging,
              'active': orderStore.currentOrder
            }"
          >
            <div class="making-area-header">
              <h4 class="subsection-title">🍳 煎饼制作区</h4>
              <div class="step-indicators" v-if="orderStore.currentOrder">
                <span 
                  v-for="(step, index) in orderStore.currentOrder.steps" 
                  :key="step"
                  class="step-dot"
                  :class="getStepStatus(step, index)"
                  :title="getStepName(step)"
                >
                  {{ getStepIcon(step) }}
                </span>
              </div>
            </div>

            <div class="pancake-area">
              <div class="pancake-base" :class="pancakeStateClass">
                <div class="pancake-layer layer-raw" v-if="pancakeState >= 0">
                  <span class="pancake-emoji">🫓</span>
                </div>
                <div class="pancake-layer layer-heated" v-if="pancakeState >= 1">
                  <span class="pancake-emoji heated">🫓</span>
                </div>
                <div class="pancake-layer layer-spread" v-if="pancakeState >= 2">
                  <span class="spread-emoji">🥞</span>
                </div>
                <div class="pancake-layer layer-egg" v-if="eggAdded">
                  <span class="topping-emoji">🥚</span>
                </div>
                <div class="pancake-layer layer-sauce" v-if="sauceAdded">
                  <span class="topping-emoji">🫙</span>
                </div>
                <div class="pancake-layer layer-toppings" v-if="lettuceAdded || hamAdded || cheeseAdded">
                  <span class="topping-emoji" v-if="lettuceAdded">🥬</span>
                  <span class="topping-emoji" v-if="hamAdded">🥓</span>
                  <span class="topping-emoji" v-if="cheeseAdded">🧀</span>
                </div>
              </div>

              <div class="making-hint">
                <span v-if="!orderStore.currentOrder">
                  👆 先点击左侧订单开始制作
                </span>
                <span v-else-if="!isDragging && orderStore.preparation.currentStep">
                  拖拽 <strong>{{ getStepName(orderStore.preparation.currentStep) }}</strong> 工具到这里
                  <span class="hint-icon">✨</span>
                </span>
                <span v-else-if="isDragging">
                  释放鼠标完成制作
                </span>
                <span v-else>
                  等待下一步...
                </span>
              </div>
            </div>

            <div class="action-buttons" v-if="orderStore.currentOrder">
              <div 
                class="action-button roll-button"
                :class="{ 
                  'active': canDrag('roll'),
                  'disabled': !canDrag('roll'),
                  'completed': orderStore.preparation.completedSteps.includes('roll')
                }"
                @click="handleRollClick"
              >
                <span class="action-icon">🌯</span>
                <span class="action-text">卷饼</span>
                <div v-if="orderStore.preparation.completedSteps.includes('roll')" class="check-small">✓</div>
              </div>
              <div 
                class="action-button serve-button"
                :class="{ 
                  'active': canDrag('serve'),
                  'disabled': !canDrag('serve'),
                  'completed': orderStore.preparation.completedSteps.includes('serve')
                }"
                @click="handleServeClick"
              >
                <span class="action-icon">🍽️</span>
                <span class="action-text">出餐</span>
              </div>
            </div>
          </div>

          <div class="toppings-section">
            <h4 class="subsection-title">🥬 配料区 (拖拽到制作区)</h4>
            <div class="toppings-container">
              <div 
                class="draggable-item"
                :class="{ 
                  'draggable': canDrag('lettuce'),
                  'disabled': !canDrag('lettuce'),
                  'completed': lettuceAdded,
                  'locked': level < 4
                }"
                draggable="false"
                @mousedown="startDrag($event, 'lettuce')"
                @touchstart="startDrag($event, 'lettuce')"
              >
                <div class="item-icon">
                  <span>🥬</span>
                </div>
                <span class="item-name">生菜</span>
                <div v-if="lettuceAdded" class="check-small">✓</div>
                <div v-if="level < 4" class="lock-small">🔒</div>
              </div>

              <div 
                class="draggable-item"
                :class="{ 
                  'draggable': canDrag('ham'),
                  'disabled': !canDrag('ham'),
                  'completed': hamAdded,
                  'locked': level < 4
                }"
                draggable="false"
                @mousedown="startDrag($event, 'ham')"
                @touchstart="startDrag($event, 'ham')"
              >
                <div class="item-icon">
                  <span>🥓</span>
                </div>
                <span class="item-name">火腿</span>
                <div v-if="hamAdded" class="check-small">✓</div>
                <div v-if="level < 4" class="lock-small">🔒</div>
              </div>

              <div 
                class="draggable-item"
                :class="{ 
                  'draggable': canDrag('cheese'),
                  'disabled': !canDrag('cheese'),
                  'completed': cheeseAdded,
                  'locked': level < 4
                }"
                draggable="false"
                @mousedown="startDrag($event, 'cheese')"
                @touchstart="startDrag($event, 'cheese')"
              >
                <div class="item-icon">
                  <span>🧀</span>
                </div>
                <span class="item-name">芝士</span>
                <div v-if="cheeseAdded" class="check-small">✓</div>
                <div v-if="level < 4" class="lock-small">🔒</div>
              </div>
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

        <div class="equipment-preview">
          <h4 class="section-title">🔧 设备等级</h4>
          <div class="equipment-mini-list">
            <div class="equipment-mini-item" v-for="eq in inventoryStore.equipment" :key="eq.id">
              <span class="eq-icon">{{ eq.icon }}</span>
              <span class="eq-name">{{ eq.name }}</span>
              <span class="eq-level">Lv.{{ eq.level }}</span>
            </div>
          </div>
          <p class="coins-info">💰 金币: {{ inventoryStore.coins }}</p>
          <p class="upgrade-hint">完成关卡获得金币，升级设备提高效率！</p>
        </div>
      </div>
    </div>

    <div v-if="isDragging" class="drag-ghost" :style="ghostStyle">
      <div class="ghost-icon">
        <span>{{ dragIcon }}</span>
      </div>
      <span class="ghost-name">{{ dragName }}</span>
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

const isDragging = ref(false)
const dragItem = ref<string | null>(null)
const dragStartX = ref(0)
const dragStartY = ref(0)
const ghostX = ref(0)
const ghostY = ref(0)

const makingAreaRef = ref<HTMLElement | null>(null)

const dragIcons: Record<string, string> = {
  heater: '🔥',
  batter: '🥣',
  egg: '🥚',
  sauce: '🫙',
  lettuce: '🥬',
  ham: '🥓',
  cheese: '🧀'
}

const dragNames: Record<string, string> = {
  heater: '加热炉',
  batter: '面糊',
  egg: '鸡蛋',
  sauce: '酱料',
  lettuce: '生菜',
  ham: '火腿',
  cheese: '芝士'
}

const dragIcons2: Record<string, string> = {
  heater: '🔥',
  batter: '🥣',
  egg: '🥚',
  sauce: '🫙',
  lettuce: '🥬',
  ham: '🥓',
  cheese: '🧀'
}

const dragNames2: Record<string, string> = {
  heater: '加热炉',
  batter: '面糊',
  egg: '鸡蛋',
  sauce: '酱料',
  lettuce: '生菜',
  ham: '火腿',
  cheese: '芝士'
}

const dragIcon = computed(() => dragIcons[dragItem.value || ''] || '❓')
const dragName = computed(() => dragNames[dragItem.value || ''] || '未知')

const ghostStyle = computed(() => ({
  left: ghostX.value + 'px',
  top: ghostY.value + 'px'
}))

const pancakeState = computed(() => {
  let state = -1
  if (orderStore.preparation.completedSteps.includes('heat')) state = 1
  if (orderStore.preparation.completedSteps.includes('spread')) state = 2
  return state
})

const pancakeStateClass = computed(() => {
  if (pancakeState.value === -1) return 'empty'
  if (pancakeState.value === 0) return 'raw'
  if (pancakeState.value === 1) return 'heated'
  if (pancakeState.value >= 2) return 'ready'
  return 'empty'
})

const completedOrdersDisplay = computed(() => {
  return orderStore.orders.filter(o => o.status === 'completed').slice(-5)
})

const failedOrdersDisplay = computed(() => {
  return orderStore.orders.filter(o => o.status === 'failed').slice(-5)
})

const canDrag = (item: string): boolean => {
  if (!orderStore.currentOrder) return false
  if (!orderStore.preparation.currentStep) return false

  const stepMap: Record<string, OrderStep> = {
    heater: 'heat',
    batter: 'spread',
    egg: 'egg',
    sauce: 'sauce',
    lettuce: 'toppings',
    ham: 'toppings',
    cheese: 'toppings',
    roll: 'roll',
    serve: 'serve'
  }

  const requiredStep = stepMap[item]
  if (!requiredStep) return false

  if (item === 'lettuce' || item === 'ham' || item === 'cheese') {
    if (props.level < 4) return false
    
    if (orderStore.preparation.currentStep !== 'toppings') return false
    
    if (item === 'lettuce' && lettuceAdded.value) return false
    if (item === 'ham' && hamAdded.value) return false
    if (item === 'cheese' && cheeseAdded.value) return false
    
    return true
  }

  if (orderStore.preparation.completedSteps.includes(requiredStep)) return false

  return orderStore.preparation.currentStep === requiredStep
}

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

const getEventPosition = (e: MouseEvent | TouchEvent): { x: number; y: number } => {
  if ('touches' in e) {
    return { x: e.touches[0].clientX, y: e.touches[0].clientY }
  }
  return { x: (e as MouseEvent).clientX, y: (e as MouseEvent).clientY }
}

const isPositionInMakingArea = (x: number, y: number): boolean => {
  if (!makingAreaRef.value) return false
  const rect = makingAreaRef.value.getBoundingClientRect()
  return x >= rect.left && x <= rect.right && y >= rect.top && y <= rect.bottom
}

const startDrag = (e: MouseEvent | TouchEvent, item: string) => {
  if (!canDrag(item)) return
  
  e.preventDefault()
  
  const pos = getEventPosition(e)
  isDragging.value = true
  dragItem.value = item
  dragStartX.value = pos.x
  dragStartY.value = pos.y
  ghostX.value = pos.x - 30
  ghostY.value = pos.y - 30

  const handleMove = (moveEvent: MouseEvent | TouchEvent) => {
    if (!isDragging.value) return
    const movePos = getEventPosition(moveEvent)
    ghostX.value = movePos.x - 30
    ghostY.value = movePos.y - 30
  }

  const handleUp = (upEvent: MouseEvent | TouchEvent) => {
    const currentItem = dragItem.value
    
    if (currentItem) {
      const upPos = getEventPosition(upEvent)
      if (isPositionInMakingArea(upPos.x, upPos.y)) {
        executeDragAction(currentItem)
      }
    }
    
    isDragging.value = false
    dragItem.value = null
    document.removeEventListener('mousemove', handleMove)
    document.removeEventListener('mouseup', handleUp)
    document.removeEventListener('touchmove', handleMove)
    document.removeEventListener('touchend', handleUp)
  }

  document.addEventListener('mousemove', handleMove)
  document.addEventListener('mouseup', handleUp)
  document.addEventListener('touchmove', handleMove, { passive: false })
  document.addEventListener('touchend', handleUp)
}

const handleDrop = (e: DragEvent) => {
}

const executeDragAction = (item: string) => {
  if (!canDrag(item)) return

  switch (item) {
    case 'heater':
      if (orderStore.preparation.currentStep === 'heat' && !isHeatingActive.value) {
        isHeatingActive.value = true
      }
      break
    case 'batter':
      if (orderStore.preparation.currentStep === 'spread' && !isSpreadingActive.value) {
        isSpreadingActive.value = true
      }
      break
    case 'egg':
      if (orderStore.preparation.currentStep === 'egg' && !eggAdded.value) {
        eggAdded.value = true
        orderStore.executeStep('egg')
      }
      break
    case 'sauce':
      if (orderStore.preparation.currentStep === 'sauce' && !sauceAdded.value) {
        sauceAdded.value = true
        orderStore.executeStep('sauce')
      }
      break
    case 'lettuce':
      handleLettuceDrag()
      break
    case 'ham':
      handleHamDrag()
      break
    case 'cheese':
      handleCheeseDrag()
      break
  }

  isDragging.value = false
  dragItem.value = null
}

const handleLettuceDrag = () => {
  if (!orderStore.currentOrder || props.level < 4) return
  
  if (orderStore.preparation.currentStep === 'toppings' && !lettuceAdded.value) {
    if (orderStore.currentOrder.requiredIngredients.includes('lettuce')) {
      lettuceAdded.value = true
      orderStore.addIngredient('lettuce')
      checkAllToppingsAdded()
    } else {
      lettuceAdded.value = true
      checkAllToppingsAdded()
    }
  }
}

const handleHamDrag = () => {
  if (!orderStore.currentOrder || props.level < 4) return
  
  if (orderStore.preparation.currentStep === 'toppings' && !hamAdded.value) {
    if (orderStore.currentOrder.requiredIngredients.includes('ham')) {
      hamAdded.value = true
      orderStore.addIngredient('ham')
      checkAllToppingsAdded()
    } else {
      hamAdded.value = true
      checkAllToppingsAdded()
    }
  }
}

const handleCheeseDrag = () => {
  if (!orderStore.currentOrder || props.level < 4) return
  
  if (orderStore.preparation.currentStep === 'toppings' && !cheeseAdded.value) {
    if (orderStore.currentOrder.requiredIngredients.includes('cheese')) {
      cheeseAdded.value = true
      orderStore.addIngredient('cheese')
      checkAllToppingsAdded()
    } else {
      cheeseAdded.value = true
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
  padding: 12px 25px;
  background: rgba(255, 255, 255, 0.95);
  box-shadow: 0 2px 10px rgba(0, 0, 0, 0.1);
  flex-shrink: 0;
}

.header-left, .header-right {
  display: flex;
  align-items: center;
  gap: 15px;
}

.back-button, .pause-button {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  border: none;
  border-radius: 20px;
  padding: 10px 18px;
  color: white;
  cursor: pointer;
  display: flex;
  align-items: center;
  gap: 6px;
  transition: all 0.3s ease;
  font-size: 0.9rem;
}

.back-button:hover, .pause-button:hover {
  transform: translateY(-2px);
  box-shadow: 0 5px 15px rgba(102, 126, 234, 0.4);
}

.level-info {
  display: flex;
  align-items: center;
  gap: 12px;
}

.level-badge {
  background: linear-gradient(135deg, #FFD700 0%, #FFA500 100%);
  color: white;
  padding: 6px 15px;
  border-radius: 15px;
  font-weight: bold;
  font-size: 0.95rem;
}

.level-name {
  color: #333;
  font-weight: 500;
  font-size: 0.95rem;
}

.header-center {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8px;
  flex: 1;
  max-width: 400px;
  margin: 0 20px;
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
  height: 22px;
  background: #e0e0e0;
  border-radius: 11px;
  overflow: hidden;
  position: relative;
}

.progress-fill {
  height: 100%;
  background: linear-gradient(135deg, #4CAF50 0%, #8BC34A 100%);
  border-radius: 11px;
  transition: width 0.3s ease;
}

.progress-text {
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  font-size: 0.8rem;
  font-weight: bold;
  color: white;
  text-shadow: 0 1px 2px rgba(0, 0, 0, 0.3);
  white-space: nowrap;
}

.game-body {
  display: flex;
  flex: 1;
  gap: 15px;
  padding: 15px;
  overflow: hidden;
}

.left-panel, .right-panel {
  width: 240px;
  background: rgba(255, 255, 255, 0.95);
  border-radius: 12px;
  padding: 15px;
  overflow-y: auto;
  flex-shrink: 0;
  display: flex;
  flex-direction: column;
  gap: 15px;
}

.main-area {
  flex: 1;
  background: rgba(255, 255, 255, 0.95);
  border-radius: 12px;
  padding: 15px;
  display: flex;
  flex-direction: column;
  min-width: 0;
  overflow: hidden;
}

.section-title {
  margin: 0 0 12px 0;
  color: #764ba2;
  font-size: 1rem;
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
  gap: 10px;
}

.order-card {
  background: linear-gradient(135deg, #f8f9fa 0%, #e9ecef 100%);
  border-radius: 10px;
  padding: 12px;
  cursor: pointer;
  transition: all 0.3s ease;
  border: 2px solid transparent;
}

.order-card:hover {
  transform: translateX(3px);
  box-shadow: 0 3px 10px rgba(0, 0, 0, 0.1);
}

.order-card.selected {
  border-color: #667eea;
  background: linear-gradient(135deg, rgba(102, 126, 234, 0.1) 0%, rgba(118, 75, 162, 0.1) 100%);
}

.order-header {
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
  font-size: 0.9rem;
}

.order-steps {
  display: flex;
  gap: 4px;
  flex-wrap: wrap;
  margin-bottom: 8px;
}

.step-badge {
  font-size: 0.8rem;
  background: white;
  padding: 2px 4px;
  border-radius: 3px;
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
  font-size: 0.95rem;
}

.order-time {
  color: #666;
  font-size: 0.8rem;
}

.empty-state {
  text-align: center;
  color: #999;
  padding: 20px 10px;
  font-size: 0.85rem;
}

.game-workstation {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 12px;
  overflow: hidden;
}

.subsection-title {
  margin: 0 0 10px 0;
  color: #667eea;
  font-size: 0.95rem;
  font-weight: 600;
}

.tools-section, .toppings-section {
  flex-shrink: 0;
}

.tools-container, .toppings-container {
  display: flex;
  gap: 10px;
  flex-wrap: wrap;
}

.draggable-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 10px 12px;
  border-radius: 10px;
  background: linear-gradient(135deg, #f8f9fa 0%, #ffffff 100%);
  border: 2px solid #e0e0e0;
  transition: all 0.3s ease;
  position: relative;
  min-width: 65px;
}

.draggable-item.draggable {
  cursor: grab;
  border-color: #667eea;
  box-shadow: 0 2px 8px rgba(102, 126, 234, 0.2);
}

.draggable-item.draggable:hover {
  transform: translateY(-3px);
  box-shadow: 0 5px 15px rgba(102, 126, 234, 0.3);
}

.draggable-item.disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.draggable-item.locked {
  position: relative;
}

.draggable-item.completed {
  border-color: #4CAF50;
  background: linear-gradient(135deg, rgba(76, 175, 80, 0.1) 0%, rgba(139, 195, 74, 0.05) 100%);
}

.item-icon {
  font-size: 2rem;
  margin-bottom: 5px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.heater-icon {
  position: relative;
}

.flame-small {
  font-size: 1.2rem;
  position: absolute;
  top: -8px;
  opacity: 0;
  transition: all 0.3s ease;
}

.flame-small.burning {
  opacity: 1;
  animation: flame-flicker 0.3s ease-in-out infinite alternate;
}

.pan-small {
  font-size: 2rem;
}

.batter-icon {
  position: relative;
}

.item-name {
  font-size: 0.75rem;
  color: #333;
  font-weight: 500;
}

.mini-progress {
  margin-top: 5px;
  width: 100%;
}

.mini-progress-bar {
  width: 100%;
  height: 6px;
  background: #e0e0e0;
  border-radius: 3px;
  overflow: hidden;
}

.mini-progress-fill {
  height: 100%;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  border-radius: 3px;
  transition: width 0.1s linear;
}

.check-small {
  position: absolute;
  top: 5px;
  right: 5px;
  background: #4CAF50;
  color: white;
  width: 18px;
  height: 18px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 0.6rem;
  font-weight: bold;
}

.lock-small {
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  font-size: 1.2rem;
  opacity: 0.8;
}

.making-area {
  flex: 1;
  background: linear-gradient(135deg, #f5f7fa 0%, #e8ecf1 100%);
  border-radius: 12px;
  padding: 15px;
  border: 3px dashed #ccc;
  transition: all 0.3s ease;
  display: flex;
  flex-direction: column;
  min-height: 200px;
}

.making-area.highlighted {
  border-color: #667eea;
  background: linear-gradient(135deg, rgba(102, 126, 234, 0.05) 0%, rgba(118, 75, 162, 0.05) 100%);
}

.making-area.active {
  border-style: solid;
  border-color: #667eea;
}

.making-area-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 10px;
}

.step-indicators {
  display: flex;
  gap: 5px;
}

.step-dot {
  width: 28px;
  height: 28px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 0.9rem;
  background: #e0e0e0;
  transition: all 0.3s ease;
}

.step-dot.completed {
  background: #4CAF50;
  color: white;
}

.step-dot.current {
  background: #667eea;
  color: white;
  animation: pulse 1s ease-in-out infinite;
}

.pancake-area {
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 15px;
}

.pancake-base {
  width: 120px;
  height: 120px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  position: relative;
  transition: all 0.5s ease;
}

.pancake-base.empty {
  background: rgba(200, 200, 200, 0.3);
  border: 2px dashed #ccc;
}

.pancake-base.raw {
  background: linear-gradient(135deg, #fff5e6 0%, #ffe0b3 100%);
}

.pancake-base.heated {
  background: linear-gradient(135deg, #ffcc80 0%, #ffb74d 100%);
  box-shadow: 0 0 15px rgba(255, 183, 77, 0.5);
}

.pancake-base.ready {
  background: linear-gradient(135deg, #ffcc80 0%, #ffb74d 100%);
}

.pancake-layer {
  position: absolute;
  display: flex;
  align-items: center;
  justify-content: center;
  width: 100%;
  height: 100%;
  transition: all 0.3s ease;
}

.pancake-emoji {
  font-size: 4rem;
  opacity: 0.8;
}

.pancake-emoji.heated {
  filter: brightness(0.9);
}

.spread-emoji {
  font-size: 3.5rem;
}

.topping-emoji {
  font-size: 2rem;
  margin: 0 2px;
}

.making-hint {
  text-align: center;
  padding: 12px;
  background: white;
  border-radius: 8px;
  color: #666;
  font-size: 0.85rem;
  margin-top: 15px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
}

.making-hint strong {
  color: #667eea;
}

.hint-icon {
  margin-left: 5px;
}

.action-buttons {
  display: flex;
  gap: 15px;
  justify-content: center;
  margin-top: 15px;
}

.action-button {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 12px 25px;
  border-radius: 12px;
  cursor: pointer;
  transition: all 0.3s ease;
  position: relative;
  min-width: 80px;
}

.roll-button {
  background: linear-gradient(135deg, #e0e0e0 0%, #bdbdbd 100%);
  border: 2px solid #9e9e9e;
}

.roll-button.active {
  background: linear-gradient(135deg, #FF9800 0%, #F57C00 100%);
  border-color: #E65100;
  color: white;
}

.roll-button.active:hover {
  transform: translateY(-2px);
  box-shadow: 0 5px 15px rgba(255, 152, 0, 0.4);
}

.roll-button.completed {
  background: linear-gradient(135deg, rgba(76, 175, 80, 0.2) 0%, rgba(139, 195, 74, 0.1) 100%);
  border-color: #4CAF50;
}

.serve-button {
  background: linear-gradient(135deg, #e0e0e0 0%, #bdbdbd 100%);
  border: 2px solid #9e9e9e;
}

.serve-button.active {
  background: linear-gradient(135deg, #4CAF50 0%, #388E3C 100%);
  border-color: #2E7D32;
  color: white;
}

.serve-button.active:hover {
  transform: translateY(-2px);
  box-shadow: 0 5px 15px rgba(76, 175, 80, 0.4);
}

.action-button.disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.action-icon {
  font-size: 1.8rem;
  margin-bottom: 5px;
}

.action-text {
  font-size: 0.85rem;
  font-weight: 500;
}

.current-order-panel {
  background: linear-gradient(135deg, #f5f7fa 0%, #e9ecef 100%);
  border-radius: 10px;
  padding: 12px;
  margin-top: 12px;
  flex-shrink: 0;
}

.panel-title {
  margin: 0 0 10px 0;
  color: #333;
  font-size: 0.95rem;
}

.steps-progress {
  display: flex;
  justify-content: center;
  align-items: center;
  gap: 8px;
  margin-bottom: 10px;
  flex-wrap: wrap;
}

.step-indicator {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 6px 10px;
  border-radius: 8px;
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
  font-size: 1.2rem;
  margin-bottom: 3px;
}

.step-indicator-name {
  font-size: 0.7rem;
  color: #666;
}

.action-hint {
  text-align: center;
  padding: 10px;
  background: white;
  border-radius: 6px;
  color: #666;
  font-size: 0.8rem;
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
  padding: 30px;
}

.no-order-icon {
  font-size: 4rem;
  margin-bottom: 15px;
}

.no-order-panel h3 {
  margin: 0 0 10px 0;
  color: #333;
  font-size: 1.2rem;
}

.no-order-panel p {
  margin: 5px 0;
  font-size: 0.9rem;
}

.completed-list {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.completed-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 10px;
  border-radius: 8px;
}

.completed-item.success {
  background: linear-gradient(135deg, rgba(76, 175, 80, 0.1) 0%, rgba(139, 195, 74, 0.05) 100%);
  border-left: 3px solid #4CAF50;
}

.completed-item.failed {
  background: linear-gradient(135deg, rgba(244, 67, 54, 0.1) 0%, rgba(255, 152, 0, 0.05) 100%);
  border-left: 3px solid #f44336;
  opacity: 0.7;
}

.completed-avatar {
  font-size: 1.3rem;
}

.completed-reward {
  font-weight: bold;
  color: #4CAF50;
  font-size: 0.85rem;
}

.failed .completed-reward {
  color: #f44336;
}

.equipment-preview {
  background: linear-gradient(135deg, #f8f9fa 0%, #e9ecef 100%);
  border-radius: 10px;
  padding: 12px;
}

.equipment-mini-list {
  display: flex;
  flex-direction: column;
  gap: 8px;
  margin-bottom: 10px;
}

.equipment-mini-item {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 6px 8px;
  background: white;
  border-radius: 6px;
}

.eq-icon {
  font-size: 1.2rem;
}

.eq-name {
  flex: 1;
  font-size: 0.8rem;
  color: #333;
}

.eq-level {
  font-size: 0.75rem;
  color: #667eea;
  font-weight: bold;
}

.coins-info {
  text-align: center;
  font-size: 0.95rem;
  font-weight: bold;
  color: #FFD700;
  margin: 8px 0;
}

.upgrade-hint {
  text-align: center;
  font-size: 0.75rem;
  color: #666;
  padding: 8px;
  background: rgba(102, 126, 234, 0.1);
  border-radius: 6px;
}

.drag-ghost {
  position: fixed;
  pointer-events: none;
  z-index: 9999;
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 12px 16px;
  background: white;
  border-radius: 10px;
  box-shadow: 0 5px 20px rgba(0, 0, 0, 0.3);
  border: 2px solid #667eea;
  opacity: 0.9;
}

.ghost-icon {
  font-size: 2.5rem;
  margin-bottom: 5px;
}

.ghost-name {
  font-size: 0.8rem;
  color: #333;
  font-weight: 500;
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
  border-radius: 15px;
  padding: 40px;
  text-align: center;
}

.pause-menu h2 {
  margin: 0 0 30px 0;
  color: #764ba2;
  font-size: 1.5rem;
}

.pause-buttons {
  display: flex;
  flex-direction: column;
  gap: 15px;
}

.pause-btn {
  border: none;
  border-radius: 20px;
  padding: 15px 40px;
  font-size: 1rem;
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

@keyframes flame-flicker {
  0% { transform: scale(1) translateY(0); }
  100% { transform: scale(1.1) translateY(-3px); }
}
</style>
