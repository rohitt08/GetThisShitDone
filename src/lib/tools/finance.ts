export function calculateCompoundInterest(
  principal: number,
  monthlyContribution: number,
  annualRatePct: number,
  years: number,
  compoundsPerYear = 12
) {
  const n = Math.max(1, compoundsPerYear);
  const r = annualRatePct / 100;
  const totalMonths = Math.max(0, Math.round(years * 12));
  let balance = principal;
  let totalContributed = principal;
  const schedule: Array<{ year: number; balance: number; interest: number }> = [];

  for (let m = 1; m <= totalMonths; m++) {
    balance += monthlyContribution;
    totalContributed += monthlyContribution;
    const monthlyRate = (1 + r / n) ** (n / 12) - 1;
    balance *= 1 + monthlyRate;
    if (m % 12 === 0 || m === totalMonths) {
      schedule.push({
        year: Math.ceil(m / 12),
        balance: Number(balance.toFixed(2)),
        interest: Number((balance - totalContributed).toFixed(2)),
      });
    }
  }

  return {
    futureValue: balance,
    totalContributed,
    totalInterest: balance - totalContributed,
    schedule,
  };
}

export function calculateLoanAmortization(principal: number, annualRatePct: number, months: number) {
  const safeMonths = Math.max(1, Math.round(months));
  const r = annualRatePct / 12 / 100;
  const monthlyPayment =
    r === 0 ? principal / safeMonths : (principal * r * (1 + r) ** safeMonths) / ((1 + r) ** safeMonths - 1);
  const totalPayment = monthlyPayment * safeMonths;
  const totalInterest = totalPayment - principal;

  const firstRows: Array<{ month: number; payment: number; principalPaid: number; interestPaid: number; balance: number }> = [];
  let bal = principal;
  for (let m = 1; m <= Math.min(safeMonths, 24); m++) {
    const interestPaid = bal * r;
    const principalPaid = monthlyPayment - interestPaid;
    bal = Math.max(0, bal - principalPaid);
    firstRows.push({
      month: m,
      payment: monthlyPayment,
      principalPaid,
      interestPaid,
      balance: bal,
    });
  }

  return { monthlyPayment, totalPayment, totalInterest, firstRows };
}
