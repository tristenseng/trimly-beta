"use client"

import { useState, useEffect, useCallback } from "react"
import { DollarSign, Clock, Weight, TrendingUp, AlertTriangle } from "lucide-react"
import { calculateTrimPay, type CalculationResult } from "@/lib/trim-pay"

interface CalculatorProps {
  className?: string
}

export function TrimCalculator({ className }: CalculatorProps) {
  const [priceLB, setPriceLB] = useState<number | "">(175)
  const [hours, setHours] = useState<number | "">(8)
  const [grams, setGrams] = useState<number | "">("")
  const [hourlyRate, setHourlyRate] = useState<number | "">(20)
  const [isCommissionOnly, setIsCommissionOnly] = useState(false)
  const [result, setResult] = useState<CalculationResult | null>(null)

  const calculatePay = useCallback(() => {
    setResult(calculateTrimPay({ priceLB, hours, grams, hourlyRate, isCommissionOnly }))
  }, [priceLB, hours, grams, hourlyRate, isCommissionOnly])

  // Auto-calculate when inputs change
  useEffect(() => {
    calculatePay()
  }, [calculatePay])

  return (
    <div className={`bg-card text-card-foreground p-4 sm:p-6 rounded-xl border border-border shadow-lg ${className}`}>
      <div className="space-y-4 sm:space-y-6">
        <div className="text-center">
          <h1 className="text-xl sm:text-2xl font-semibold text-foreground mb-2">Trim Calculator</h1>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
          <div className="space-y-2">
            <label htmlFor="price-lb" className="text-sm font-medium text-foreground">
              Price Per Pound
            </label>
            <div className="relative">
              <DollarSign className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <input
                id="price-lb"
                type="number"
                value={priceLB}
                onChange={(e) => setPriceLB(e.target.value === "" ? "" : Number(e.target.value))}
                placeholder="175"
                className="w-full pl-10 pr-3 py-3 sm:py-3 h-12 sm:h-auto bg-input border border-border rounded-lg text-foreground focus:outline-none focus:ring-2 focus:ring-ring transition-all text-base"
              />
            </div>
          </div>

          <div className="space-y-2">
            <label htmlFor="hours" className="text-sm font-medium text-foreground">
              Hours Worked
            </label>
            <div className="relative">
              <Clock className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <input
                id="hours"
                type="number"
                value={hours}
                onChange={(e) => setHours(e.target.value === "" ? "" : Number(e.target.value))}
                placeholder="8"
                className="w-full pl-10 pr-3 py-3 sm:py-3 h-12 sm:h-auto bg-input border border-border rounded-lg text-foreground focus:outline-none focus:ring-2 focus:ring-ring transition-all text-base"
              />
            </div>
          </div>

          <div className="space-y-2">
            <label htmlFor="grams" className="text-sm font-medium text-foreground">
              Grams
            </label>
            <div className="relative">
              <Weight className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <input
                id="grams"
                type="number"
                value={grams}
                onChange={(e) => setGrams(e.target.value === "" ? "" : Number(e.target.value))}
                placeholder="Enter grams"
                className="w-full pl-10 pr-3 py-3 sm:py-3 h-12 sm:h-auto bg-input border border-border rounded-lg text-foreground focus:outline-none focus:ring-2 focus:ring-ring transition-all text-base"
              />
            </div>
          </div>

          <div className="space-y-2">
            <label htmlFor="hourly" className="text-sm font-medium text-foreground">
              Hourly Rate
            </label>
            <div className="relative">
              <DollarSign className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <input
                id="hourly"
                type="number"
                value={hourlyRate}
                onChange={(e) => setHourlyRate(e.target.value === "" ? "" : Number(e.target.value))}
                placeholder="20"
                className="w-full pl-10 pr-3 py-3 sm:py-3 h-12 sm:h-auto bg-input border border-border rounded-lg text-foreground focus:outline-none focus:ring-2 focus:ring-ring transition-all text-base"
              />
            </div>
          </div>
        </div>

        <div className="flex items-center justify-center">
          <label htmlFor="commission" className="flex items-center space-x-3 cursor-pointer p-3 sm:p-3 rounded-lg hover:bg-accent transition-colors min-h-[48px]">
            <input
              id="commission"
              type="checkbox"
              checked={isCommissionOnly}
              onChange={(e) => setIsCommissionOnly(e.target.checked)}
              className="w-6 h-6 sm:w-5 sm:h-5 text-primary bg-input border-border rounded focus:ring-ring focus:ring-2"
            />
            <span className="text-base sm:text-sm font-medium text-foreground">Commission Only</span>
          </label>
        </div>

        {result && (
          <div className={`p-4 sm:p-6 rounded-lg border-2 transition-all ${
            result.type === 'good_pace' ? 'bg-primary/10 border-primary/20' :
            result.type === 'below_pace' ? 'bg-destructive/10 border-destructive/20' :
            result.type === 'commission' ? 'bg-secondary border-border' :
            'bg-muted border-border'
          }`}>
            <div className="flex items-center gap-2 sm:gap-3 mb-3 sm:mb-4">
              {result.type === 'good_pace' && <TrendingUp className="w-5 h-5 text-primary" />}
              {result.type === 'below_pace' && <AlertTriangle className="w-5 h-5 text-destructive" />}
              {result.type === 'commission' && <DollarSign className="w-5 h-5 text-foreground" />}
              {result.type === 'minimum'}
              
              <h3 className="text-base sm:text-lg font-semibold text-foreground">{result.title}</h3>
            </div>
            
            <div className="text-center mb-3 sm:mb-4">
              <div className="text-2xl sm:text-3xl font-bold text-foreground">{result.primaryMetric}</div>
            </div>
            
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 sm:gap-3">
              {result.secondaryMetrics.map((metric, index) => (
                <div key={index} className="text-center p-2 sm:p-0">
                  <div className="text-xs sm:text-sm text-muted-foreground">{metric.label}</div>
                  <div className="text-sm sm:text-base font-semibold text-foreground">{metric.value}</div>
                </div>
              ))}
            </div>
            
            {result.warning && (
              <div className="mt-3 sm:mt-4 p-3 bg-destructive/10 border border-destructive/20 rounded-lg">
                <div className="flex items-center gap-2 text-destructive text-xs sm:text-sm">
                  <AlertTriangle className="w-4 h-4" />
                  {result.warning}
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  )
}