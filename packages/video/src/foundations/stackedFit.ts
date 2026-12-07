export type InkMetrics = { left: number; width: number };

export type StackedFit = {
  targetWidth: number;
  sizes: [number, number];
  offsets: [number, number];
  fits: boolean;
};

/** Size both lines from their measured ink, independent of line order. */
export const fitStackedLines = (
  lines: [InkMetrics, InkMetrics],
  requestedWidth: number,
  availableWidth: number,
  minSize: number,
  maxSize: number,
  provisionalSize = 100,
): StackedFit => {
  const widths = lines.map(({ width }) => width);
  if (widths.some((width) => !Number.isFinite(width) || width <= 0) ||
      !Number.isFinite(availableWidth) || availableWidth <= 0 ||
      !Number.isFinite(requestedWidth) || requestedWidth <= 0 ||
      minSize <= 0 || maxSize < minSize) {
    throw new Error("Invalid stacked heading measurements or bounds");
  }
  const minimumWidth = Math.max(...widths) * minSize / provisionalSize;
  const maximumWidth = Math.min(availableWidth, ...widths.map((width) => width * maxSize / provisionalSize));
  const fits = minimumWidth <= requestedWidth && requestedWidth <= maximumWidth;
  const targetWidth = Math.max(0, Math.min(requestedWidth, maximumWidth));
  const sizes = lines.map(({ width }) => provisionalSize * targetWidth / width) as [number, number];
  const offsets = lines.map(({ left, width }) => left * targetWidth / width) as [number, number];
  return { targetWidth, sizes, offsets, fits };
};
