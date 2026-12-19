/* eslint-disable @typescript-eslint/no-explicit-any */
import { useEffect } from "react";
import { ApiPagedResponse } from "../types/ApiPagedResponse";

// Modificando la firma para que use ApiPagedResponse
export const usePaginatedRequest = (
  asyncFn: () => Promise<ApiPagedResponse>,
  successFunction: (
    results: any,
    next: string | null,
    previous: string | null,
    count: number,
  ) => void,
  returnFunction: () => void,
  dependencies: any[] = [],
) => {
  useEffect(() => {
    let isActive = true;
    asyncFn().then((result) => {
      if (isActive) {
        successFunction(
          result.results,
          result.next,
          result.previous,
          result.count,
        );
      }
    });
    return () => {
      returnFunction && returnFunction();
      isActive = false;
    };
  }, dependencies);
};
