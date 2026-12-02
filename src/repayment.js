// Responsibility: your 30-year table + principal/interest split.
// Returns data only; it does not print anything.
const { LOAN_TERM_MONTHS } = require('./config');

function getRepaymentBreakdown(monthlyRepayment, loanAmount, years = LOAN_TERM_MONTHS / 12) {
    const annualRepayment = monthlyRepayment * 12;
    const schedule = [];
    let totalRepayment = 0;

    for (let year = 1; year <= years; year++) {
        totalRepayment += annualRepayment;
        schedule.push({ year, annualRepayment, totalRepayment });
    }

    if (totalRepayment === 0) {
        return { schedule, totalRepayment, principalPct: 0, interestPct: 0 };
    }

    const principalPct = (loanAmount / totalRepayment) * 100;
    const interestPct = ((totalRepayment - loanAmount) / totalRepayment) * 100;
    return { schedule, totalRepayment, principalPct, interestPct };
}

module.exports = { getRepaymentBreakdown };