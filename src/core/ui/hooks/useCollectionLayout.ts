import { useLayoutEffect, useRef, useState } from "react";

export function readCollectionPage<T>(value: unknown): {
  results: T[];
  count: number;
} {
  if (
    !value ||
    typeof value !== "object" ||
    !("results" in value) ||
    !Array.isArray(value.results) ||
    !("count" in value) ||
    typeof value.count !== "number"
  ) {
    throw new Error("Invalid paginated response");
  }
  return { results: value.results as T[], count: value.count };
}

export function collectionLayout(width: number, height: number) {
  const columns = width >= 800 ? 4 : width >= 540 ? 2 : 1;
  const rows = columns > 1 && height >= 400 ? 2 : 1;
  return { columns, rows, pageSize: columns * rows };
}

// The API serves batches of eight; smaller screens paginate within those batches.
export function collectionPage(page: number, pageSize: number) {
  const offset = (page - 1) * pageSize;
  return {
    serverPage: Math.floor(offset / 8) + 1,
    start: offset % 8,
    end: (offset % 8) + pageSize,
  };
}

export function useCollectionLayout() {
  const resultsRef = useRef<HTMLDivElement>(null);
  const [layout, setLayout] = useState(() => collectionLayout(0, 0));
  useLayoutEffect(() => {
    const element = resultsRef.current;
    if (!element) return;
    const update = () => {
      const next = collectionLayout(element.clientWidth, element.clientHeight);
      setLayout((old) =>
        old.columns === next.columns && old.rows === next.rows ? old : next,
      );
    };
    update();
    const observer = new ResizeObserver(update);
    observer.observe(element);
    return () => observer.disconnect();
  }, []);
  return { resultsRef, ...layout };
}
