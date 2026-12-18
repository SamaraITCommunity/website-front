const rows = [".22222222.","2113111112","2333333332","2.1......2","2..1..22.2","2.1......2",".22222222."]
const palette: Record<string, string> = { '1': '#8ed4ff', '2': '#54a6e6', '3': '#2684be' }

export function TerminalMark() {
  return (
    <svg aria-hidden="true" width="56" height="39" viewBox="0 0 10 7" shapeRendering="crispEdges">
      {rows.flatMap((row, y) => Array.from(row, (color, x) =>
        color === '.' ? null : <rect key={`${x}-${y}`} x={x} y={y} width="1" height="1" fill={palette[color]} />,
      ))}
    </svg>
  )
}
