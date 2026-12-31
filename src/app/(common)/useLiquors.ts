"use client";

import type { Liquor } from "./liquorSwap";
import { useApiBody } from "./useApiBody";

/** 전통주 소개 목록. 재료 이름이 이 목록에 있으면 전통주임 */
export const useLiquors = () => useApiBody<Liquor[]>("/liquor/getAll");
