const rows = [".......2.","......12.",".....12..","2...12...","12.12....",".112.....","..2......"]

export function MailMark() {
  return (
    <svg aria-hidden="true" width="50" height="39" viewBox="0 0 9 7" shapeRendering="crispEdges">
      {rows.flatMap((row, y) => Array.from(row, (color, x) =>
        color === '.' ? null : <rect key={`${x}-${y}`} x={x} y={y} width="1" height="1" fill={color === '1' ? '#8ed4ff' : '#54a6e6'} />,
      ))}
    </svg>
  )
}
