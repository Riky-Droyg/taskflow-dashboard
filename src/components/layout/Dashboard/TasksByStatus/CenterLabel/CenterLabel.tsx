interface CenterLabelProps {
  total: number;
  viewBox?: {
    cx?: number;
    cy?: number;
  };
}

export default function CenterLabel({
  total,
  viewBox,
}: CenterLabelProps) {
  const cx = viewBox?.cx ?? 0;
  const cy = viewBox?.cy ?? 0;

  return (
    <text x={cx} y={cy} textAnchor="middle">
      <tspan
        x={cx}
        dy="-4"
        fill="#0F172A"
        fontSize={26}
        fontWeight={700}
      >
        {total}
      </tspan>

      <tspan
        x={cx}
        dy="20"
        fill="#64748B"
        fontSize={11}
        fontWeight={400}
      >
        Total
      </tspan>
    </text>
  );
}