---
"@systemfsoftware/react-error-boundary": patch
---

A `resetKeys` change reports `onReset` and then resets the boundary after commit, as upstream does, so a caller that clears the failed state in `onReset` has its children retry with that state already cleared. `useErrorBoundary`'s `resetBoundary` forwards its arguments to `onReset`, and `withErrorBoundary` renders the wrapped component with `createElement` and names memoized and forwarded components in `displayName`.
