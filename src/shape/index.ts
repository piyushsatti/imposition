// Public surface of the shape mechanism (03-Shape.md, SHAPE-1 arm B,
// decided high confidence: ../prototypes/shape1/DECISION.md). A component
// imports from here, never reaches into ./bucketToken or
// ./useContainerToken directly, so this file is the one place the surface
// is reviewed when it changes.

export { bucketToken, type Band } from "./bucketToken";
export { useContainerToken } from "./useContainerToken";
export { STANDARD_BANDS } from "./standardBands";
