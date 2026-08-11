// Estimated 2025 tax constants for a single filer, no dependents, standard deduction, W-2 wages.
// These are simplified approximations for a take-home estimate, not official payroll withholding
// (real IRS Pub 15-T / CA DE 44 tables differ slightly) or tax advice.

interface TaxBracket {
  upTo: number // exclusive upper bound of this bracket's taxable income; Infinity for the top bracket
  rate: number
}

const FEDERAL_STANDARD_DEDUCTION = 15000
const FEDERAL_BRACKETS: TaxBracket[] = [
  { upTo: 11925, rate: 0.10 },
  { upTo: 48475, rate: 0.12 },
  { upTo: 103350, rate: 0.22 },
  { upTo: 197300, rate: 0.24 },
  { upTo: 250525, rate: 0.32 },
  { upTo: 626350, rate: 0.35 },
  { upTo: Infinity, rate: 0.37 },
]

const CA_STANDARD_DEDUCTION = 5540
const CA_BRACKETS: TaxBracket[] = [
  { upTo: 10756, rate: 0.01 },
  { upTo: 25499, rate: 0.02 },
  { upTo: 40245, rate: 0.04 },
  { upTo: 55866, rate: 0.06 },
  { upTo: 70606, rate: 0.08 },
  { upTo: 360659, rate: 0.093 },
  { upTo: 432787, rate: 0.103 },
  { upTo: 721314, rate: 0.113 },
  { upTo: Infinity, rate: 0.123 },
]

const SOCIAL_SECURITY_RATE = 0.062
const MEDICARE_RATE = 0.0145
const CA_SDI_RATE = 0.011

function progressiveTax(taxableIncome: number, brackets: TaxBracket[]): number {
  let tax = 0
  let lowerBound = 0
  for (const { upTo, rate } of brackets) {
    if (taxableIncome <= lowerBound) break
    const taxableInBracket = Math.min(taxableIncome, upTo) - lowerBound
    tax += taxableInBracket * rate
    lowerBound = upTo
  }
  return tax
}

export interface TaxBreakdown {
  grossPay: number
  federalIncomeTax: number
  stateIncomeTax: number
  socialSecurity: number
  medicare: number
  caSDI: number
  totalTax: number
  netPay: number
}

export function estimateTakeHome(periodGrossPay: number, payPeriodsPerYear = 26): TaxBreakdown {
  const annualGross = periodGrossPay * payPeriodsPerYear

  const federalTaxableAnnual = Math.max(0, annualGross - FEDERAL_STANDARD_DEDUCTION)
  const stateTaxableAnnual = Math.max(0, annualGross - CA_STANDARD_DEDUCTION)

  const federalIncomeTax = progressiveTax(federalTaxableAnnual, FEDERAL_BRACKETS) / payPeriodsPerYear
  const stateIncomeTax = progressiveTax(stateTaxableAnnual, CA_BRACKETS) / payPeriodsPerYear

  const socialSecurity = periodGrossPay * SOCIAL_SECURITY_RATE
  const medicare = periodGrossPay * MEDICARE_RATE
  const caSDI = periodGrossPay * CA_SDI_RATE

  const totalTax = federalIncomeTax + stateIncomeTax + socialSecurity + medicare + caSDI

  return {
    grossPay: periodGrossPay,
    federalIncomeTax,
    stateIncomeTax,
    socialSecurity,
    medicare,
    caSDI,
    totalTax,
    netPay: periodGrossPay - totalTax,
  }
}
