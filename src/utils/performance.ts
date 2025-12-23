export function measurePerformance<T>(
  fn: () => T,
  iterations: number = 1
): { result: T; time: number; averageTime: number } {
  const start = performance.now()
  let result: T

  for (let i = 0; i < iterations; i++) {
    result = fn()
  }

  const end = performance.now()
  const totalTime = end - start
  const averageTime = totalTime / iterations

  return {
    result: result!,
    time: totalTime,
    averageTime
  }
}

export function calculateSpeedup(
  normalizedTime: number,
  denormalizedTime: number
): number {
  if (normalizedTime === 0) return 0
  return denormalizedTime / normalizedTime
}

export function formatTime(ms: number): string {
  if (ms < 0.001) {
    return `${(ms * 1000000).toFixed(2)}ns`
  }
  if (ms < 1) {
    return `${(ms * 1000).toFixed(2)}μs`
  }
  if (ms < 1000) {
    return `${ms.toFixed(2)}ms`
  }
  return `${(ms / 1000).toFixed(2)}s`
}

