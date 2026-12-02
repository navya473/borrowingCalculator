/* c8 ignore file */
// Responsibility: the console: asking questions and printing results.
// Entry point: run with `node src/cli.js`
const readline = require('readline/promises');
const { INTEREST_RATE, ASSESSMENT_RATE_BUFFER } = require('./config');
const { BorrowingCalculator } = require('./calculator');
const { getRepaymentBreakdown } = require('./repayment');
const { parsePositiveNumber } = require('./input');

async function askInputs(rl) {
    // Awaiting each question replaces the 4-level callback nesting
    const income = parsePositiveNumber(await rl.question('Gross Annual Income: $'));
    const dependents = parsePositiveNumber(await rl.question('Number of Dependents: '));
    const expenses = parsePositiveNumber(await rl.question('Declared Monthly Expenses: $'));
    const creditLimits = parsePositiveNumber(await rl.question('Total Credit Card Limits: $'));

    if ([income, dependents, expenses, creditLimits].includes(null)) {
        throw new Error('All inputs must be valid, non-negative numbers.');
    }
    return { income, dependents: Math.floor(dependents), expenses, creditLimits };
}

function printSummary(result) {
    console.log('\n--- Calculation Summary ---');
    console.log(`Maximum Borrowing Power at ${INTEREST_RATE}%: $${result.maxLoanAmount.toLocaleString()}`);
    console.log(`Assumed Monthly Mortgage Repayment: $${result.monthlyRepayment.toLocaleString()} over 30 years`);
}

function printBreakdown(breakdown) {
    breakdown.schedule.forEach(({ year, annualRepayment, totalRepayment }) =>
        console.log(year, annualRepayment, totalRepayment));
    console.log('principal:', breakdown.principalPct);
    console.log('interest: ', breakdown.interestPct);
}

async function main() {
    const rl = readline.createInterface({ input: process.stdin, output: process.stdout });
    console.log('Mortgage Borrowing Power Calculator');
    console.log('===================================');

    try {
        const { income, dependents, expenses, creditLimits } = await askInputs(rl);
        const calculator = new BorrowingCalculator();
        const result = await calculator.calculateBorrowingPower(
            income, dependents, expenses, creditLimits,
            INTEREST_RATE + ASSESSMENT_RATE_BUFFER
        );
        printSummary(result);
        printBreakdown(getRepaymentBreakdown(result.monthlyRepayment, result.maxLoanAmount));
    } catch (error) {
        console.error('\nError calculating borrowing power:', error.message);
    } finally {
        rl.close();
    }
}

if (require.main === module) {
    main();
}

module.exports = { main };