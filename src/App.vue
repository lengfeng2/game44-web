<template>
  <div class="app-container">
    <StartPage v-if="currentPage === 'start'" @startGame="startGame" />
    <LevelSelect v-else-if="currentPage === 'level'" @selectLevel="selectLevel" @backToStart="backToStart" />
    <GamePage v-else-if="currentPage === 'game'" :level="selectedLevel" @backToLevel="backToLevel" @gameOver="handleGameOver" />
    <ResultPage v-else-if="currentPage === 'result'" :result="gameResult" @retry="retryLevel" @nextLevel="nextLevel" @backToLevel="backToLevel" />
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import StartPage from './components/StartPage.vue'
import LevelSelect from './components/LevelSelect.vue'
import GamePage from './components/GamePage.vue'
import ResultPage from './components/ResultPage.vue'
import type { GameResult } from './types'

const currentPage = ref<'start' | 'level' | 'game' | 'result'>('start')
const selectedLevel = ref(1)
const gameResult = ref<GameResult | null>(null)

const startGame = () => {
  currentPage.value = 'level'
}

const selectLevel = (level: number) => {
  selectedLevel.value = level
  currentPage.value = 'game'
}

const backToStart = () => {
  currentPage.value = 'start'
}

const backToLevel = () => {
  currentPage.value = 'level'
}

const handleGameOver = (result: GameResult) => {
  gameResult.value = result
  currentPage.value = 'result'
}

const retryLevel = () => {
  currentPage.value = 'game'
}

const nextLevel = () => {
  selectedLevel.value++
  currentPage.value = 'game'
}
</script>

<style scoped>
.app-container {
  width: 100%;
  height: 100%;
  position: relative;
}
</style>
