const rows = [".222222..","21111112.","21212122.","21111112.",".2222233.","..23..333","..3....3."]
const palette: Record<string, string> = { '1': '#8ed4ff', '2': '#54a6e6', '3': '#2684be' }

export function DialogMark() {
  return (
    <svg aria-hidden="true" width="50" height="39" viewBox="0 0 9 7" shapeRendering="crispEdges">
      {rows.flatMap((row, y) => Array.from(row, (color, x) =>
        color === '.' ? null : <rect key={`${x}-${y}`} x={x} y={y} width="1" height="1" fill={palette[color]} />,
      ))}
    </svg>
  )
}
