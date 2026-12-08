export interface FormulaField {
  key: string;
  label: string;
  defaultValue: number;
  min?: number;
  max?: number;
  step?: number;
  suffix?: string;
}

export interface FormulaResultItem {
  label: string;
  value: string;
  detail?: string;
  highlight?: boolean;
}

export interface FormulaSpec {
  id: string;
  title: string;
  fields: FormulaField[];
  compute: (v: Record<string, number>) => FormulaResultItem[];
}

const fmtCurrency = (n: number) =>
  Number.isFinite(n) ? `$${n.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}` : "—";
const fmtNum = (n: number, dec = 2) =>
  Number.isFinite(n) ? Number(n.toFixed(dec)).toLocaleString("en-US") : "—";

function gcd(a: number, b: number): number {
  let x = Math.abs(Math.round(a));
  let y = Math.abs(Math.round(b));
  while (y !== 0) {
    const t = y;
    y = x % y;
    x = t;
  }
  return x || 1;
}

export const FORMULAS: Record<string, FormulaSpec> = {
  "simple-interest": {
    id: "simple-interest",
    title: "Simple Interest",
    fields: [
      { key: "p", label: "Principal", defaultValue: 10000, min: 0 },
      { key: "r", label: "Annual Rate (%)", defaultValue: 7.5, min: 0, step: 0.1 },
      { key: "t", label: "Years", defaultValue: 5, min: 0, step: 0.5 },
    ],
    compute: ({ p = 0, r = 0, t = 0 }) => {
      const interest = (p * r * t) / 100;
      return [
        { label: "Total Amount", value: fmtCurrency(p + interest), highlight: true },
        { label: "Total Interest", value: fmtCurrency(interest) },
      ];
    },
  },
  sip: {
    id: "sip",
    title: "SIP / Monthly Investment",
    fields: [
      { key: "m", label: "Monthly Investment", defaultValue: 500, min: 0 },
      { key: "r", label: "Expected Annual Return (%)", defaultValue: 10, min: 0, step: 0.1 },
      { key: "y", label: "Years", defaultValue: 10, min: 1 },
    ],
    compute: ({ m = 0, r = 0, y = 1 }) => {
      const n = y * 12;
      const i = r / 12 / 100;
      const fv = i === 0 ? m * n : m * (((1 + i) ** n - 1) / i) * (1 + i);
      const invested = m * n;
      return [
        { label: "Future Value", value: fmtCurrency(fv), highlight: true },
        { label: "Invested", value: fmtCurrency(invested) },
        { label: "Estimated Gain", value: fmtCurrency(fv - invested) },
      ];
    },
  },
  inflation: {
    id: "inflation",
    title: "Inflation Impact",
    fields: [
      { key: "a", label: "Current Amount", defaultValue: 1000, min: 0 },
      { key: "r", label: "Annual Inflation (%)", defaultValue: 3.2, step: 0.1 },
      { key: "y", label: "Years", defaultValue: 10, min: 0 },
    ],
    compute: ({ a = 0, r = 0, y = 0 }) => {
      const futureCost = a * (1 + r / 100) ** y;
      const purchasingPower = a / (1 + r / 100) ** y;
      return [
        { label: "Future Equivalent Cost", value: fmtCurrency(futureCost), highlight: true },
        { label: "Purchasing Power Today", value: fmtCurrency(purchasingPower) },
      ];
    },
  },
  "savings-goal": {
    id: "savings-goal",
    title: "Savings Goal",
    fields: [
      { key: "goal", label: "Target Goal", defaultValue: 25000, min: 0 },
      { key: "start", label: "Initial Deposit", defaultValue: 2000, min: 0 },
      { key: "monthly", label: "Monthly Deposit", defaultValue: 500, min: 1 },
      { key: "apy", label: "Annual APY (%)", defaultValue: 4.5, min: 0, step: 0.1 },
    ],
    compute: ({ goal = 0, start = 0, monthly = 1, apy = 0 }) => {
      const r = apy / 12 / 100;
      let bal = start;
      let months = 0;
      while (bal < goal && months < 1200) {
        bal = bal * (1 + r) + monthly;
        months += 1;
      }
      return [
        { label: "Time to Goal", value: `${months} months (${(months / 12).toFixed(1)} yrs)`, highlight: true },
        { label: "Projected Balance", value: fmtCurrency(bal) },
      ];
    },
  },
  "rule-of-72": {
    id: "rule-of-72",
    title: "Rule of 72",
    fields: [{ key: "r", label: "Annual Return (%)", defaultValue: 8, min: 0.1, step: 0.1 }],
    compute: ({ r = 8 }) => {
      const approx = 72 / Math.max(0.01, r);
      const exact = Math.log(2) / Math.log(1 + r / 100);
      return [
        { label: "Rule of 72 Estimate", value: `${approx.toFixed(2)} years`, highlight: true },
        { label: "Exact Compounding", value: `${exact.toFixed(2)} years` },
      ];
    },
  },
  "unit-price": {
    id: "unit-price",
    title: "Unit Price Comparator",
    fields: [
      { key: "p1", label: "Option A Price", defaultValue: 4.99, min: 0, step: 0.01 },
      { key: "q1", label: "Option A Qty", defaultValue: 16, min: 0.01 },
      { key: "p2", label: "Option B Price", defaultValue: 7.49, min: 0, step: 0.01 },
      { key: "q2", label: "Option B Qty", defaultValue: 28, min: 0.01 },
    ],
    compute: ({ p1 = 0, q1 = 1, p2 = 0, q2 = 1 }) => {
      const u1 = p1 / Math.max(0.0001, q1);
      const u2 = p2 / Math.max(0.0001, q2);
      const better = u1 < u2 ? "Option A is cheaper per unit" : u2 < u1 ? "Option B is cheaper per unit" : "Equal unit price";
      return [
        { label: "Best Value", value: better, highlight: true },
        { label: "Option A / unit", value: `$${u1.toFixed(4)}` },
        { label: "Option B / unit", value: `$${u2.toFixed(4)}` },
      ];
    },
  },
  vat: {
    id: "vat",
    title: "VAT / Sales Tax",
    fields: [
      { key: "amount", label: "Amount", defaultValue: 120, min: 0, step: 0.01 },
      { key: "rate", label: "Tax / VAT Rate (%)", defaultValue: 20, min: 0, step: 0.1 },
    ],
    compute: ({ amount = 0, rate = 0 }) => {
      const addTax = amount * (rate / 100);
      const netIfInclusive = amount / (1 + rate / 100);
      return [
        { label: "Gross (Adding Tax)", value: fmtCurrency(amount + addTax), highlight: true },
        { label: "Tax Added", value: fmtCurrency(addTax) },
        { label: "Net (If Tax-Inclusive)", value: fmtCurrency(netIfInclusive) },
        { label: "Included Tax", value: fmtCurrency(amount - netIfInclusive) },
      ];
    },
  },
  average: {
    id: "average",
    title: "Mean / Median / Range",
    fields: [
      { key: "a", label: "Value 1", defaultValue: 10 },
      { key: "b", label: "Value 2", defaultValue: 20 },
      { key: "c", label: "Value 3", defaultValue: 35 },
      { key: "d", label: "Value 4", defaultValue: 55 },
    ],
    compute: (v) => {
      const nums = [v.a ?? 0, v.b ?? 0, v.c ?? 0, v.d ?? 0].sort((x, y) => x - y);
      const sum = nums.reduce((s, x) => s + x, 0);
      const median = (nums[1]! + nums[2]!) / 2;
      return [
        { label: "Mean (Average)", value: fmtNum(sum / nums.length, 4), highlight: true },
        { label: "Median", value: fmtNum(median, 4) },
        { label: "Sum", value: fmtNum(sum, 4) },
        { label: "Range", value: fmtNum(nums[3]! - nums[0]!, 4) },
      ];
    },
  },
  "weighted-average": {
    id: "weighted-average",
    title: "Weighted Average",
    fields: [
      { key: "v1", label: "Score 1", defaultValue: 88 },
      { key: "w1", label: "Weight 1 (%)", defaultValue: 30 },
      { key: "v2", label: "Score 2", defaultValue: 94 },
      { key: "w2", label: "Weight 2 (%)", defaultValue: 70 },
    ],
    compute: ({ v1 = 0, w1 = 0, v2 = 0, w2 = 0 }) => {
      const totalW = w1 + w2;
      const avg = totalW === 0 ? 0 : (v1 * w1 + v2 * w2) / totalW;
      return [
        { label: "Weighted Average", value: fmtNum(avg, 3), highlight: true },
        { label: "Total Weight", value: fmtNum(totalW, 2) },
      ];
    },
  },
  prime: {
    id: "prime",
    title: "Prime Number & Factors",
    fields: [{ key: "n", label: "Integer N", defaultValue: 97, min: 0 }],
    compute: ({ n = 2 }) => {
      const num = Math.floor(n);
      if (num < 2) return [{ label: "Prime?", value: "No (must be >= 2)", highlight: true }];
      const factors: number[] = [];
      let rem = num;
      for (let d = 2; d * d <= rem && d <= 100000; d++) {
        while (rem % d === 0) {
          factors.push(d);
          rem /= d;
        }
      }
      if (rem > 1) factors.push(rem);
      const isPrime = factors.length === 1 && factors[0] === num;
      return [
        { label: "Is Prime?", value: isPrime ? "Yes — Prime" : "No — Composite", highlight: true },
        { label: "Prime Factorization", value: factors.join(" × ") },
      ];
    },
  },
  "gcd-lcm": {
    id: "gcd-lcm",
    title: "GCD & LCM",
    fields: [
      { key: "a", label: "Integer A", defaultValue: 48, min: 1 },
      { key: "b", label: "Integer B", defaultValue: 180, min: 1 },
    ],
    compute: ({ a = 1, b = 1 }) => {
      const g = gcd(a, b);
      const l = Math.abs(Math.round(a) * Math.round(b)) / g;
      return [
        { label: "GCD (Greatest Common Divisor)", value: String(g), highlight: true },
        { label: "LCM (Least Common Multiple)", value: String(l) },
      ];
    },
  },
  factorial: {
    id: "factorial",
    title: "Factorial (n!)",
    fields: [{ key: "n", label: "n (0–170)", defaultValue: 10, min: 0, max: 170 }],
    compute: ({ n = 0 }) => {
      const k = Math.max(0, Math.min(170, Math.floor(n)));
      let acc = 1n;
      for (let i = 2n; i <= BigInt(k); i++) acc *= i;
      const str = acc.toString();
      return [
        { label: `${k}!`, value: str.length > 32 ? `${str.slice(0, 28)}… (${str.length} digits)` : str, highlight: true },
        { label: "Digit Count", value: String(str.length) },
      ];
    },
  },
  exponent: {
    id: "exponent",
    title: "Power / Exponent",
    fields: [
      { key: "base", label: "Base (x)", defaultValue: 2, step: 0.1 },
      { key: "exp", label: "Exponent (y)", defaultValue: 16, step: 0.1 },
    ],
    compute: ({ base = 2, exp = 16 }) => {
      const res = base ** exp;
      return [
        { label: `${base} ^ ${exp}`, value: fmtNum(res, 6), highlight: true },
        { label: "Scientific", value: Number.isFinite(res) ? res.toExponential(6) : "Overflow" },
      ];
    },
  },
  logarithm: {
    id: "logarithm",
    title: "Logarithm Calculator",
    fields: [
      { key: "x", label: "Value (x > 0)", defaultValue: 1024, min: 0.0001 },
      { key: "b", label: "Base (b > 0, != 1)", defaultValue: 2, min: 0.0001 },
    ],
    compute: ({ x = 1024, b = 2 }) => {
      const logB = b === 1 || x <= 0 || b <= 0 ? NaN : Math.log(x) / Math.log(b);
      return [
        { label: `log_${b}(${x})`, value: fmtNum(logB, 6), highlight: true },
        { label: "ln(x)", value: fmtNum(Math.log(Math.max(1e-9, x)), 6) },
        { label: "log10(x)", value: fmtNum(Math.log10(Math.max(1e-9, x)), 6) },
      ];
    },
  },
  modulo: {
    id: "modulo",
    title: "Modulo & Remainder",
    fields: [
      { key: "a", label: "Dividend (a)", defaultValue: 100 },
      { key: "b", label: "Divisor (b)", defaultValue: 7 },
    ],
    compute: ({ a = 0, b = 1 }) => {
      if (b === 0) return [{ label: "Error", value: "Cannot divide by zero", highlight: true }];
      const rem = a % b;
      const euclid = ((a % b) + Math.abs(b)) % Math.abs(b);
      return [
        { label: "a mod b (Euclidean)", value: fmtNum(euclid, 6), highlight: true },
        { label: "JS Remainder (%)", value: fmtNum(rem, 6) },
        { label: "Integer Quotient", value: String(Math.trunc(a / b)) },
      ];
    },
  },
  quadratic: {
    id: "quadratic",
    title: "Quadratic Equation Solver (ax² + bx + c = 0)",
    fields: [
      { key: "a", label: "a", defaultValue: 1 },
      { key: "b", label: "b", defaultValue: -5 },
      { key: "c", label: "c", defaultValue: 6 },
    ],
    compute: ({ a = 1, b = 0, c = 0 }) => {
      if (a === 0) {
        return [{ label: "Linear Root (-c/b)", value: b === 0 ? "Undefined" : fmtNum(-c / b, 4), highlight: true }];
      }
      const disc = b * b - 4 * a * c;
      if (disc >= 0) {
        const x1 = (-b + Math.sqrt(disc)) / (2 * a);
        const x2 = (-b - Math.sqrt(disc)) / (2 * a);
        return [
          { label: "Real Roots", value: `x1 = ${fmtNum(x1, 4)}, x2 = ${fmtNum(x2, 4)}`, highlight: true },
          { label: "Discriminant (Δ)", value: fmtNum(disc, 4) },
        ];
      }
      const real = (-b / (2 * a)).toFixed(4);
      const imag = (Math.sqrt(-disc) / Math.abs(2 * a)).toFixed(4);
      return [
        { label: "Complex Roots", value: `${real} ± ${imag}i`, highlight: true },
        { label: "Discriminant (Δ)", value: fmtNum(disc, 4) },
      ];
    },
  },
  fraction: {
    id: "fraction",
    title: "Fraction Simplifier & Decimal",
    fields: [
      { key: "num", label: "Numerator", defaultValue: 48 },
      { key: "den", label: "Denominator", defaultValue: 64 },
    ],
    compute: ({ num = 1, den = 1 }) => {
      if (den === 0) return [{ label: "Error", value: "Denominator cannot be 0", highlight: true }];
      const g = gcd(num, den);
      const sNum = Math.round(num / g);
      const sDen = Math.round(den / g);
      return [
        { label: "Simplified Fraction", value: `${sNum} / ${sDen}`, highlight: true },
        { label: "Decimal", value: fmtNum(num / den, 6) },
        { label: "Percent", value: `${fmtNum((num / den) * 100, 3)}%` },
      ];
    },
  },
  "px-rem": {
    id: "px-rem",
    title: "PX <-> REM Converter",
    fields: [
      { key: "px", label: "Size (px)", defaultValue: 18, step: 0.5 },
      { key: "root", label: "Root Font (px)", defaultValue: 16, min: 1 },
    ],
    compute: ({ px = 16, root = 16 }) => {
      const rem = px / Math.max(1, root);
      return [
        { label: "REM Value", value: `${Number(rem.toFixed(4))}rem`, highlight: true },
        { label: "PT (Points)", value: `${Number((px * 0.75).toFixed(2))}pt` },
        { label: "PX from REM", value: `${px}px` },
      ];
    },
  },
  viewport: {
    id: "viewport",
    title: "Viewport VW / VH Unit Calculator",
    fields: [
      { key: "px", label: "Element Size (px)", defaultValue: 320 },
      { key: "vw", label: "Viewport Width (px)", defaultValue: 1440, min: 1 },
      { key: "vh", label: "Viewport Height (px)", defaultValue: 900, min: 1 },
    ],
    compute: ({ px = 0, vw = 1440, vh = 900 }) => [
      { label: "Width in vw", value: `${((px / Math.max(1, vw)) * 100).toFixed(4)}vw`, highlight: true },
      { label: "Height in vh", value: `${((px / Math.max(1, vh)) * 100).toFixed(4)}vh` },
    ],
  },
  "grid-8": {
    id: "grid-8",
    title: "8pt Grid & Column Layout",
    fields: [
      { key: "width", label: "Container Width (px)", defaultValue: 1200, min: 1 },
      { key: "cols", label: "Columns", defaultValue: 12, min: 1 },
      { key: "gutter", label: "Gutter (px, 8pt multiple)", defaultValue: 24, min: 0 },
    ],
    compute: ({ width = 1200, cols = 12, gutter = 24 }) => {
      const colW = (width - gutter * Math.max(0, cols - 1)) / Math.max(1, cols);
      return [
        { label: "Single Column Width", value: `${colW.toFixed(2)} px`, highlight: true },
        { label: "Total Gutter Space", value: `${gutter * Math.max(0, cols - 1)} px` },
        { label: "8px Grid Units", value: `${Math.round(width / 8)} steps` },
      ];
    },
  },
  "golden-ratio": {
    id: "golden-ratio",
    title: "Golden Ratio (φ ≈ 1.618)",
    fields: [{ key: "val", label: "Base Dimension", defaultValue: 1000 }],
    compute: ({ val = 1000 }) => {
      const phi = (1 + Math.sqrt(5)) / 2;
      return [
        { label: "Major Segment (val / φ)", value: fmtNum(val / phi, 2), highlight: true },
        { label: "Minor Segment", value: fmtNum(val - val / phi, 2) },
        { label: "Scaled Up (val × φ)", value: fmtNum(val * phi, 2) },
      ];
    },
  },
  bmi: {
    id: "bmi",
    title: "Body Mass Index (BMI)",
    fields: [
      { key: "kg", label: "Weight (kg)", defaultValue: 70, min: 1 },
      { key: "cm", label: "Height (cm)", defaultValue: 175, min: 30 },
    ],
    compute: ({ kg = 70, cm = 175 }) => {
      const m = cm / 100;
      const bmi = kg / (m * m);
      const cat = bmi < 18.5 ? "Underweight" : bmi < 25 ? "Normal weight" : bmi < 30 ? "Overweight" : "Obese";
      return [
        { label: "BMI", value: `${bmi.toFixed(1)} (${cat})`, highlight: true },
        { label: "Healthy Range", value: `${(18.5 * m * m).toFixed(1)} – ${(24.9 * m * m).toFixed(1)} kg` },
      ];
    },
  },
  calories: {
    id: "calories",
    title: "Daily Calorie / TDEE Estimate (Mifflin-St Jeor)",
    fields: [
      { key: "kg", label: "Weight (kg)", defaultValue: 70, min: 20 },
      { key: "cm", label: "Height (cm)", defaultValue: 175, min: 80 },
      { key: "age", label: "Age (years)", defaultValue: 28, min: 10 },
      { key: "act", label: "Activity (1.2–1.9)", defaultValue: 1.55, min: 1.2, max: 2, step: 0.05 },
    ],
    compute: ({ kg = 70, cm = 175, age = 28, act = 1.55 }) => {
      const bmr = 10 * kg + 6.25 * cm - 5 * age + 5;
      const tdee = bmr * act;
      return [
        { label: "Maintenance Calories (TDEE)", value: `${Math.round(tdee)} kcal/day`, highlight: true },
        { label: "Basal Metabolic Rate (BMR)", value: `${Math.round(bmr)} kcal/day` },
        { label: "Mild Deficit (-350 kcal)", value: `${Math.round(tdee - 350)} kcal/day` },
      ];
    },
  },
  age: {
    id: "age",
    title: "Age & Days Lived Calculator",
    fields: [
      { key: "year", label: "Birth Year", defaultValue: 1998, min: 1900, max: 2026 },
      { key: "month", label: "Birth Month (1–12)", defaultValue: 6, min: 1, max: 12 },
      { key: "day", label: "Birth Day (1–31)", defaultValue: 15, min: 1, max: 31 },
    ],
    compute: ({ year = 1998, month = 6, day = 15 }) => {
      const dob = new Date(year, month - 1, day);
      const now = new Date();
      let yrs = now.getFullYear() - dob.getFullYear();
      const mDiff = now.getMonth() - dob.getMonth();
      if (mDiff < 0 || (mDiff === 0 && now.getDate() < dob.getDate())) yrs -= 1;
      const days = Math.max(0, Math.floor((now.getTime() - dob.getTime()) / 86400000));
      return [
        { label: "Exact Age", value: `${yrs} years`, highlight: true },
        { label: "Total Days", value: `${days.toLocaleString()} days` },
        { label: "Total Weeks", value: `${Math.floor(days / 7).toLocaleString()} weeks` },
      ];
    },
  },
  "fuel-cost": {
    id: "fuel-cost",
    title: "Trip Fuel Cost Calculator",
    fields: [
      { key: "dist", label: "Distance (km / mi)", defaultValue: 350, min: 0 },
      { key: "eff", label: "Efficiency (km/L or mpg)", defaultValue: 15, min: 0.1, step: 0.5 },
      { key: "price", label: "Fuel Price per unit", defaultValue: 1.65, min: 0, step: 0.05 },
    ],
    compute: ({ dist = 0, eff = 1, price = 0 }) => {
      const used = dist / Math.max(0.01, eff);
      return [
        { label: "Total Fuel Cost", value: fmtCurrency(used * price), highlight: true },
        { label: "Fuel Required", value: `${used.toFixed(2)} L / gal` },
      ];
    },
  },
  "electricity-cost": {
    id: "electricity-cost",
    title: "Electricity Cost Estimator",
    fields: [
      { key: "watts", label: "Appliance Power (Watts)", defaultValue: 750, min: 0 },
      { key: "hours", label: "Hours / Day", defaultValue: 8, min: 0, max: 24, step: 0.5 },
      { key: "rate", label: "Rate ($ / kWh)", defaultValue: 0.16, min: 0, step: 0.01 },
    ],
    compute: ({ watts = 0, hours = 0, rate = 0 }) => {
      const dailyKwh = (watts * hours) / 1000;
      const dailyCost = dailyKwh * rate;
      return [
        { label: "Monthly Cost (30d)", value: fmtCurrency(dailyCost * 30), highlight: true },
        { label: "Yearly Cost (365d)", value: fmtCurrency(dailyCost * 365) },
        { label: "Daily Energy", value: `${dailyKwh.toFixed(2)} kWh` },
      ];
    },
  },
  "running-pace": {
    id: "running-pace",
    title: "Running Pace & Speed",
    fields: [
      { key: "km", label: "Distance (km)", defaultValue: 10, min: 0.1, step: 0.1 },
      { key: "mins", label: "Duration (minutes)", defaultValue: 50, min: 1 },
    ],
    compute: ({ km = 10, mins = 50 }) => {
      const pace = mins / Math.max(0.01, km);
      const pMin = Math.floor(pace);
      const pSec = Math.round((pace - pMin) * 60);
      const kph = km / (mins / 60);
      return [
        { label: "Pace per km", value: `${pMin}:${String(pSec).padStart(2, "0")} /km`, highlight: true },
        { label: "Speed", value: `${kph.toFixed(2)} km/h` },
      ];
    },
  },
  "profit-margin": {
    id: "profit-margin",
    title: "Gross Profit Margin",
    fields: [
      { key: "cost", label: "Cost ($)", defaultValue: 60, min: 0, step: 0.5 },
      { key: "rev", label: "Selling Price ($)", defaultValue: 100, min: 0.01, step: 0.5 },
    ],
    compute: ({ cost = 0, rev = 1 }) => {
      const profit = rev - cost;
      const margin = (profit / Math.max(0.0001, rev)) * 100;
      const markup = cost === 0 ? 0 : (profit / cost) * 100;
      return [
        { label: "Gross Profit Margin", value: `${margin.toFixed(2)}%`, highlight: true },
        { label: "Net Profit", value: fmtCurrency(profit) },
        { label: "Markup %", value: `${markup.toFixed(2)}%` },
      ];
    },
  },
  markup: {
    id: "markup",
    title: "Markup to Selling Price",
    fields: [
      { key: "cost", label: "Cost ($)", defaultValue: 40, min: 0 },
      { key: "pct", label: "Markup (%)", defaultValue: 50 },
    ],
    compute: ({ cost = 0, pct = 0 }) => {
      const price = cost * (1 + pct / 100);
      const profit = price - cost;
      return [
        { label: "Selling Price", value: fmtCurrency(price), highlight: true },
        { label: "Profit Margin", value: `${price ? ((profit / price) * 100).toFixed(2) : "0"}%` },
      ];
    },
  },
  "break-even": {
    id: "break-even",
    title: "Break-Even Analysis",
    fields: [
      { key: "fixed", label: "Fixed Costs ($)", defaultValue: 5000, min: 0 },
      { key: "price", label: "Price / Unit ($)", defaultValue: 50, min: 0.01 },
      { key: "varCost", label: "Variable Cost / Unit ($)", defaultValue: 20, min: 0 },
    ],
    compute: ({ fixed = 0, price = 0, varCost = 0 }) => {
      const cm = price - varCost;
      if (cm <= 0) return [{ label: "Break-Even", value: "Never (Variable cost >= Price)", highlight: true }];
      const units = Math.ceil(fixed / cm);
      return [
        { label: "Break-Even Units", value: `${units.toLocaleString()} units`, highlight: true },
        { label: "Break-Even Revenue", value: fmtCurrency(units * price) },
        { label: "Contribution Margin / Unit", value: fmtCurrency(cm) },
      ];
    },
  },
  revenue: {
    id: "revenue",
    title: "Unit Revenue Projector",
    fields: [
      { key: "price", label: "Avg Price ($)", defaultValue: 29, min: 0 },
      { key: "units", label: "Units / Month", defaultValue: 250, min: 0 },
    ],
    compute: ({ price = 0, units = 0 }) => {
      const mrr = price * units;
      return [
        { label: "Monthly Revenue (MRR)", value: fmtCurrency(mrr), highlight: true },
        { label: "Annual Run Rate (ARR)", value: fmtCurrency(mrr * 12) },
      ];
    },
  },
  commission: {
    id: "commission",
    title: "Sales Commission Calculator",
    fields: [
      { key: "sales", label: "Total Sales ($)", defaultValue: 45000, min: 0 },
      { key: "rate", label: "Commission Rate (%)", defaultValue: 8, step: 0.25 },
      { key: "base", label: "Base Pay ($)", defaultValue: 3000, min: 0 },
    ],
    compute: ({ sales = 0, rate = 0, base = 0 }) => {
      const comm = sales * (rate / 100);
      return [
        { label: "Total Payout", value: fmtCurrency(base + comm), highlight: true },
        { label: "Commission Earned", value: fmtCurrency(comm) },
      ];
    },
  },
  salary: {
    id: "salary",
    title: "Hourly <-> Annual Salary",
    fields: [
      { key: "annual", label: "Annual Salary ($)", defaultValue: 120000, min: 0 },
      { key: "hours", label: "Hours / Week", defaultValue: 40, min: 1 },
    ],
    compute: ({ annual = 0, hours = 40 }) => {
      const hourly = annual / (52 * Math.max(1, hours));
      return [
        { label: "Hourly Rate", value: fmtCurrency(hourly), highlight: true },
        { label: "Monthly (Gross)", value: fmtCurrency(annual / 12) },
        { label: "Bi-weekly", value: fmtCurrency(annual / 26) },
      ];
    },
  },
  roi: {
    id: "roi",
    title: "Return on Investment (ROI)",
    fields: [
      { key: "inv", label: "Invested Amount ($)", defaultValue: 5000, min: 0.01 },
      { key: "ret", label: "Returned Value ($)", defaultValue: 7250 },
    ],
    compute: ({ inv = 1, ret = 0 }) => {
      const net = ret - inv;
      const pct = (net / Math.max(0.01, inv)) * 100;
      return [
        { label: "ROI", value: `${pct.toFixed(2)}%`, highlight: true },
        { label: "Net Gain", value: fmtCurrency(net) },
      ];
    },
  },
  roas: {
    id: "roas",
    title: "Return on Ad Spend (ROAS)",
    fields: [
      { key: "rev", label: "Ad Attributed Revenue ($)", defaultValue: 18000, min: 0 },
      { key: "spend", label: "Ad Spend ($)", defaultValue: 4500, min: 0.01 },
    ],
    compute: ({ rev = 0, spend = 1 }) => {
      const ratio = rev / Math.max(0.01, spend);
      return [
        { label: "ROAS Multiple", value: `${ratio.toFixed(2)}x (${Math.round(ratio * 100)}%)`, highlight: true },
        { label: "Net Contribution Before COGS", value: fmtCurrency(rev - spend) },
      ];
    },
  },
  "conversion-rate": {
    id: "conversion-rate",
    title: "Conversion Rate Calculator",
    fields: [
      { key: "conv", label: "Conversions", defaultValue: 340, min: 0 },
      { key: "vis", label: "Total Visitors", defaultValue: 12000, min: 1 },
    ],
    compute: ({ conv = 0, vis = 1 }) => [
      { label: "Conversion Rate", value: `${((conv / Math.max(1, vis)) * 100).toFixed(2)}%`, highlight: true },
    ],
  },
  ctr: {
    id: "ctr",
    title: "Click-Through Rate (CTR)",
    fields: [
      { key: "clicks", label: "Clicks", defaultValue: 820, min: 0 },
      { key: "imp", label: "Impressions", defaultValue: 40000, min: 1 },
    ],
    compute: ({ clicks = 0, imp = 1 }) => [
      { label: "CTR", value: `${((clicks / Math.max(1, imp)) * 100).toFixed(2)}%`, highlight: true },
    ],
  },
  cpm: {
    id: "cpm",
    title: "CPM Calculator (Cost per 1,000 Impressions)",
    fields: [
      { key: "cost", label: "Total Ad Spend ($)", defaultValue: 1250, min: 0 },
      { key: "imp", label: "Impressions", defaultValue: 250000, min: 1 },
    ],
    compute: ({ cost = 0, imp = 1 }) => [
      { label: "CPM", value: fmtCurrency((cost / Math.max(1, imp)) * 1000), highlight: true },
    ],
  },
  cpc: {
    id: "cpc",
    title: "Cost Per Click (CPC)",
    fields: [
      { key: "cost", label: "Total Spend ($)", defaultValue: 640, min: 0 },
      { key: "clicks", label: "Total Clicks", defaultValue: 512, min: 1 },
    ],
    compute: ({ cost = 0, clicks = 1 }) => [
      { label: "CPC", value: fmtCurrency(cost / Math.max(1, clicks)), highlight: true },
    ],
  },
  "freelance-rate": {
    id: "freelance-rate",
    title: "Freelance Hourly Rate Calculator",
    fields: [
      { key: "targetNet", label: "Target Annual Income ($)", defaultValue: 110000, min: 0 },
      { key: "expenses", label: "Annual Expenses + Tax Reserve ($)", defaultValue: 32000, min: 0 },
      { key: "billableHrsWk", label: "Billable Hours / Week", defaultValue: 28, min: 1 },
      { key: "weeksOff", label: "Vacation / Weeks Off", defaultValue: 4, min: 0, max: 50 },
    ],
    compute: ({ targetNet = 0, expenses = 0, billableHrsWk = 28, weeksOff = 4 }) => {
      const workWeeks = Math.max(1, 52 - weeksOff);
      const totalHours = workWeeks * Math.max(1, billableHrsWk);
      const neededGross = targetNet + expenses;
      const hourly = neededGross / totalHours;
      return [
        { label: "Recommended Hourly Rate", value: `${fmtCurrency(hourly)} / hr`, highlight: true },
        { label: "Day Rate (8h)", value: fmtCurrency(hourly * 8) },
        { label: "Gross Annual Revenue Needed", value: fmtCurrency(neededGross) },
      ];
    },
  },
};
