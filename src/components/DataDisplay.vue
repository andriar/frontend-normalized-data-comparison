<template>
  <div class="data-display p-6 bg-white rounded-lg shadow-md">
    <h2 class="text-2xl font-bold mb-4">Data Structure Preview</h2>
    <div class="mb-4 flex gap-4">
      <button
        @click="viewMode = 'normalized'"
        :class="[
          'px-4 py-2 rounded',
          viewMode === 'normalized'
            ? 'bg-blue-500 text-white'
            : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
        ]"
      >
        Normalized View
      </button>
      <button
        @click="viewMode = 'denormalized'"
        :class="[
          'px-4 py-2 rounded',
          viewMode === 'denormalized'
            ? 'bg-blue-500 text-white'
            : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
        ]"
      >
        Denormalized View
      </button>
    </div>

    <div v-if="viewMode === 'normalized'" class="space-y-4">
      <div>
        <h3 class="text-lg font-semibold mb-2">Normalized Structure</h3>
        <div class="bg-gray-50 p-4 rounded text-sm font-mono overflow-auto max-h-96">
          <div class="mb-2">
            <strong>Users:</strong> {{ Object.keys(normalizedStore.normalized.users).length }} entities
          </div>
          <div class="mb-2">
            <strong>Posts:</strong> {{ Object.keys(normalizedStore.normalized.posts).length }} entities
          </div>
          <div class="mb-2">
            <strong>Comments:</strong> {{ Object.keys(normalizedStore.normalized.comments).length }} entities
          </div>
          <div class="mt-4">
            <strong>Sample User (ID: 1):</strong>
            <pre class="mt-2 p-2 bg-white rounded">{{ JSON.stringify(normalizedStore.normalized.users[1], null, 2) }}</pre>
          </div>
          <div class="mt-4">
            <strong>User 1 Post IDs:</strong>
            <pre class="mt-2 p-2 bg-white rounded">{{ JSON.stringify(normalizedStore.normalized.userPostIds[1]?.slice(0, 5), null, 2) }}</pre>
          </div>
        </div>
      </div>
    </div>

    <div v-else class="space-y-4">
      <div>
        <h3 class="text-lg font-semibold mb-2">Denormalized Structure</h3>
        <div class="bg-gray-50 p-4 rounded text-sm font-mono overflow-auto max-h-96">
          <div class="mb-2">
            <strong>Total Users:</strong> {{ denormalizedStore.users.length }}
          </div>
          <div class="mb-2">
            <strong>Total Posts:</strong> {{ totalPosts }}
          </div>
          <div class="mb-2">
            <strong>Total Comments:</strong> {{ totalComments }}
          </div>
          <div class="mt-4">
            <strong>Sample User (ID: 1):</strong>
            <pre class="mt-2 p-2 bg-white rounded">{{ JSON.stringify(sampleUser, null, 2) }}</pre>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import { useNormalizedStore } from '../stores/normalizedStore'
import { useDenormalizedStore } from '../stores/denormalizedStore'
import type { User } from '../types'

const normalizedStore = useNormalizedStore()
const denormalizedStore = useDenormalizedStore()

const viewMode = ref<'normalized' | 'denormalized'>('normalized')

const totalPosts = computed(() => {
  return denormalizedStore.users.reduce((sum, user) => sum + user.posts.length, 0)
})

const totalComments = computed(() => {
  return denormalizedStore.users.reduce(
    (sum, user) => sum + user.posts.reduce((postSum, post) => postSum + post.comments.length, 0),
    0
  )
})

const sampleUser = computed<User | null>(() => {
  const user = denormalizedStore.users.find((u) => u.id === 1)
  if (!user) return null

  // Return a simplified version for display
  return {
    ...user,
    posts: user.posts.slice(0, 2).map((post) => ({
      ...post,
      comments: post.comments.slice(0, 2)
    }))
  }
})
</script>

