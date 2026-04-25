<template>
  <div class="result-page">
    <div class="background-decoration">
      <div class="confetti" v-if="result.success">
        <span v-for="i in 20" :key="i" class="confetti-piece" :style="getConfettiStyle(i)">🎉</span>
      </div>
    </div>

    <div class="result-container">
      <!-- 结果标题 -->
      <div class="result-header">
        <div class="result-icon" :class="{ 'success': result.success, 'failed': !result.success }">
          {{ result.success ? '🏆' : '😢' }}
        </div>
        <h1 class="result-title" :class="{ 'success': result.success, 'failed': !result.success }">
          {{ result.success ? '恭喜通关！' : '再接再厉' }}
        </h1>
        <p class="result-subtitle">
          关卡 {{ result.level }} - {{ getLevelName(result.level) }}
        </p>
      </div>

      <!-- 星级评价 -->
      <div class="stars-section" v-if="result.success">
        <div class="stars-display">
          <span 
            v-for="star in 3" 
            :key="star" 
            class="star"
            :class="{ 'filled': star <= result.stars, 'empty': star > result.stars }"
          >
            {{ star <= result.stars ? '⭐' : '☆' }}
          </span>
        </div>
        <p class="stars-text">{{ getStarsText(result.stars) }}</p>
      </div>

      <!-- 详细统计 -->
      <div class="stats-section">
        <h3 class="stats-title">📊 详细统计</h3>
        <div class="stats-grid">
          <div class="stat-card">
            <div class="stat-icon">💰</div>
            <div class="stat-value">{{ result.revenue }}</div>
            <div class="stat-label">实际收入</div>
          </div>
          <div class="stat-card">
            <div class="stat-icon">🎯</div>
            <div class="stat-value">{{ result.targetRevenue }}</div>
            <div class="stat-label">目标收入</div>
          </div>
          <div class="stat-card">
            <div class="stat-icon">✅</div>
            <div class="stat-value">{{ result.completedOrders }}</div>
            <div class="stat-label">完成订单</div>
          </div>
          <div class="stat-card">
            <div class="stat-icon">❌</div>
            <div class="stat-value">{{ result.failedOrders }}</div>
            <div class="stat-label">失败订单</div>
          </div>
          <div class="stat-card">
            <div class="stat-icon">😊</div>
            <div class="stat-value">{{ result.satisfaction }}%</div>
            <div class="stat-label">平均满意度</div>
          </div>
          <div class="stat-card">
            <div class="stat-icon">📈</div>
            <div class="stat-value">{{ getCompletionRate() }}%</div>
            <div class="stat-label">完成率</div>
          </div>
        </div>
      </div>

      <!-- 收入对比 -->
      <div class="comparison-section">
        <h3 class="comparison-title">收入对比</h3>
        <div class="progress-comparison">
          <div class="progress-item target">
            <div class="progress-label">目标收入</div>
            <div class="progress-bar-wrapper">
              <div class="progress-bar">
                <div class="progress-fill target-fill" style="width: 100%"></div>
              </div>
              <span class="progress-amount">{{ result.targetRevenue }}💰</span>
            </div>
          </div>
          <div class="progress-item actual">
            <div class="progress-label">实际收入</div>
            <div class="progress-bar-wrapper">
              <div class="progress-bar">
                <div 
                  class="progress-fill actual-fill" 
                  :style="{ 
                    width: Math.min(100, (result.revenue / result.targetRevenue) * 100) + '%',
                    backgroundColor: result.revenue >= result.targetRevenue ? '#4CAF50' : '#FF9800'
                  }"
                ></div>
              </div>
              <span class="progress-amount" :class="{ 'exceeded': result.revenue > result.targetRevenue }">
                {{ result.revenue }}💰
                <span v-if="result.revenue > result.targetRevenue" class="excess">
                  (+{{ result.revenue - result.targetRevenue }})
                </span>
              </span>
            </div>
          </div>
        </div>
      </div>

      <!-- 提示信息 -->
      <div class="tips-section" v-if="!result.success">
        <h4 class="tips-title">💡 小提示</h4>
        <ul class="tips-list">
          <li>尝试更快地完成订单以获得更多时间</li>
          <li>优先处理剩余时间较少的订单</li>
          <li>升级设备可以提高制作速度</li>
          <li>多完成订单可以获得更多满意度加成</li>
        </ul>
      </div>

      <!-- 操作按钮 -->
      <div class="action-buttons">
        <button class="action-btn retry" @click="handleRetry">
          <span class="btn-icon">🔄</span>
          <span class="btn-text">重新挑战</span>
        </button>
        
        <button 
          v-if="result.success && result.level < 5" 
          class="action-btn next"
          @click="handleNext"
        >
          <span class="btn-icon">▶️</span>
          <span class="btn-text">下一关</span>
        </button>
        
        <button class="action-btn back" @click="handleBack">
          <span class="btn-icon">🏠</span>
          <span class="btn-text">返回关卡</span>
        </button>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useGameStore } from '../stores/gameStore'
import type { GameResult } from '../types'

const props = defineProps<{
  result: GameResult
}>()

const emit = defineEmits<{
  (e: 'retry'): void
  (e: 'nextLevel'): void
  (e: 'backToLevel'): void
}>()

const gameStore = useGameStore()

const getLevelName = (level: number) => {
  const levelData = gameStore.levels.find(l => l.level === level)
  return levelData?.name || '未知关卡'
}

const getStarsText = (stars: number) => {
  const texts = [
    '继续努力！',
    '还不错！',
    '做得很好！',
    '完美通关！'
  ]
  return texts[stars] || texts[0]
}

const getCompletionRate = () => {
  const total = props.result.completedOrders + props.result.failedOrders
  if (total === 0) return 0
  return Math.round((props.result.completedOrders / total) * 100)
}

const getConfettiStyle = (index: number) => {
  const angle = (index / 20) * 360
  const delay = (index * 0.1) % 2
  const size = 0.8 + Math.random() * 0.5
  return {
    '--angle': `${angle}deg`,
    '--delay': `${delay}s`,
    '--size': size
  }
}

const handleRetry = () => {
  emit('retry')
}

const handleNext = () => {
  emit('nextLevel')
}

const handleBack = () => {
  emit('backToLevel')
}
</script>

<style scoped>
.result-page {
  width: 100%;
  height: 100%;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  display: flex;
  justify-content: center;
  align-items: center;
  position: relative;
  overflow-y: auto;
  padding: 20px;
}

.background-decoration {
  position: absolute;
  width: 100%;
  height: 100%;
  pointer-events: none;
}

.confetti {
  position: absolute;
  width: 100%;
  height: 100%;
}

.confetti-piece {
  position: absolute;
  font-size: 1.5rem;
  left: 50%;
  top: 50%;
  animation: confetti-fall 3s ease-in-out infinite;
  animation-delay: var(--delay);
  transform: rotate(var(--angle)) translateX(100px);
  opacity: 0;
}

@keyframes confetti-fall {
  0% {
    transform: rotate(var(--angle)) translateX(100px) translateY(0);
    opacity: 0;
  }
  10% {
    opacity: 1;
  }
  90% {
    opacity: 1;
  }
  100% {
    transform: rotate(var(--angle)) translateX(100px) translateY(500px);
    opacity: 0;
  }
}

.result-container {
  position: relative;
  z-index: 10;
  background: rgba(255, 255, 255, 0.98);
  border-radius: 20px;
  padding: 40px;
  max-width: 600px;
  width: 100%;
  box-shadow: 0 20px 60px rgba(0, 0, 0, 0.3);
  text-align: center;
}

.result-header {
  margin-bottom: 30px;
}

.result-icon {
  font-size: 5rem;
  margin-bottom: 15px;
  animation: bounce 1s ease-in-out infinite;
}

.result-icon.success {
  animation: bounce 1s ease-in-out infinite, glow 2s ease-in-out infinite;
}

.result-icon.failed {
  animation: shake 0.5s ease-in-out;
}

@keyframes bounce {
  0%, 100% { transform: translateY(0); }
  50% { transform: translateY(-20px); }
}

@keyframes glow {
  0%, 100% { filter: drop-shadow(0 0 10px rgba(255, 215, 0, 0.5)); }
  50% { filter: drop-shadow(0 0 20px rgba(255, 215, 0, 0.8)); }
}

@keyframes shake {
  0%, 100% { transform: translateX(0); }
  25% { transform: translateX(-10px); }
  75% { transform: translateX(10px); }
}

.result-title {
  font-size: 2rem;
  margin: 10px 0;
  font-weight: bold;
}

.result-title.success {
  color: #4CAF50;
}

.result-title.failed {
  color: #f44336;
}

.result-subtitle {
  color: #666;
  font-size: 1rem;
  margin: 0;
}

.stars-section {
  margin-bottom: 30px;
  padding: 20px;
  background: linear-gradient(135deg, #FFF9C4 0%, #FFECB3 100%);
  border-radius: 15px;
}

.stars-display {
  display: flex;
  justify-content: center;
  gap: 10px;
  margin-bottom: 10px;
}

.star {
  font-size: 3rem;
  transition: all 0.3s ease;
}

.star.filled {
  animation: star-pop 0.5s ease-out backwards;
}

.star.filled:nth-child(1) { animation-delay: 0.1s; }
.star.filled:nth-child(2) { animation-delay: 0.3s; }
.star.filled:nth-child(3) { animation-delay: 0.5s; }

@keyframes star-pop {
  0% {
    transform: scale(0);
    opacity: 0;
  }
  50% {
    transform: scale(1.3);
  }
  100% {
    transform: scale(1);
    opacity: 1;
  }
}

.star.empty {
  opacity: 0.3;
}

.stars-text {
  margin: 0;
  color: #F57C00;
  font-weight: bold;
  font-size: 1.1rem;
}

.stats-section {
  margin-bottom: 30px;
}

.stats-title {
  margin: 0 0 20px 0;
  color: #764ba2;
  font-size: 1.2rem;
}

.stats-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 15px;
}

.stat-card {
  background: #f8f9fa;
  border-radius: 10px;
  padding: 15px;
  transition: all 0.3s ease;
}

.stat-card:hover {
  transform: translateY(-3px);
  box-shadow: 0 5px 15px rgba(0, 0, 0, 0.1);
}

.stat-icon {
  font-size: 2rem;
  margin-bottom: 5px;
}

.stat-value {
  font-size: 1.5rem;
  font-weight: bold;
  color: #333;
}

.stat-label {
  font-size: 0.85rem;
  color: #666;
}

.comparison-section {
  margin-bottom: 30px;
  padding: 20px;
  background: #f8f9fa;
  border-radius: 15px;
}

.comparison-title {
  margin: 0 0 15px 0;
  color: #333;
  font-size: 1.1rem;
}

.progress-comparison {
  display: flex;
  flex-direction: column;
  gap: 15px;
}

.progress-item {
  text-align: left;
}

.progress-label {
  margin-bottom: 5px;
  font-weight: bold;
  color: #555;
}

.progress-bar-wrapper {
  display: flex;
  align-items: center;
  gap: 10px;
}

.progress-bar {
  flex: 1;
  height: 20px;
  background: #e0e0e0;
  border-radius: 10px;
  overflow: hidden;
}

.progress-fill {
  height: 100%;
  border-radius: 10px;
  transition: width 0.5s ease;
}

.target-fill {
  background: #ccc;
}

.actual-fill {
  background: linear-gradient(135deg, #4CAF50 0%, #8BC34A 100%);
}

.progress-amount {
  min-width: 80px;
  font-weight: bold;
  color: #333;
}

.progress-amount.exceeded {
  color: #4CAF50;
}

.excess {
  color: #4CAF50;
  font-size: 0.85rem;
  margin-left: 5px;
}

.tips-section {
  margin-bottom: 30px;
  padding: 20px;
  background: linear-gradient(135deg, #FFF3E0 0%, #FFE0B2 100%);
  border-radius: 15px;
  text-align: left;
}

.tips-title {
  margin: 0 0 10px 0;
  color: #E65100;
}

.tips-list {
  margin: 0;
  padding-left: 20px;
  color: #5D4037;
}

.tips-list li {
  margin: 5px 0;
  font-size: 0.9rem;
}

.action-buttons {
  display: flex;
  flex-wrap: wrap;
  gap: 15px;
  justify-content: center;
}

.action-btn {
  border: none;
  border-radius: 25px;
  padding: 15px 30px;
  font-size: 1rem;
  cursor: pointer;
  display: flex;
  align-items: center;
  gap: 10px;
  transition: all 0.3s ease;
  font-weight: bold;
}

.action-btn:hover {
  transform: translateY(-3px);
  box-shadow: 0 5px 20px rgba(0, 0, 0, 0.2);
}

.action-btn.retry {
  background: linear-gradient(135deg, #FF9800 0%, #FF5722 100%);
  color: white;
}

.action-btn.next {
  background: linear-gradient(135deg, #4CAF50 0%, #8BC34A 100%);
  color: white;
}

.action-btn.back {
  background: #f5f5f5;
  color: #666;
  border: 2px solid #ddd;
}

.btn-icon {
  font-size: 1.3rem;
}

@media (max-width: 600px) {
  .result-container {
    padding: 25px;
  }

  .stats-grid {
    grid-template-columns: repeat(2, 1fr);
  }

  .action-buttons {
    flex-direction: column;
  }

  .action-btn {
    justify-content: center;
  }
}
</style>
