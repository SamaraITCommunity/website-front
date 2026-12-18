const rows = ["..222....",".21112...",".21112...","3211123..","3.222.3..",".33333...","...1.....","..222...."]

export function MicrophoneMark() {
  const palette: Record<string, string> = { '1': '#8ed4ff', '2': '#54a6e6', '3': '#2684be' }
  return (
    <svg aria-hidden="true" width="44" height="39" viewBox="0 0 9 8" shapeRendering="crispEdges">
      {rows.flatMap((row, y) => Array.from(row, (color, x) =>
        color === '.' ? null : <rect key={`${x}-${y}`} x={x} y={y} width="1" height="1" fill={palette[color]} />,
      ))}
    </svg>
  )
}
