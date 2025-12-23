import { defineStore } from 'pinia'
import type { User, Post, Comment, NormalizedUsers, BenchmarkResult } from '../types'
import { measurePerformance } from '../utils/performance'
import { denormalizeUser } from '../utils/normalizer'

export const useNormalizedStore = defineStore('normalized', {
  state: () => ({
    normalized: {
      users: {} as Record<number, Omit<User, 'posts'>>,
      posts: {} as Record<number, Omit<Post, 'comments'>>,
      comments: {} as Record<number, Comment>,
      userPostIds: {} as Record<number, number[]>,
      postCommentIds: {} as Record<number, number[]>
    } as NormalizedUsers,
    isLoaded: false
  }),

  actions: {
    setNormalized(normalized: NormalizedUsers) {
      this.normalized = normalized
      this.isLoaded = true
    },

    lookupUser(userId: number): Omit<User, 'posts'> | undefined {
      return this.normalized.users[userId]
    },

    lookupPost(postId: number): Omit<Post, 'comments'> | undefined {
      return this.normalized.posts[postId]
    },

    lookupComment(commentId: number): Comment | undefined {
      return this.normalized.comments[commentId]
    },

    updateUser(userId: number, updates: Partial<Omit<User, 'id' | 'posts'>>) {
      const user = this.normalized.users[userId]
      if (user) {
        this.normalized.users[userId] = { ...user, ...updates }
      }
    },

    updatePost(postId: number, updates: Partial<Omit<Post, 'id' | 'userId' | 'comments'>>) {
      const post = this.normalized.posts[postId]
      if (post) {
        this.normalized.posts[postId] = { ...post, ...updates }
      }
    },

    updateComment(commentId: number, updates: Partial<Omit<Comment, 'id' | 'postId' | 'userId'>>) {
      const comment = this.normalized.comments[commentId]
      if (comment) {
        this.normalized.comments[commentId] = { ...comment, ...updates }
      }
    },

    filterUsers(query: string): Omit<User, 'posts'>[] {
      const lowerQuery = query.toLowerCase()
      return Object.values(this.normalized.users).filter(
        (user) =>
          user.name.toLowerCase().includes(lowerQuery) ||
          user.email.toLowerCase().includes(lowerQuery)
      )
    },

    prepareForRender(): User[] {
      // Return first 100 users for rendering (denormalized)
      const userIds = Object.keys(this.normalized.users)
        .slice(0, 100)
        .map(Number)
      return userIds
        .map((id) => denormalizeUser(id, this.normalized))
        .filter((u): u is User => u !== null)
    },

    benchmarkLookup(iterations: number = 100): BenchmarkResult {
      const userIds = Object.keys(this.normalized.users).map(Number)
      const randomIds = Array.from({ length: iterations }, () =>
        userIds[Math.floor(Math.random() * userIds.length)]
      )

      const { averageTime } = measurePerformance(
        () => {
          const id = randomIds[Math.floor(Math.random() * randomIds.length)]
          this.lookupUser(id)
        },
        iterations
      )

      return {
        operation: 'lookup',
        normalizedTime: averageTime,
        denormalizedTime: 0, // Will be set by comparison
        speedup: 0,
        iterations
      }
    },

    benchmarkUpdate(iterations: number = 100): BenchmarkResult {
      const userIds = Object.keys(this.normalized.users).map(Number)
      const randomIds = Array.from({ length: iterations }, () =>
        userIds[Math.floor(Math.random() * userIds.length)]
      )

      const { averageTime } = measurePerformance(
        () => {
          const id = randomIds[Math.floor(Math.random() * randomIds.length)]
          this.updateUser(id, { name: `Updated User ${id}` })
        },
        iterations
      )

      return {
        operation: 'update',
        normalizedTime: averageTime,
        denormalizedTime: 0,
        speedup: 0,
        iterations
      }
    },

    benchmarkFilter(iterations: number = 10): BenchmarkResult {
      const queries = ['user', '1', 'example', 'test', 'john']

      const { averageTime } = measurePerformance(
        () => {
          queries.forEach((query) => this.filterUsers(query))
        },
        iterations
      )

      return {
        operation: 'filter',
        normalizedTime: averageTime,
        denormalizedTime: 0,
        speedup: 0,
        iterations
      }
    },

    benchmarkRender(iterations: number = 100): BenchmarkResult {
      const { averageTime } = measurePerformance(
        () => {
          this.prepareForRender()
        },
        iterations
      )

      return {
        operation: 'render',
        normalizedTime: averageTime,
        denormalizedTime: 0,
        speedup: 0,
        iterations
      }
    }
  }
})

