export const COGRISS_MARK_ARC_PATH =
  "M47.98 15.46A23 23 0 1 0 29.2 54.8L36.39 41.34A10.4 10.4 0 1 1 41.04 26.45Z";

export const COGRISS_MARK_BAR_PATH =
  "M31.2 29.8H54.9A23 23 0 0 1 32.6 55L41.1 39.2H26.2Z";

export const COGRISS_MARK_PATH = `${COGRISS_MARK_ARC_PATH} ${COGRISS_MARK_BAR_PATH}`;

export function BrandMark({
  size = 24,
  className,
}: {
  size?: number;
  className?: string;
}) {
  return (
    <svg
      viewBox="0 0 64 64"
      width={size}
      height={size}
      className={className}
      aria-hidden="true"
    >
      <path d={COGRISS_MARK_PATH} fill="currentColor" />
    </svg>
  );
}
