const pixels = [".1....1.","22222222","1......2","1.2.2..2","1..3.3.2","12222222","..3....."]

export function CalendarMark() {
  const palette: Record<string, string> = { '1': '#8ed4ff', '2': '#54a6e6', '3': '#2684be' }
  return (
    <svg aria-hidden="true" width="50" height="39" viewBox="0 0 9 7" shapeRendering="crispEdges">
      {pixels.flatMap((row, y) => Array.from(row, (color, x) =>
        color === '.' ? null : <rect key={`${x}-${y}`} x={x} y={y} width="1" height="1" fill={palette[color]} />,
      ))}
    </svg>
  )
}
