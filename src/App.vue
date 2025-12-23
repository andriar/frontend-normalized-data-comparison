<template>
  <div class="min-h-screen bg-gray-100">
    <header class="bg-white shadow-md">
      <div class="container mx-auto px-4 py-6">
        <h1 class="text-3xl font-bold text-gray-800">
          Normalizer Performance Comparison
        </h1>
        <p class="text-gray-600 mt-2">
          Compare performance between normalized and denormalized data structures with 10,000 users
        </p>
      </div>
    </header>

    <main class="container mx-auto px-4 py-8">
      <div v-if="loading" class="text-center py-12">
        <div class="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500"></div>
        <p class="mt-4 text-gray-600">Generating 10,000 users with posts and comments...</p>
        <p class="mt-2 text-sm text-gray-500">This may take a few seconds</p>
      </div>

      <div v-else class="space-y-6">
        <!-- Statistics Summary -->
        <div class="bg-white p-6 rounded-lg shadow-md">
          <h2 class="text-2xl font-bold mb-4">Data Statistics</h2>
          <div class="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div class="bg-blue-50 p-4 rounded">
              <div class="text-sm text-gray-600">Total Users</div>
              <div class="text-2xl font-bold text-blue-600">{{ stats.totalUsers }}</div>
            </div>
            <div class="bg-green-50 p-4 rounded">
              <div class="text-sm text-gray-600">Total Posts</div>
              <div class="text-2xl font-bold text-green-600">{{ stats.totalPosts }}</div>
            </div>
            <div class="bg-purple-50 p-4 rounded">
              <div class="text-sm text-gray-600">Total Comments</div>
              <div class="text-2xl font-bold text-purple-600">{{ stats.totalComments }}</div>
            </div>
            <div class="bg-orange-50 p-4 rounded">
              <div class="text-sm text-gray-600">Data Loaded</div>
              <div class="text-2xl font-bold text-orange-600">{{ stats.isLoaded ? 'Yes' : 'No' }}</div>
            </div>
          </div>
        </div>

        <!-- Benchmark Controls -->
        <BenchmarkControls @benchmark-complete="handleBenchmarkComplete" />

        <!-- Performance Comparison -->
        <PerformanceComparison :metrics="performanceMetrics" />

        <!-- Data Display -->
        <DataDisplay />
      </div>
    </main>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useNormalizedStore } from './stores/normalizedStore'
import { useDenormalizedStore } from './stores/denormalizedStore'
import { generateUsers } from './utils/dataGenerator'
import { normalizeUsers } from './utils/normalizer'
import BenchmarkControls from './components/BenchmarkControls.vue'
import PerformanceComparison from './components/PerformanceComparison.vue'
import DataDisplay from './components/DataDisplay.vue'
import type { PerformanceMetrics } from './types'

const normalizedStore = useNormalizedStore()
const denormalizedStore = useDenormalizedStore()

const loading = ref(true)
const performanceMetrics = ref<PerformanceMetrics>({
  lookup: null,
  update: null,
  filter: null,
  render: null
})

const stats = computed(() => {
  const totalUsers = denormalizedStore.users.length
  const totalPosts = denormalizedStore.users.reduce(
    (sum, user) => sum + user.posts.length,
    0
  )
  const totalComments = denormalizedStore.users.reduce(
    (sum, user) =>
      sum + user.posts.reduce((postSum, post) => postSum + post.comments.length, 0),
    0
  )

  return {
    totalUsers,
    totalPosts,
    totalComments,
    isLoaded: normalizedStore.isLoaded && denormalizedStore.isLoaded
  }
})

function handleBenchmarkComplete(metrics: PerformanceMetrics) {
  // Merge new metrics with existing ones
  performanceMetrics.value = {
    ...performanceMetrics.value,
    ...metrics
  }
}

onMounted(async () => {
  try {
    // Generate 10,000 users with nested data
    const users = generateUsers(10000)

    // Set denormalized data
    denormalizedStore.setUsers(users)

    // Normalize and set normalized data
    const normalized = normalizeUsers(users)
    normalizedStore.setNormalized(normalized)
  } catch (error) {
    console.error('Error loading data:', error)
  } finally {
    loading.value = false
  }
})
</script>

