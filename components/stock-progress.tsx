import { Progress } from "@/components/ui/progress"
import { Badge } from "@/components/ui/badge"

interface StockProgressProps {
  sold: number
  reserved: number
  stockAmount: number
  showLabels?: boolean
  className?: string
}

export function StockProgress({ sold, reserved, stockAmount, showLabels = true, className = "" }: StockProgressProps) {
  const totalOriginal = sold + reserved + stockAmount
  const soldPercentage = totalOriginal > 0 ? (sold / totalOriginal) * 100 : 0
  const reservedPercentage = totalOriginal > 0 ? (reserved / totalOriginal) * 100 : 0
  const availablePercentage = totalOriginal > 0 ? (stockAmount / totalOriginal) * 100 : 0

  return (
    <div className={`space-y-2 ${className}`}>
      {showLabels && (
        <div className="flex justify-between text-xs text-gray-600">
          <span>Stock Status</span>
          <span>{totalOriginal} total</span>
        </div>
      )}

      <div className="relative">
        {/* Background for available stock */}
        <Progress value={100} className="h-3 bg-gray-200" />

        {/* Sold items (green) */}
        <div
          className="absolute top-0 left-0 h-3 bg-green-500 rounded-l-full transition-all duration-300"
          style={{ width: `${soldPercentage}%` }}
        />

        {/* Reserved items (yellow) */}
        <div
          className="absolute top-0 h-3 bg-yellow-500 transition-all duration-300"
          style={{
            left: `${soldPercentage}%`,
            width: `${reservedPercentage}%`,
            borderRadius: reservedPercentage > 0 && soldPercentage + reservedPercentage >= 100 ? "0 6px 6px 0" : "0",
          }}
        />

        {/* Available stock (blue) - shows in remaining space */}
        <div
          className="absolute top-0 h-3 bg-blue-500 rounded-r-full transition-all duration-300"
          style={{
            left: `${soldPercentage + reservedPercentage}%`,
            width: `${availablePercentage}%`,
            borderRadius: availablePercentage > 0 ? "0 6px 6px 0" : "0",
          }}
        />
      </div>

      {showLabels && (
        <div className="flex justify-between text-xs">
          <div className="flex items-center space-x-4">
            <div className="flex items-center space-x-1">
              <div className="w-2 h-2 bg-green-500 rounded-full" />
              <span>Sold: {sold}</span>
            </div>
            <div className="flex items-center space-x-1">
              <div className="w-2 h-2 bg-yellow-500 rounded-full" />
              <span>Reserved: {reserved}</span>
            </div>
            <div className="flex items-center space-x-1">
              <div className="w-2 h-2 bg-blue-500 rounded-full" />
              <span>Available: {stockAmount}</span>
            </div>
          </div>
        </div>
      )}

      {/* Stock status badge */}
      {showLabels && (
        <div className="flex justify-end">
          {stockAmount === 0 && reserved === 0 && (
            <Badge variant="destructive" className="text-xs">
              Out of Stock
            </Badge>
          )}
          {stockAmount === 0 && reserved > 0 && <Badge className="bg-yellow-500 text-xs">All Reserved</Badge>}
          {stockAmount > 0 && stockAmount <= 5 && <Badge className="bg-orange-500 text-xs">Low Stock</Badge>}
          {stockAmount > 5 && <Badge className="bg-green-500 text-xs">In Stock</Badge>}
        </div>
      )}
    </div>
  )
}
