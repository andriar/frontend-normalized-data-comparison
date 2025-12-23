# Normalizer Performance Comparison App

A Vue 3 + Vite + Pinia application that demonstrates the performance differences between normalized and denormalized data structures using 10,000 users with nested posts and comments.

## Features

- **10,000 Users**: Each user has 2-5 posts, and each post has 3-8 comments
- **Performance Benchmarks**: Compare lookup, update, filter, and render operations
- **Visual Comparison**: Side-by-side performance metrics with visual indicators
- **Data Structure Preview**: View both normalized and denormalized data structures

## Getting Started

### Installation

```bash
npm install
# or
pnpm install
```

### Development

```bash
npm run dev
# or
pnpm dev
```

### Build

```bash
npm run build
# or
pnpm build
```

## How It Works

### Normalized Data Structure

Data is stored in a flat structure:
- `users`: Object with user IDs as keys
- `posts`: Object with post IDs as keys
- `comments`: Object with comment IDs as keys
- `userPostIds`: Mapping of user IDs to post ID arrays
- `postCommentIds`: Mapping of post IDs to comment ID arrays

### Denormalized Data Structure

Data is stored in nested arrays:
- Array of users, each containing nested posts
- Each post contains nested comments

## Performance Benchmarks

The app compares four operations:

1. **Lookup**: Finding entities by ID
2. **Update**: Updating individual entities
3. **Filter**: Searching users by name or email
4. **Render**: Preparing data for display

## Expected Results

Normalized data typically performs better for:
- **Lookup operations**: O(1) object access vs O(n) array search
- **Update operations**: Direct object property updates vs array iteration

Denormalized data may perform better for:
- **Filter operations**: Direct array filtering vs Object.values() conversion overhead
- **Render operations**: No need to reconstruct nested structures

## Summary: Understanding Data Normalization

### What is Normalization?

Data normalization is the process of restructuring nested or array-based data into a flat, ID-keyed structure. Instead of storing data in nested arrays, each entity type is stored in its own "table" (object) where entities are accessed by their ID as the key.

### Why Normalize?

**Benefits:**
1. **O(1) Lookups**: Direct object property access instead of O(n) array searches
2. **Easier Updates**: Update individual entities without searching through arrays
3. **No Duplication**: Each entity is stored once, referenced by ID
4. **Consistent State**: Single source of truth for each entity
5. **Memory Efficiency**: Avoids duplicating nested data

**Trade-offs:**
1. **Reconstruction Overhead**: Must rebuild nested structures for display
2. **Conversion Cost**: Object.values() overhead when filtering collections
3. **Complexity**: More complex data structure to manage

### Benchmark Results Summary

Based on testing with 10,000 users:

| Operation | Normalized Performance | Denormalized Performance | Winner |
|-----------|----------------------|-------------------------|--------|
| **Lookup** | ~1.70µs | ~779.10µs | ✅ Normalized (458x faster) |
| **Update** | ~6.30µs | ~780.10µs | ✅ Normalized (123x faster) |
| **Filter** | ~33.81ms | ~14.50ms | ✅ Denormalized (2.3x faster) |
| **Render** | ~4.57ms | ~18.60µs | ✅ Denormalized (245x faster) |

### Why Normalized Loses on Filter & Render

**Filter Operation:**
- **Normalized**: Must convert object to array using `Object.values()`, then filter (conversion overhead)
- **Denormalized**: Direct array filtering (already an array, no conversion needed)

**Render Operation:**
- **Normalized**: Must reconstruct nested structure by:
  - Looking up user
  - Looking up all post IDs for user
  - Looking up each post
  - Looking up all comment IDs for each post
  - Looking up each comment
  - Rebuilding the nested structure
- **Denormalized**: Simple array slice - data is already in the desired format

### When to Use Normalization

**Use Normalization When:**
- ✅ Frequently looking up individual entities by ID
- ✅ Frequently updating individual entities
- ✅ Working with many-to-many relationships
- ✅ Memory efficiency is important (avoiding duplication)
- ✅ Data consistency is critical (single source of truth)

**Use Denormalization When:**
- ✅ Frequently displaying full nested structures
- ✅ Frequently filtering/searching entire collections
- ✅ Data is mostly read-only
- ✅ Simplicity is more important than performance
- ✅ Rendering performance is critical

### Real-World Optimization Strategies

In production applications, you can optimize by:
- **Caching**: Cache denormalized views for rendering
- **Indexes**: Create indexes for common filter operations
- **Hybrid Approach**: Normalize for updates, denormalize for display
- **Selective Normalization**: Only normalize frequently accessed entities
- **Lazy Denormalization**: Only reconstruct when needed

## Project Structure

```
src/
├── components/
│   ├── BenchmarkControls.vue    # Controls for running benchmarks
│   ├── DataDisplay.vue          # Preview of data structures
│   └── PerformanceComparison.vue # Performance metrics display
├── stores/
│   ├── normalizedStore.ts       # Pinia store for normalized data
│   └── denormalizedStore.ts      # Pinia store for denormalized data
├── types/
│   └── index.ts                 # TypeScript type definitions
├── utils/
│   ├── dataGenerator.ts         # Generates 10k users with nested data
│   ├── normalizer.ts            # Normalization utilities
│   └── performance.ts           # Performance measurement utilities
├── App.vue                      # Main application component
└── main.ts                      # Application entry point
```

