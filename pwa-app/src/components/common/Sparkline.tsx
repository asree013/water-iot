import React from 'react'

interface SparklineProps {
  data: number[]
  color?: string
  fillColor?: string
  width?: number
  height?: number
  className?: string
  strokeWidth?: number
}

export const Sparkline: React.FC<SparklineProps> = ({
  data,
  color = '#3b82f6',
  fillColor,
  width = 80,
  height = 24,
  className = '',
  strokeWidth = 2
}) => {
  if (!data || data.length < 2) return null

  const min = Math.min(...data)
  const max = Math.max(...data)
  const range = max - min || 1

  const points = data.map((val, idx) => {
    const x = (idx / (data.length - 1)) * (width - 4) + 2
    const y = height - 3 - ((val - min) / range) * (height - 6)
    return `${x},${y}`
  })

  const pathD = `M ${points.join(' L ')}`
  const areaD = fillColor
    ? `${pathD} L ${width - 2},${height} L 2,${height} Z`
    : undefined

  return (
    <svg
      width={width}
      height={height}
      className={`overflow-visible ${className}`}
      viewBox={`0 0 ${width} ${height}`}
    >
      {fillColor && areaD && (
        <path d={areaD} fill={fillColor} opacity={0.35} />
      )}
      <path
        d={pathD}
        fill="none"
        stroke={color}
        strokeWidth={strokeWidth}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}
