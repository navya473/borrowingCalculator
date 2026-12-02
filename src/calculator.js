// Responsibility: the borrowing-power maths.
const { LOAN_TERM_MONTHS, CREDIT_CARD_RATE } = require('./config');
const ApiClient = require('./apiClient');

// Pure function: same inputs always give the same output, no API, no I/O.
// Easy to test with plain numbers.
function computeBorrowingPower({ income, annualTax, baselineHEM, expenses, creditLimits, annualAssessmentRate }) {
    const netMonthlyIncome = (income - annualTax) / 12;
    const totalLivingExpenses = Math.max(expenses, baselineHEM);
    const creditCardLiability = creditLimits * CREDIT_CARD_RATE;
    const maxMonthlyRepayment = netMonthlyIncome - totalLivingExpenses - creditCardLiability;

    if (maxMonthlyRepayment <= 0) {
        return { maxLoanAmount: 0, monthlyRepayment: 0 };
    }

    const monthlyRate = (annualAssessmentRate / 100) / 12;
    const maxLoanAmount = maxMonthlyRepayment *
        ((1 - Math.pow(1 + monthlyRate, -LOAN_TERM_MONTHS)) / monthlyRate);

    return {
        maxLoanAmount: Number(maxLoanAmount.toFixed(2)),
        monthlyRepayment: Number(maxMonthlyRepayment.toFixed(2))
    };
}

// Orchestrator: fetches data, then hands it to the pure function.
// The api client is passed in, so tests can swap in a fake one.
class BorrowingCalculator {
    constructor(apiClient = new ApiClient()) {
        this.api = apiClient;
    }

    async calculateBorrowingPower(income, dependents, expenses, creditLimits, annualAssessmentRate) {
        const [annualTax, baselineHEM] = await Promise.all([
            this.api.getTax(income),
            this.api.getHEM(income, dependents)
        ]);
        return computeBorrowingPower({
            income, annualTax, baselineHEM, expenses, creditLimits, annualAssessmentRate
        });
    }
}

module.exports = { BorrowingCalculator, computeBorrowingPower };