<template>
  <div class="start-page">
    <div class="background-animation">
      <div class="floating-pancake" v-for="i in 5" :key="i" :style="getPancakeStyle(i)">
        🥞
      </div>
    </div>
    
    <div class="content-container">
      <div class="game-logo">
        <div class="logo-icon">🥞</div>
        <h1 class="game-title">煎饼摊大亨</h1>
        <p class="game-subtitle">Pancake Tycoon</p>
      </div>
      
      <div class="game-description">
        <p>欢迎来到煎饼摊大亨！</p>
        <p>在这里，你将经营自己的煎饼摊，</p>
        <p>根据顾客订单制作美味的煎饼，</p>
        <p>在限定时间内提升满意度和营业额！</p>
      </div>
      
      <div class="instructions">
        <h3>操作说明</h3>
        <div class="instruction-item">
          <span class="instruction-icon">🔥</span>
          <span>点击加热平底锅</span>
        </div>
        <div class="instruction-item">
          <span class="instruction-icon">🥄</span>
          <span>摊开面糊制作饼皮</span>
        </div>
        <div class="instruction-item">
          <span class="instruction-icon">🥚</span>
          <span>添加鸡蛋和各种配料</span>
        </div>
        <div class="instruction-item">
          <span class="instruction-icon">🌯</span>
          <span>卷好煎饼交给顾客</span>
        </div>
      </div>
      
      <button class="start-button" @click="handleStart">
        <span class="button-text">开始游戏</span>
        <span class="button-icon">▶</span>
      </button>
    </div>
  </div>
</template>

<script setup lang="ts">
const emit = defineEmits<{
  (e: 'startGame'): void
}>()

const handleStart = () => {
  emit('startGame')
}

const getPancakeStyle = (index: number) => {
  const angles = [0, 72, 144, 216, 288]
  const delays = [0, 0.5, 1, 1.5, 2]
  return {
    '--rotation': `${angles[index]}deg`,
    '--delay': `${delays[index]}s`
  }
}
</script>

<style scoped>
.start-page {
  width: 100%;
  height: 100%;
  position: relative;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  overflow: hidden;
  display: flex;
  justify-content: center;
  align-items: center;
}

.background-animation {
  position: absolute;
  width: 100%;
  height: 100%;
  pointer-events: none;
}

.floating-pancake {
  position: absolute;
  font-size: 3rem;
  animation: float 6s ease-in-out infinite;
  opacity: 0.3;
  left: 50%;
  top: 50%;
  transform-origin: 0 0;
  transform: rotate(var(--rotation)) translateX(200px);
  animation-delay: var(--delay);
}

@keyframes float {
  0%, 100% {
    transform: rotate(var(--rotation)) translateX(200px) translateY(0);
    opacity: 0.3;
  }
  50% {
    transform: rotate(var(--rotation)) translateX(200px) translateY(-50px);
    opacity: 0.6;
  }
}

.content-container {
  position: relative;
  z-index: 10;
  background: rgba(255, 255, 255, 0.95);
  border-radius: 20px;
  padding: 40px;
  max-width: 500px;
  width: 90%;
  text-align: center;
  box-shadow: 0 20px 60px rgba(0, 0, 0, 0.3);
}

.game-logo {
  margin-bottom: 30px;
}

.logo-icon {
  font-size: 5rem;
  margin-bottom: 10px;
  animation: bounce 2s ease-in-out infinite;
}

@keyframes bounce {
  0%, 100% { transform: translateY(0); }
  50% { transform: translateY(-20px); }
}

.game-title {
  font-size: 2.5rem;
  color: #764ba2;
  margin: 10px 0;
  font-weight: bold;
}

.game-subtitle {
  font-size: 1rem;
  color: #999;
  margin: 0;
}

.game-description {
  background: linear-gradient(135deg, #f5f7fa 0%, #c3cfe2 100%);
  border-radius: 15px;
  padding: 20px;
  margin-bottom: 20px;
}

.game-description p {
  margin: 8px 0;
  color: #555;
  font-size: 0.95rem;
}

.instructions {
  text-align: left;
  margin-bottom: 30px;
}

.instructions h3 {
  color: #764ba2;
  margin-bottom: 15px;
  font-size: 1.2rem;
}

.instruction-item {
  display: flex;
  align-items: center;
  margin: 10px 0;
  padding: 10px;
  background: #f8f9fa;
  border-radius: 8px;
}

.instruction-icon {
  font-size: 1.5rem;
  margin-right: 15px;
}

.start-button {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  border: none;
  border-radius: 50px;
  padding: 15px 40px;
  font-size: 1.2rem;
  color: white;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 10px;
  transition: all 0.3s ease;
  box-shadow: 0 5px 20px rgba(102, 126, 234, 0.4);
  width: 100%;
}

.start-button:hover {
  transform: translateY(-3px);
  box-shadow: 0 8px 30px rgba(102, 126, 234, 0.6);
}

.start-button:active {
  transform: translateY(0);
}

.button-text {
  font-weight: bold;
}

.button-icon {
  font-size: 1.5rem;
}
</style>
