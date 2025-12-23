export interface Comment {
  id: number
  text: string
  postId: number
  userId: number
}

export interface Post {
  id: number
  title: string
  content: string
  userId: number
  comments: Comment[]
}

export interface User {
  id: number
  name: string
  email: string
  posts: Post[]
}

export interface NormalizedUsers {
  users: Record<number, Omit<User, 'posts'>>
  posts: Record<number, Omit<Post, 'comments'>>
  comments: Record<number, Comment>
  userPostIds: Record<number, number[]>
  postCommentIds: Record<number, number[]>
}

export interface BenchmarkResult {
  operation: string
  normalizedTime: number
  denormalizedTime: number
  speedup: number
  iterations: number
}

export interface PerformanceMetrics {
  lookup: BenchmarkResult | null
  update: BenchmarkResult | null
  filter: BenchmarkResult | null
  render: BenchmarkResult | null
}

