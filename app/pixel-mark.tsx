export const conversationPixels = [
  '.000000..',
  '01111110.',
  '01010100.',
  '01111110.',
  '.0000022.',
  '..02..222',
  '..2....2.',
]

const colors = ['#54a6e6', '#8ed4ff', '#2684be']

export function PixelMark({ rows, className, height }: { rows: string[]; className: string; height: number }) {
  const width = rows[0].length

  return (
    <svg aria-hidden="true" className={className} width={width * height / rows.length} height={height} viewBox={`0 0 ${width} ${rows.length}`} shapeRendering="crispEdges">
      {rows.flatMap((row, y) => Array.from(row, (color, x) => color === '.' ? null : (
        <rect key={y * width + x} x={x} y={y} width={1} height={1} fill={colors[Number(color)]} />
      )))}
    </svg>
  )
}
