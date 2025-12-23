import type { User, Post, Comment } from '../types'

const POST_TITLES = [
  'Getting Started with Vue 3',
  'Understanding Pinia State Management',
  'Performance Optimization Tips',
  'TypeScript Best Practices',
  'Building Scalable Applications',
  'Modern Frontend Architecture',
  'State Normalization Explained',
  'React vs Vue Comparison',
  'Web Performance Metrics',
  'Code Review Guidelines'
]

const POST_CONTENTS = [
  'This is a comprehensive guide to getting started with Vue 3...',
  'Pinia is the official state management library for Vue...',
  'Performance optimization is crucial for modern web apps...',
  'TypeScript provides type safety and better developer experience...',
  'Building scalable applications requires careful planning...',
  'Modern frontend architecture focuses on component reusability...',
  'State normalization helps manage complex data structures...',
  'Both React and Vue have their strengths and weaknesses...',
  'Understanding web performance metrics is essential...',
  'Code reviews help maintain code quality and knowledge sharing...'
]

const COMMENT_TEXTS = [
  'Great article! Very helpful.',
  'I learned a lot from this.',
  'Thanks for sharing.',
  'This is exactly what I needed.',
  'Could you expand on this topic?',
  'I have a question about...',
  'Well written and clear.',
  'Bookmarked for future reference.',
  'This helped me solve my problem.',
  'Looking forward to more content.'
]

function randomInt(min: number, max: number): number {
  return Math.floor(Math.random() * (max - min + 1)) + min
}

function randomItem<T>(array: T[]): T {
  return array[randomInt(0, array.length - 1)]
}

function generateComment(commentId: number, postId: number, userId: number): Comment {
  return {
    id: commentId,
    text: randomItem(COMMENT_TEXTS),
    postId,
    userId
  }
}

function generatePost(postId: number, userId: number, commentIdStart: number): Post {
  const numComments = randomInt(3, 8)
  const comments: Comment[] = []
  
  for (let i = 0; i < numComments; i++) {
    const commentUserId = randomInt(1, 10000) // Random user for comment
    comments.push(generateComment(commentIdStart + i, postId, commentUserId))
  }
  
  return {
    id: postId,
    title: randomItem(POST_TITLES),
    content: randomItem(POST_CONTENTS),
    userId,
    comments
  }
}

function generateUser(userId: number, postIdStart: number, commentIdStart: { current: number }): User {
  const numPosts = randomInt(2, 5)
  const posts: Post[] = []
  
  for (let i = 0; i < numPosts; i++) {
    const postId = postIdStart + i
    const post = generatePost(postId, userId, commentIdStart.current)
    posts.push(post)
    commentIdStart.current += post.comments.length
  }
  
  return {
    id: userId,
    name: `User ${userId}`,
    email: `user${userId}@example.com`,
    posts
  }
}

export function generateUsers(count: number = 10000): User[] {
  const users: User[] = []
  let postId = 1
  const commentIdStart = { current: 1 }
  
  for (let userId = 1; userId <= count; userId++) {
    const user = generateUser(userId, postId, commentIdStart)
    users.push(user)
    postId += user.posts.length
  }
  
  return users
}

