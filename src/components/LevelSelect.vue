<template>
  <div class="level-select">
    <div class="header">
      <button class="back-button" @click="handleBack">
        <span class="back-icon">←</span>
        <span>返回</span>
      </button>
      <h1 class="page-title">选择关卡</h1>
      <div class="placeholder"></div>
    </div>

    <div class="levels-container">
      <div 
        v-for="level in gameStore.levels" 
        :key="level.level"
        class="level-card"
        :class="{
          'locked': !level.unlocked,
          'completed': level.completed,
          'current': isCurrentLevel(level.level)
        }"
        @click="selectLevel(level)"
      >
        <div class="level-header">
          <div class="level-number" :class="{ 'locked-number': !level.unlocked }">
            {{ level.unlocked ? level.level : '🔒' }}
          </div>
          <div class="level-stars">
            <span v-for="star in 3" :key="star" class="star">
              {{ star <= level.stars ? '⭐' : '☆' }}
            </span>
          </div>
        </div>

        <div class="level-info">
          <h3 class="level-name">{{ level.name }}</h3>
          <p class="level-description">{{ level.description }}</p>
        </div>

        <div class="level-stats">
          <div class="stat-item">
            <span class="stat-icon">💰</span>
            <span class="stat-value">{{ level.targetRevenue }}</span>
          </div>
          <div class="stat-item">
            <span class="stat-icon">⏱️</span>
            <span class="stat-value">{{ formatTime(level.timeLimit) }}</span>
          </div>
        </div>

        <div v-if="!level.unlocked" class="locked-overlay">
          <span class="locked-text">完成上一关解锁</span>
        </div>
      </div>
    </div>

    <div class="equipment-section">
      <h2 class="section-title">🔧 设备升级</h2>
      <div class="equipment-grid">
        <div 
          v-for="eq in inventoryStore.equipment" 
          :key="eq.id"
          class="equipment-card"
        >
          <div class="equipment-icon">{{ eq.icon }}</div>
          <div class="equipment-info">
            <h4 class="equipment-name">{{ eq.name }}</h4>
            <div class="equipment-level">
              等级: {{ eq.level }} / {{ eq.maxLevel }}
            </div>
            <div class="level-bar">
              <div 
                class="level-progress" 
                :style="{ width: (eq.level / eq.maxLevel) * 100 + '%' }"
              ></div>
            </div>
            <div class="upgrade-effect" v-if="eq.level > 1">
              效率: +{{ (eq.level - 1) * (eq.id === 'pan' ? 20 : eq.id === 'spatula' ? 25 : 15) }}%
            </div>
          </div>
          <button 
            class="upgrade-button"
            :disabled="eq.level >= eq.maxLevel || inventoryStore.coins < inventoryStore.getUpgradeCost(eq.id)"
            @click="upgradeEquipment(eq.id)"
          >
            <span v-if="eq.level >= eq.maxLevel">已满级</span>
            <span v-else-if="inventoryStore.getUpgradeCost(eq.id) < 0">已满级</span>
            <span v-else>💰 {{ inventoryStore.getUpgradeCost(eq.id) }}</span>
          </button>
        </div>
      </div>
      <div class="coins-display">
        <span class="coins-icon">💰</span>
        <span class="coins-value">{{ inventoryStore.coins }}</span>
        <span class="coins-label">金币</span>
      </div>
      <div class="tips-text">
        💡 提示：完成关卡获得金币，升级设备提高制作速度！
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useGameStore } from '../stores/gameStore'
import { useInventoryStore } from '../stores/inventoryStore'

const emit = defineEmits<{
  (e: 'selectLevel', level: number): void
  (e: 'backToStart'): void
}>()

const gameStore = useGameStore()
const inventoryStore = useInventoryStore()

const unlockedLevels = computed(() => {
  return gameStore.levels.filter(l => l.unlocked).length
})

const handleBack = () => {
  emit('backToStart')
}

const selectLevel = (level: { level: number; unlocked: boolean }) => {
  if (level.unlocked) {
    emit('selectLevel', level.level)
  }
}

const isCurrentLevel = (levelNumber: number) => {
  return levelNumber === unlockedLevels.value
}

const formatTime = (seconds: number) => {
  const mins = Math.floor(seconds / 60)
  const secs = seconds % 60
  return `${mins}:${secs.toString().padStart(2, '0')}`
}

const getUpgradeCost = (equipment: { level: number; upgradeCost: number[] }) => {
  return equipment.upgradeCost[equipment.level] || 0
}

const upgradeEquipment = (equipmentId: string) => {
  inventoryStore.upgradeEquipment(equipmentId)
}
</script>

<style scoped>
.level-select {
  width: 100%;
  height: 100%;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  padding: 20px;
  overflow-y: auto;
}

.header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 30px;
}

.back-button {
  background: rgba(255, 255, 255, 0.2);
  border: none;
  border-radius: 25px;
  padding: 10px 20px;
  color: white;
  cursor: pointer;
  display: flex;
  align-items: center;
  gap: 8px;
  transition: all 0.3s ease;
}

.back-button:hover {
  background: rgba(255, 255, 255, 0.3);
}

.back-icon {
  font-size: 1.2rem;
}

.page-title {
  color: white;
  font-size: 1.8rem;
  margin: 0;
}

.placeholder {
  width: 80px;
}

.levels-container {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
  gap: 20px;
  margin-bottom: 40px;
}

.level-card {
  background: white;
  border-radius: 15px;
  padding: 20px;
  cursor: pointer;
  transition: all 0.3s ease;
  position: relative;
  overflow: hidden;
  box-shadow: 0 5px 20px rgba(0, 0, 0, 0.1);
}

.level-card:hover:not(.locked) {
  transform: translateY(-5px);
  box-shadow: 0 10px 30px rgba(0, 0, 0, 0.2);
}

.level-card.locked {
  opacity: 0.7;
  cursor: not-allowed;
}

.level-card.completed {
  border: 3px solid #4CAF50;
}

.level-card.current {
  border: 3px solid #FFD700;
  animation: pulse 2s ease-in-out infinite;
}

@keyframes pulse {
  0%, 100% { box-shadow: 0 0 0 0 rgba(255, 215, 0, 0.4); }
  50% { box-shadow: 0 0 0 10px rgba(255, 215, 0, 0); }
}

.level-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 15px;
}

.level-number {
  width: 50px;
  height: 50px;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  color: white;
  font-weight: bold;
  font-size: 1.5rem;
}

.level-number.locked-number {
  background: #ccc;
  font-size: 1.2rem;
}

.level-stars {
  display: flex;
  gap: 5px;
}

.star {
  font-size: 1.2rem;
}

.level-info {
  margin-bottom: 15px;
}

.level-name {
  margin: 0 0 5px 0;
  color: #333;
  font-size: 1.2rem;
}

.level-description {
  margin: 0;
  color: #666;
  font-size: 0.9rem;
}

.level-stats {
  display: flex;
  gap: 20px;
  padding-top: 15px;
  border-top: 1px solid #eee;
}

.stat-item {
  display: flex;
  align-items: center;
  gap: 5px;
}

.stat-icon {
  font-size: 1rem;
}

.stat-value {
  font-weight: bold;
  color: #333;
}

.locked-overlay {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.5);
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 15px;
}

.locked-text {
  color: white;
  font-weight: bold;
  background: rgba(0, 0, 0, 0.3);
  padding: 10px 20px;
  border-radius: 20px;
}

.equipment-section {
  background: rgba(255, 255, 255, 0.95);
  border-radius: 15px;
  padding: 20px;
  margin-top: 20px;
}

.section-title {
  color: #764ba2;
  margin: 0 0 20px 0;
  font-size: 1.3rem;
}

.equipment-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(250px, 1fr));
  gap: 15px;
  margin-bottom: 20px;
}

.equipment-card {
  background: #f8f9fa;
  border-radius: 10px;
  padding: 15px;
  display: flex;
  align-items: center;
  gap: 15px;
}

.equipment-icon {
  font-size: 2.5rem;
}

.equipment-info {
  flex: 1;
}

.equipment-name {
  margin: 0 0 5px 0;
  color: #333;
}

.equipment-level {
  color: #666;
  font-size: 0.9rem;
  margin-bottom: 8px;
}

.level-bar {
  height: 6px;
  background: #ddd;
  border-radius: 3px;
  overflow: hidden;
}

.level-progress {
  height: 100%;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  border-radius: 3px;
  transition: width 0.3s ease;
}

.upgrade-button {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  border: none;
  border-radius: 20px;
  padding: 8px 15px;
  color: white;
  cursor: pointer;
  font-size: 0.9rem;
  transition: all 0.3s ease;
}

.upgrade-button:hover:not(:disabled) {
  transform: scale(1.05);
}

.upgrade-button:disabled {
  background: #ccc;
  cursor: not-allowed;
}

.coins-display {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 10px;
  padding-top: 15px;
  border-top: 1px solid #eee;
}

.coins-icon {
  font-size: 1.5rem;
}

.coins-value {
  font-size: 1.5rem;
  font-weight: bold;
  color: #FFD700;
}

.coins-label {
  color: #666;
}

.upgrade-effect {
  font-size: 0.8rem;
  color: #4CAF50;
  margin-top: 5px;
  font-weight: bold;
}

.tips-text {
  text-align: center;
  color: #666;
  font-size: 0.9rem;
  margin-top: 10px;
  padding: 10px;
  background: rgba(102, 126, 234, 0.1);
  border-radius: 8px;
}
</style>
