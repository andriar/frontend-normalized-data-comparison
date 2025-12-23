import type { User, NormalizedUsers } from '../types'

export function normalizeUsers(users: User[]): NormalizedUsers {
  const normalized: NormalizedUsers = {
    users: {},
    posts: {},
    comments: {},
    userPostIds: {},
    postCommentIds: {}
  }

  users.forEach((user) => {
    // Store user without posts
    normalized.users[user.id] = {
      id: user.id,
      name: user.name,
      email: user.email
    }

    // Store post IDs for this user
    normalized.userPostIds[user.id] = []

    user.posts.forEach((post) => {
      // Store post without comments
      normalized.posts[post.id] = {
        id: post.id,
        title: post.title,
        content: post.content,
        userId: post.userId
      }

      // Add post ID to user's post list
      normalized.userPostIds[user.id].push(post.id)

      // Store comment IDs for this post
      normalized.postCommentIds[post.id] = []

      post.comments.forEach((comment) => {
        // Store comment
        normalized.comments[comment.id] = comment

        // Add comment ID to post's comment list
        normalized.postCommentIds[post.id].push(comment.id)
      })
    })
  })

  return normalized
}

export function denormalizeUser(
  userId: number,
  normalized: NormalizedUsers
): User | null {
  const user = normalized.users[userId]
  if (!user) return null

  const postIds = normalized.userPostIds[userId] || []
  const posts = postIds.map((postId) => {
    const post = normalized.posts[postId]
    if (!post) return null

    const commentIds = normalized.postCommentIds[postId] || []
    const comments = commentIds
      .map((commentId) => normalized.comments[commentId])
      .filter((c): c is typeof normalized.comments[number] => c !== undefined)

    return {
      ...post,
      comments
    }
  }).filter((p): p is NonNullable<typeof p> => p !== null)

  return {
    ...user,
    posts
  }
}

export function denormalizeUsers(normalized: NormalizedUsers): User[] {
  return Object.keys(normalized.users).map((id) => {
    return denormalizeUser(Number(id), normalized)
  }).filter((u): u is User => u !== null)
}

