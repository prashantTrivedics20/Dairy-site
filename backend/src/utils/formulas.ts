/**
 * Business Logic Formulas
 * Per spec section 6, all these are pure functions.
 * Store money as INTEGER PAISE (multiply by 100 before saving).
 * UI displays as rupees with 2 decimal places.
 *
 * Example: ₹9,100.00 is stored as 910000 (paise)
 */

// ─────────────────────────────────────────────
// MONEY HELPERS
// ─────────────────────────────────────────────

/** Convert rupees to paise (integer). Round to avoid float issues. */
export function rupeesToPaise(rupees: number): number {
  return Math.round(rupees * 100)
}

/** Convert paise to rupees (2 decimal places display). */
export function paiseToRupees(paise: number): number {
  return paise / 100
}

/** Format paise as Indian rupee string: ₹1,23,456.00 */
export function formatRupees(paise: number): string {
  const rupees = paiseToRupees(paise)
  return rupees.toLocaleString('en-IN', {
    style: 'currency',
    currency: 'INR',
    minimumFractionDigits: 2,
  })
}

// ─────────────────────────────────────────────
// METHOD 1: FORMULA
// Rate/L = FAT × rate_per_fat_point
// Amount = Liter × Rate/L
// ─────────────────────────────────────────────

/**
 * Calculate rate per liter using Formula method.
 * @param fat - FAT value (e.g. 6.0)
 * @param ratePerFatPoint - Rate per 1 FAT point (e.g. 8.50)
 * @returns Rate per liter in rupees (2 decimal)
 *
 * Example: FAT 6.0, rate ₹8.50 → Rate/L = ₹51.00
 */
export function calcRateFormula(fat: number, ratePerFatPoint: number): number {
  return Math.round(fat * ratePerFatPoint * 100) / 100
}

/**
 * Calculate milk entry amount using Formula method.
 * @param liters - Volume in liters (e.g. 10.0)
 * @param fat - FAT value (e.g. 6.0)
 * @param ratePerFatPoint - Rate per 1 FAT point (e.g. 8.50)
 * @returns Amount in PAISE (integer)
 *
 * Example: 10 L, FAT 6.0, rate ₹8.50 → ₹510.00 → 51000 paise
 */
export function calcAmountFormula(liters: number, fat: number, ratePerFatPoint: number): number {
  const ratePerLiter = calcRateFormula(fat, ratePerFatPoint)
  return rupeesToPaise(liters * ratePerLiter)
}

// ─────────────────────────────────────────────
// METHOD 2: RATE CHART
// Look up FAT in chart table → Rate/L
// Amount = Liter × Rate/L
// ─────────────────────────────────────────────

export interface RateChartRow {
  fat:   number
  rate:  number  // Rate per liter in rupees
  snf?:  number  // Optional SNF
}

/**
 * Find the rate for a given FAT value from a rate chart.
 * Uses "nearest lower row" (floor match) by default.
 * @param fat - FAT value
 * @param chart - Sorted array of { fat, rate } rows (ascending FAT)
 * @param interpolate - If true, interpolate between rows; else use floor
 * @returns Rate per liter in rupees
 *
 * Example: FAT 4.5 chart row → ₹36/L, 12 L → ₹432.00
 */
export function findRateFromChart(fat: number, chart: RateChartRow[], interpolate = false): number {
  if (!chart.length) return 0
  
  // Sort by FAT ascending
  const sorted = [...chart].sort((a, b) => a.fat - b.fat)
  
  // Exact match
  const exact = sorted.find(row => row.fat === fat)
  if (exact) return exact.rate
  
  // Find floor (nearest lower)
  const floor = sorted.filter(row => row.fat <= fat).pop()
  if (!floor) return sorted[0].rate // Below all rows, use lowest
  
  // Find ceiling (nearest higher)
  const ceiling = sorted.find(row => row.fat > fat)
  if (!ceiling) return floor.rate // Above all rows, use highest
  
  if (!interpolate) return floor.rate
  
  // Linear interpolation
  const ratio = (fat - floor.fat) / (ceiling.fat - floor.fat)
  const interpolated = floor.rate + ratio * (ceiling.rate - floor.rate)
  return Math.round(interpolated * 100) / 100
}

/**
 * Calculate milk entry amount using Rate Chart method.
 * @param liters - Volume in liters
 * @param fat - FAT value
 * @param chart - Rate chart rows
 * @param interpolate - Use interpolation between rows?
 * @returns Amount in PAISE (integer)
 */
export function calcAmountChart(liters: number, fat: number, chart: RateChartRow[], interpolate = false): number {
  const ratePerLiter = findRateFromChart(fat, chart, interpolate)
  return rupeesToPaise(liters * ratePerLiter)
}

// ─────────────────────────────────────────────
// WEIGHTED AVERAGE FAT
// Σ(Liter × FAT) ÷ Σ Liter
// ─────────────────────────────────────────────

export interface EntryForAvg {
  liters: number
  fat:    number
}

/**
 * Calculate liter-weighted average FAT.
 * @param entries - Array of { liters, fat }
 * @returns Weighted average FAT (2 decimal places), or 0 if no entries
 *
 * Example: 10 L @ 6.0 and 20 L @ 4.5 → (60+90)÷30 = 5.0
 */
export function calcWeightedAvgFat(entries: EntryForAvg[]): number {
  if (!entries.length) return 0
  
  const totalLiters = entries.reduce((sum, e) => sum + e.liters, 0)
  if (totalLiters === 0) return 0
  
  const weightedSum = entries.reduce((sum, e) => sum + e.liters * e.fat, 0)
  return Math.round((weightedSum / totalLiters) * 100) / 100
}

// ─────────────────────────────────────────────
// NET PAYABLE (BILL)
// दूध रकम − एडवांस − items उधार ± पिछला बकाया
// ─────────────────────────────────────────────

/**
 * Calculate net payable for a bill.
 * All values in PAISE (integers).
 * @param milkAmount - Total milk earnings (what dairy owes customer) [paise]
 * @param advance - Advance previously given to customer [paise]
 * @param itemsCredit - Items purchased on credit [paise]
 * @param previousDue - Previous unpaid balance (+ = customer owes dairy, - = dairy owes customer) [paise]
 * @returns Net payable in paise (positive = dairy pays customer, negative = customer owes dairy)
 *
 * Example: ₹12,450 − ₹2,000 − ₹1,350 + ₹0 = ₹9,100
 * → 1245000 − 200000 − 135000 + 0 = 910000 paise
 */
export function calcNetPayable(
  milkAmount:    number,
  advance:       number,
  itemsCredit:   number,
  previousDue:   number
): number {
  return milkAmount - advance - itemsCredit + previousDue
}

// ─────────────────────────────────────────────
// CUSTOMER BALANCE
// Balance = previous + Σ milk − Σ items credit − Σ advances given − Σ payments made
// ─────────────────────────────────────────────

/**
 * Calculate customer running balance.
 * All values in PAISE (integers).
 * Positive balance = dairy owes customer (we need to pay them → "देय")
 * Negative balance = customer owes dairy (they need to pay us → "बकाया")
 *
 * @param prevBalance - Previous balance [paise]
 * @param milkAmount - Milk earnings added [paise]
 * @param itemsCredit - Items given on credit (reduces what we owe) [paise]
 * @param advanceGiven - Cash advance given to customer (reduces what we owe) [paise]
 * @param paymentMade - Payment received from customer (reduces what they owe) [paise]
 * @returns New balance [paise]
 */
export function calcCustomerBalance(
  prevBalance:  number,
  milkAmount:   number,
  itemsCredit:  number,
  advanceGiven: number,
  paymentMade:  number
): number {
  return prevBalance + milkAmount - itemsCredit - advanceGiven - paymentMade
}

// ─────────────────────────────────────────────
// VALIDATION HELPERS
// ─────────────────────────────────────────────

/** Check if FAT value is valid */
export function isValidFat(fat: number): boolean {
  return fat >= 0.5 && fat <= 15.0
}

/** Check if FAT value is in warning range (outside 2.0–9.0) */
export function isFatWarning(fat: number): boolean {
  return fat < 2.0 || fat > 9.0
}

/** Check if liter value is valid */
export function isValidLiters(liters: number): boolean {
  return liters >= 0.1 && liters <= 500
}

/** Check if SNF is valid */
export function isValidSnf(snf: number): boolean {
  return snf >= 5.0 && snf <= 12.0
}

/** Round liters to 2 decimal places */
export function roundLiters(liters: number): number {
  return Math.round(liters * 100) / 100
}

/** Round FAT to 1 decimal place */
export function roundFat(fat: number): number {
  return Math.round(fat * 10) / 10
}
