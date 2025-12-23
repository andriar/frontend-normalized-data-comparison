<template>
  <div class="performance-comparison p-6 bg-white rounded-lg shadow-md">
    <h2 class="text-2xl font-bold mb-4">Performance Comparison</h2>

    <div v-if="!hasResults" class="text-gray-500 text-center py-8">
      Run benchmarks to see performance comparison
    </div>

    <div v-else class="overflow-x-auto">
      <table class="w-full border-collapse">
        <thead>
          <tr class="bg-gray-100">
            <th class="border border-gray-300 px-4 py-2 text-left">Operation</th>
            <th class="border border-gray-300 px-4 py-2 text-left">Normalized Time</th>
            <th class="border border-gray-300 px-4 py-2 text-left">Denormalized Time</th>
            <th class="border border-gray-300 px-4 py-2 text-left">Speedup</th>
            <th class="border border-gray-300 px-4 py-2 text-left">Winner</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="[operation, result] in filteredResults" :key="operation">
            <td class="border border-gray-300 px-4 py-2 font-semibold capitalize">
              {{ operation }}
            </td>
            <td class="border border-gray-300 px-4 py-2">
              {{ formatTime(result.normalizedTime) }}
            </td>
            <td class="border border-gray-300 px-4 py-2">
              {{ formatTime(result.denormalizedTime) }}
            </td>
            <td class="border border-gray-300 px-4 py-2">
              <span :class="getSpeedupClass(result.speedup)">
                {{ result.speedup.toFixed(2) }}x
              </span>
            </td>
            <td class="border border-gray-300 px-4 py-2">
              <span :class="getWinnerClass(result.speedup)">
                {{ result.speedup > 1 ? 'Normalized' : 'Denormalized' }}
              </span>
            </td>
          </tr>
        </tbody>
      </table>
    </div>

    <div v-if="hasResults" class="mt-6">
      <h3 class="text-lg font-semibold mb-3">Visual Comparison</h3>
      <div class="space-y-4">
        <div v-for="[operation, result] in filteredResults" :key="operation">
          <div class="flex items-center gap-2 mb-1">
            <span class="w-24 text-sm font-medium capitalize">{{ operation }}:</span>
            <div class="flex-1 bg-gray-200 rounded-full h-6 relative overflow-hidden">
              <div
                class="absolute left-0 top-0 h-full bg-blue-500 rounded-full"
                :style="{ width: `${getNormalizedPercentage(result)}%` }"
              ></div>
              <div
                class="absolute right-0 top-0 h-full bg-red-500 rounded-full"
                :style="{ width: `${getDenormalizedPercentage(result)}%` }"
              ></div>
            </div>
          </div>
          <div class="flex gap-4 text-xs text-gray-600 ml-28">
            <span>Normalized: {{ formatTime(result.normalizedTime) }}</span>
            <span>Denormalized: {{ formatTime(result.denormalizedTime) }}</span>
          </div>
        </div>
      </div>
      <div class="mt-4 flex gap-4 text-sm">
        <div class="flex items-center gap-2">
          <div class="w-4 h-4 bg-blue-500 rounded"></div>
          <span>Normalized</span>
        </div>
        <div class="flex items-center gap-2">
          <div class="w-4 h-4 bg-red-500 rounded"></div>
          <span>Denormalized</span>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import type { PerformanceMetrics, BenchmarkResult } from '../types'
import { formatTime } from '../utils/performance'

const props = defineProps<{
  metrics: PerformanceMetrics
}>()

const results = computed(() => props.metrics)

const filteredResults = computed(() => {
  return Object.entries(results.value).filter(([_, result]) => result !== null) as [
    string,
    BenchmarkResult
  ][]
})

const hasResults = computed(() => {
  return filteredResults.value.length > 0
})

function getSpeedupClass(speedup: number): string {
  if (speedup > 1.5) return 'text-green-600 font-bold'
  if (speedup > 1) return 'text-green-500 font-semibold'
  if (speedup < 0.7) return 'text-red-600 font-bold'
  if (speedup < 1) return 'text-red-500 font-semibold'
  return 'text-gray-600'
}

function getWinnerClass(speedup: number): string {
  return speedup > 1 ? 'text-green-600 font-bold' : 'text-red-600 font-bold'
}

function getNormalizedPercentage(result: BenchmarkResult | null): number {
  if (!result) return 0
  const max = Math.max(result.normalizedTime, result.denormalizedTime)
  if (max === 0) return 0
  return (result.normalizedTime / max) * 100
}

function getDenormalizedPercentage(result: BenchmarkResult | null): number {
  if (!result) return 0
  const max = Math.max(result.normalizedTime, result.denormalizedTime)
  if (max === 0) return 0
  return (result.denormalizedTime / max) * 100
}
</script>

