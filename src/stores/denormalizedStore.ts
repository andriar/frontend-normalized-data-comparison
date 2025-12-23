import { defineStore } from 'pinia'
import type { User, Post, Comment, BenchmarkResult } from '../types'
import { measurePerformance } from '../utils/performance'

export const useDenormalizedStore = defineStore('denormalized', {
  state: () => ({
    users: [] as User[],
    isLoaded: false
  }),

  actions: {
    setUsers(users: User[]) {
      this.users = users
      this.isLoaded = true
    },

    lookupUser(userId: number): User | undefined {
      return this.users.find((u) => u.id === userId)
    },

    lookupPost(postId: number): Post | undefined {
      for (const user of this.users) {
        const post = user.posts.find((p) => p.id === postId)
        if (post) return post
      }
      return undefined
    },

    lookupComment(commentId: number): Comment | undefined {
      for (const user of this.users) {
        for (const post of user.posts) {
          const comment = post.comments.find((c) => c.id === commentId)
          if (comment) return comment
        }
      }
      return undefined
    },

    updateUser(userId: number, updates: Partial<Omit<User, 'id' | 'posts'>>) {
      const user = this.lookupUser(userId)
      if (user) {
        Object.assign(user, updates)
      }
    },

    updatePost(postId: number, updates: Partial<Omit<Post, 'id' | 'userId' | 'comments'>>) {
      const post = this.lookupPost(postId)
      if (post) {
        Object.assign(post, updates)
      }
    },

    updateComment(commentId: number, updates: Partial<Omit<Comment, 'id' | 'postId' | 'userId'>>) {
      const comment = this.lookupComment(commentId)
      if (comment) {
        Object.assign(comment, updates)
      }
    },

    filterUsers(query: string): User[] {
      const lowerQuery = query.toLowerCase()
      return this.users.filter(
        (user) =>
          user.name.toLowerCase().includes(lowerQuery) ||
          user.email.toLowerCase().includes(lowerQuery)
      )
    },

    prepareForRender(): User[] {
      // Return first 100 users for rendering
      return this.users.slice(0, 100)
    },

    benchmarkLookup(iterations: number = 100): BenchmarkResult {
      const randomIds = Array.from({ length: iterations }, () =>
        Math.floor(Math.random() * this.users.length) + 1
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
        normalizedTime: 0, // Will be set by comparison
        denormalizedTime: averageTime,
        speedup: 0,
        iterations
      }
    },

    benchmarkUpdate(iterations: number = 100): BenchmarkResult {
      const randomIds = Array.from({ length: iterations }, () =>
        Math.floor(Math.random() * this.users.length) + 1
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
        normalizedTime: 0,
        denormalizedTime: averageTime,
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
        normalizedTime: 0,
        denormalizedTime: averageTime,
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
        normalizedTime: 0,
        denormalizedTime: averageTime,
        speedup: 0,
        iterations
      }
    }
  }
})

