<template>
  <div class="benchmark-controls p-6 bg-white rounded-lg shadow-md">
    <h2 class="text-2xl font-bold mb-4">Run Benchmarks</h2>
    <div class="flex flex-wrap gap-3 mb-4">
      <button
        @click="runBenchmark('lookup')"
        :disabled="loading"
        class="px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600 disabled:bg-gray-400 disabled:cursor-not-allowed"
      >
        Benchmark Lookup
      </button>
      <button
        @click="runBenchmark('update')"
        :disabled="loading"
        class="px-4 py-2 bg-green-500 text-white rounded hover:bg-green-600 disabled:bg-gray-400 disabled:cursor-not-allowed"
      >
        Benchmark Update
      </button>
      <button
        @click="runBenchmark('filter')"
        :disabled="loading"
        class="px-4 py-2 bg-purple-500 text-white rounded hover:bg-purple-600 disabled:bg-gray-400 disabled:cursor-not-allowed"
      >
        Benchmark Filter
      </button>
      <button
        @click="runBenchmark('render')"
        :disabled="loading"
        class="px-4 py-2 bg-orange-500 text-white rounded hover:bg-orange-600 disabled:bg-gray-400 disabled:cursor-not-allowed"
      >
        Benchmark Render
      </button>
      <button
        @click="runAllBenchmarks"
        :disabled="loading"
        class="px-4 py-2 bg-indigo-500 text-white rounded hover:bg-indigo-600 disabled:bg-gray-400 disabled:cursor-not-allowed"
      >
        Run All
      </button>
      <button
        @click="clearResults"
        :disabled="loading"
        class="px-4 py-2 bg-red-500 text-white rounded hover:bg-red-600 disabled:bg-gray-400 disabled:cursor-not-allowed"
      >
        Clear Results
      </button>
    </div>
    <div class="flex items-center gap-4">
      <label class="flex items-center gap-2">
        <span>Iterations:</span>
        <input
          v-model.number="iterations"
          type="number"
          min="1"
          max="1000"
          class="px-2 py-1 border border-gray-300 rounded w-20"
        />
      </label>
      <div v-if="loading" class="text-blue-600 font-semibold">
        Running benchmark...
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { useNormalizedStore } from '../stores/normalizedStore'
import { useDenormalizedStore } from '../stores/denormalizedStore'
import { calculateSpeedup } from '../utils/performance'
import type { BenchmarkResult, PerformanceMetrics } from '../types'

const emit = defineEmits<{
  (e: 'benchmark-complete', result: PerformanceMetrics): void
}>()

const normalizedStore = useNormalizedStore()
const denormalizedStore = useDenormalizedStore()

const loading = ref(false)
const iterations = ref(100)

async function runBenchmark(operation: 'lookup' | 'update' | 'filter' | 'render') {
  if (!normalizedStore.isLoaded || !denormalizedStore.isLoaded) {
    alert('Please wait for data to load first')
    return
  }

  loading.value = true

  // Use setTimeout to allow UI to update
  await new Promise((resolve) => setTimeout(resolve, 10))

  try {
    const normResult = normalizedStore[`benchmark${operation.charAt(0).toUpperCase() + operation.slice(1)}` as keyof typeof normalizedStore](
      iterations.value
    ) as BenchmarkResult

    const denormResult = denormalizedStore[`benchmark${operation.charAt(0).toUpperCase() + operation.slice(1)}` as keyof typeof denormalizedStore](
      iterations.value
    ) as BenchmarkResult

    const result: BenchmarkResult = {
      operation,
      normalizedTime: normResult.normalizedTime,
      denormalizedTime: denormResult.denormalizedTime,
      speedup: calculateSpeedup(normResult.normalizedTime, denormResult.denormalizedTime),
      iterations: iterations.value
    }

    emit('benchmark-complete', { [operation]: result } as PerformanceMetrics)
  } finally {
    loading.value = false
  }
}

async function runAllBenchmarks() {
  if (!normalizedStore.isLoaded || !denormalizedStore.isLoaded) {
    alert('Please wait for data to load first')
    return
  }

  loading.value = true

  const results: PerformanceMetrics = {
    lookup: null,
    update: null,
    filter: null,
    render: null
  }

  try {
    for (const operation of ['lookup', 'update', 'filter', 'render'] as const) {
      await new Promise((resolve) => setTimeout(resolve, 10))
      
      const normResult = normalizedStore[`benchmark${operation.charAt(0).toUpperCase() + operation.slice(1)}` as keyof typeof normalizedStore](
        iterations.value
      ) as BenchmarkResult
      const denormResult = denormalizedStore[`benchmark${operation.charAt(0).toUpperCase() + operation.slice(1)}` as keyof typeof denormalizedStore](
        iterations.value
      ) as BenchmarkResult

      results[operation] = {
        operation,
        normalizedTime: normResult.normalizedTime,
        denormalizedTime: denormResult.denormalizedTime,
        speedup: calculateSpeedup(normResult.normalizedTime, denormResult.denormalizedTime),
        iterations: iterations.value
      }
    }

    emit('benchmark-complete', results)
  } finally {
    loading.value = false
  }
}

function clearResults() {
  emit('benchmark-complete', {
    lookup: null,
    update: null,
    filter: null,
    render: null
  })
}
</script>

