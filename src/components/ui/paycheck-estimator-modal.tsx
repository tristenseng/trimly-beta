"use client"

import { useMemo, useState } from "react"
import { DollarSign, Clock, Weight } from "lucide-react"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog"
import { getTrimPayTotal } from "@/lib/trim-pay"
import { getPayPeriod, getPayPeriodDates, getWorkType, type CycleId } from "@/lib/work-cycle"
import { estimateTakeHome } from "@/lib/tax"

interface PaycheckEstimatorModalProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  payday: Date
  activeCycle: CycleId
}

interface TrimDayInputs {
  grams: number | ""
  hours: number | ""
}

const dateKey = (date: Date) => date.toDateString()

const formatDay = (date: Date) =>
  date.toLocaleDateString(undefined, { weekday: "short", month: "short", day: "numeric" })

export function PaycheckEstimatorModal({ open, onOpenChange, payday, activeCycle }: PaycheckEstimatorModalProps) {
  const [priceLB, setPriceLB] = useState<number | "">(175)
  const [takedownRate, setTakedownRate] = useState<number | "">(20)
  const [trimDayInputs, setTrimDayInputs] = useState<Record<string, TrimDayInputs>>({})
  const [takedownDayInputs, setTakedownDayInputs] = useState<Record<string, number | "">>({})

  const { periodStart, periodEnd } = useMemo(() => getPayPeriod(payday), [payday])

  const days = useMemo(() => {
    return getPayPeriodDates(payday).map((date) => ({
      date,
      workType: getWorkType(date, activeCycle),
    }))
  }, [payday, activeCycle])

  const trimDays = days.filter((d) => d.workType === "trim")
  const takedownDays = days.filter((d) => d.workType === "takedown")

  const setTrimDay = (key: string, field: keyof TrimDayInputs, value: number | "") => {
    setTrimDayInputs((prev) => {
      const existing: TrimDayInputs = prev[key] ?? { grams: "", hours: "" }
      return { ...prev, [key]: { ...existing, [field]: value } }
    })
  }

  const setTakedownDay = (key: string, value: number | "") => {
    setTakedownDayInputs((prev) => ({ ...prev, [key]: value }))
  }

  const trimTotal = trimDays.reduce((sum, { date }) => {
    const inputs = trimDayInputs[dateKey(date)]
    if (!inputs) return sum
    return sum + getTrimPayTotal({ priceLB, grams: inputs.grams })
  }, 0)

  const takedownTotal = takedownDays.reduce((sum, { date }) => {
    const hours = takedownDayInputs[dateKey(date)]
    const rateNum = takedownRate === "" ? 0 : Number(takedownRate)
    const hoursNum = hours === "" || hours === undefined ? 0 : Number(hours)
    return sum + hoursNum * rateNum
  }, 0)

  const grossTotal = trimTotal + takedownTotal
  const taxBreakdown = estimateTakeHome(grossTotal)

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[85vh] overflow-y-auto sm:max-w-xl">
        <DialogHeader>
          <DialogTitle>Paycheck Estimator</DialogTitle>
          <DialogDescription>
            Pay period {formatDay(periodStart)} – {formatDay(periodEnd)} · Payday {formatDay(payday)}
          </DialogDescription>
        </DialogHeader>

        <div className="grid grid-cols-2 gap-3">
          <div className="space-y-1">
            <label className="text-sm font-medium text-foreground">Price Per Pound</label>
            <div className="relative">
              <DollarSign className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <input
                type="number"
                value={priceLB}
                onChange={(e) => setPriceLB(e.target.value === "" ? "" : Number(e.target.value))}
                className="w-full pl-9 pr-3 py-2 bg-input border border-border rounded-lg text-foreground focus:outline-none focus:ring-2 focus:ring-ring text-sm"
              />
            </div>
          </div>
          <div className="space-y-1">
            <label className="text-sm font-medium text-foreground">Takedown Hourly Rate</label>
            <div className="relative">
              <DollarSign className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <input
                type="number"
                value={takedownRate}
                onChange={(e) => setTakedownRate(e.target.value === "" ? "" : Number(e.target.value))}
                className="w-full pl-9 pr-3 py-2 bg-input border border-border rounded-lg text-foreground focus:outline-none focus:ring-2 focus:ring-ring text-sm"
              />
            </div>
          </div>
        </div>

        {trimDays.length > 0 && (
          <div className="space-y-2">
            <h3 className="text-sm font-semibold text-foreground">Trim Days</h3>
            <div className="space-y-2">
              {trimDays.map(({ date }) => {
                const key = dateKey(date)
                const inputs = trimDayInputs[key] ?? { grams: "", hours: "" }
                const dayPay = getTrimPayTotal({ priceLB, grams: inputs.grams })
                return (
                  <div key={key} className="grid grid-cols-[auto_1fr_1fr_auto] items-center gap-2 p-2 rounded-lg border border-border">
                    <span className="text-xs font-medium text-foreground w-20">{formatDay(date)}</span>
                    <div className="relative">
                      <Weight className="absolute left-2 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-muted-foreground" />
                      <input
                        type="number"
                        placeholder="Grams"
                        value={inputs.grams}
                        onChange={(e) => setTrimDay(key, "grams", e.target.value === "" ? "" : Number(e.target.value))}
                        className="w-full pl-7 pr-2 py-1.5 bg-input border border-border rounded-md text-foreground focus:outline-none focus:ring-2 focus:ring-ring text-sm"
                      />
                    </div>
                    <div className="relative">
                      <Clock className="absolute left-2 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-muted-foreground" />
                      <input
                        type="number"
                        placeholder="Hours"
                        value={inputs.hours}
                        onChange={(e) => setTrimDay(key, "hours", e.target.value === "" ? "" : Number(e.target.value))}
                        className="w-full pl-7 pr-2 py-1.5 bg-input border border-border rounded-md text-foreground focus:outline-none focus:ring-2 focus:ring-ring text-sm"
                      />
                    </div>
                    <span className="text-sm font-semibold text-foreground w-16 text-right">${dayPay.toFixed(2)}</span>
                  </div>
                )
              })}
            </div>
          </div>
        )}

        {takedownDays.length > 0 && (
          <div className="space-y-2">
            <h3 className="text-sm font-semibold text-foreground">Takedown Days</h3>
            <div className="space-y-2">
              {takedownDays.map(({ date }) => {
                const key = dateKey(date)
                const hours = takedownDayInputs[key] ?? ""
                const hoursNum = hours === "" ? 0 : Number(hours)
                const rateNum = takedownRate === "" ? 0 : Number(takedownRate)
                const dayPay = hoursNum * rateNum
                return (
                  <div key={key} className="grid grid-cols-[auto_1fr_auto] items-center gap-2 p-2 rounded-lg border border-border">
                    <span className="text-xs font-medium text-foreground w-20">{formatDay(date)}</span>
                    <div className="relative">
                      <Clock className="absolute left-2 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-muted-foreground" />
                      <input
                        type="number"
                        placeholder="Hours"
                        value={hours}
                        onChange={(e) => setTakedownDay(key, e.target.value === "" ? "" : Number(e.target.value))}
                        className="w-full pl-7 pr-2 py-1.5 bg-input border border-border rounded-md text-foreground focus:outline-none focus:ring-2 focus:ring-ring text-sm"
                      />
                    </div>
                    <span className="text-sm font-semibold text-foreground w-16 text-right">${dayPay.toFixed(2)}</span>
                  </div>
                )
              })}
            </div>
          </div>
        )}

        <div className="space-y-2 p-4 rounded-lg border border-border bg-muted/40">
          <div className="flex items-center justify-between text-sm">
            <span className="text-muted-foreground">Gross Pay</span>
            <span className="font-medium text-foreground">${grossTotal.toFixed(2)}</span>
          </div>
          <div className="flex items-center justify-between text-sm">
            <span className="text-muted-foreground">Federal Income Tax</span>
            <span className="text-foreground">-${taxBreakdown.federalIncomeTax.toFixed(2)}</span>
          </div>
          <div className="flex items-center justify-between text-sm">
            <span className="text-muted-foreground">CA State Income Tax</span>
            <span className="text-foreground">-${taxBreakdown.stateIncomeTax.toFixed(2)}</span>
          </div>
          <div className="flex items-center justify-between text-sm">
            <span className="text-muted-foreground">Social Security</span>
            <span className="text-foreground">-${taxBreakdown.socialSecurity.toFixed(2)}</span>
          </div>
          <div className="flex items-center justify-between text-sm">
            <span className="text-muted-foreground">Medicare</span>
            <span className="text-foreground">-${taxBreakdown.medicare.toFixed(2)}</span>
          </div>
          <div className="flex items-center justify-between text-sm">
            <span className="text-muted-foreground">CA SDI</span>
            <span className="text-foreground">-${taxBreakdown.caSDI.toFixed(2)}</span>
          </div>
          <div className="flex items-center justify-between text-sm pt-2 border-t border-border">
            <span className="text-muted-foreground">Total Taxes</span>
            <span className="font-medium text-foreground">-${taxBreakdown.totalTax.toFixed(2)}</span>
          </div>
        </div>

        <div className="flex items-center justify-between p-4 rounded-lg bg-primary/10 border-2 border-primary/20">
          <span className="text-base font-semibold text-foreground">Estimated Take-Home Pay</span>
          <span className="text-2xl font-bold text-foreground">${taxBreakdown.netPay.toFixed(2)}</span>
        </div>

        <p className="text-xs text-muted-foreground text-center">
          Estimate only — assumes single filer, standard deduction, W-2 wages, no other withholdings. Actual pay may vary.
        </p>
      </DialogContent>
    </Dialog>
  )
}
