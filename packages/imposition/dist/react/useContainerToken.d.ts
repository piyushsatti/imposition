import { type RefObject } from "react";
import { type Band } from "../core/bucketToken";
export declare function useContainerToken<const Bands extends readonly Band[]>(ref: RefObject<HTMLElement | null>, bands: Bands): Bands[number]["token"] | null;
