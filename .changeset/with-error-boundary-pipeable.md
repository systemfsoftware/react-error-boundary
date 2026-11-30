---
"@systemfsoftware/react-error-boundary": patch
---

`withErrorBoundary` accepts the error boundary props alone and returns a function that takes the wrapped component, so it composes in a pipe. Passing the component first keeps working.
