export interface TrimPayInputs {
  priceLB: number | ""
  hours: number | ""
  grams: number | ""
  hourlyRate: number | ""
  isCommissionOnly: boolean
}

export interface CalculationResult {
  type: 'minimum' | 'below_pace' | 'commission' | 'good_pace'
  title: string
  primaryMetric: string
  secondaryMetrics: Array<{ label: string; value: string }>
  warning?: string
}

export function calculateTrimPay({
  priceLB,
  hours,
  grams,
  hourlyRate,
  isCommissionOnly,
}: TrimPayInputs): CalculationResult {
  const goldenRatio = 2.59
  const lb = 454

  const gramsNum = grams === "" ? 0 : Number(grams)
  const hoursNum = hours === "" ? 0 : Number(hours)
  const hourlyRateNum = hourlyRate === "" ? 0 : Number(hourlyRate)
  const priceLBNum = priceLB === "" ? 0 : Number(priceLB)

  const ghr = gramsNum && hoursNum ? gramsNum / hoursNum : 0
  const dailyPay = hourlyRateNum * hoursNum
  const totalPay = gramsNum ? (gramsNum / lb * priceLBNum) : 0
  const personalMAP = hourlyRateNum <= 20 ? 52 : hourlyRateNum * goldenRatio
  const approximatedHourlyPay = gramsNum && hoursNum ? totalPay / hoursNum : 0

  if (grams === "" || grams === 0 || hours === "" || hours === 0) {
    return {
      type: 'minimum',
      title: 'Daily Target',
      primaryMetric: hoursNum > 0 ? `${(personalMAP * hoursNum).toFixed(0)} g` : '-- g',
      secondaryMetrics: [
        { label: 'Minimum Pace', value: `${personalMAP.toFixed(1)} g/hr` },
        { label: 'Shift Duration', value: hoursNum > 0 ? `${hoursNum} hours` : '-- hours' }
      ]
    }
  }

  if (isCommissionOnly) {
    return {
      type: 'commission',
      title: "Commission Work",
      primaryMetric: `$${totalPay.toFixed(2)}`,
      secondaryMetrics: [
        { label: 'Hourly Equivalent', value: `$${approximatedHourlyPay.toFixed(2)}/hr` },
        { label: 'Your Pace', value: `${ghr.toFixed(1)} g/hr` },
        { label: 'Target Pace', value: `${personalMAP.toFixed(1)} g/hr` }
      ]
    }
  }

  if (ghr < personalMAP) {
    const multiplier = personalMAP / ghr
    const shortage = personalMAP * hoursNum - gramsNum

    return {
      type: 'below_pace',
      title: 'Grams Short',
      primaryMetric: `${shortage.toFixed(0)} g`,
      secondaryMetrics: [
        { label: 'Target Pace', value: `${personalMAP.toFixed(1)} g/hr` },
        { label: 'Need to Improve', value: `${multiplier.toFixed(1)}x` },
        { label: 'Below Minimum Pace', value: `${ghr.toFixed(1)} g/hr` }
      ],
      warning: hourlyRateNum >= 20 ? `Pay deficit: $${(dailyPay - approximatedHourlyPay * hoursNum).toFixed(2)}` : undefined
    }
  }

  const excess = gramsNum - personalMAP * hoursNum
  const commission = totalPay - dailyPay
  const effectiveHourlyRate = totalPay / hoursNum

  return {
    type: 'good_pace',
    title: 'Excellent Work!',
    primaryMetric: `$${totalPay.toFixed(2)}`,
    secondaryMetrics: [
      { label: 'Base Pay', value: `$${dailyPay.toFixed(2)}` },
      { label: 'Commission', value: `$${commission.toFixed(2)}` },
      { label: 'Your Pace', value: `${ghr.toFixed(1)} g/hr` },
      { label: 'Above Minimum', value: `${excess.toFixed(0)} g` },
      { label: 'Hourly Equivalent', value: `$${effectiveHourlyRate.toFixed(2)}/hr` },
    ]
  }
}

export function getTrimPayTotal({
  priceLB,
  grams,
}: Pick<TrimPayInputs, 'priceLB' | 'grams'>): number {
  const lb = 454
  const gramsNum = grams === "" ? 0 : Number(grams)
  const priceLBNum = priceLB === "" ? 0 : Number(priceLB)
  return gramsNum ? (gramsNum / lb * priceLBNum) : 0
}
