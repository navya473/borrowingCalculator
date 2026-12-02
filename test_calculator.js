const assert = require('assert');
const ApiClient = require('./src/apiClient');
const { BorrowingCalculator, computeBorrowingPower } = require('./src/calculator');
const { getRepaymentBreakdown } = require('./src/repayment');
const { parsePositiveNumber } = require('./src/input');

describe('ApiClient.fetchJson (mocking global fetch)', () => {
    let api;
    let originalFetch;

    beforeEach(() => {
        api = new ApiClient();
        originalFetch = global.fetch;
    });

    afterEach(() => {
        global.fetch = originalFetch;
    });

    it('should return parsed JSON on a successful response', async () => {
        global.fetch = async () => ({ ok: true, json: async () => ({ tax: 12345 }) });
        const result = await api.fetchJson('/api/tax?income=50000');
        assert.strictEqual(result.tax, 12345);
    });

    it('should throw with the server error message when response is not ok', async () => {
        global.fetch = async () => ({
            ok: false,
            status: 401,
            json: async () => ({ error: 'Invalid Token', message: 'Invalid Personal Access Token' })
        });
        await assert.rejects(() => api.fetchJson('/api/tax?income=50000'), /Invalid Personal Access Token/);
    });

    it('should throw a fallback message when error response has no JSON body', async () => {
        global.fetch = async () => ({
            ok: false,
            status: 500,
            json: async () => { throw new Error('not JSON'); }
        });
        await assert.rejects(() => api.fetchJson('/api/tax?income=50000'), /API request failed with status 500/);
    });

    it('should throw a clear message when fetch itself throws (network failure)', async () => {
        global.fetch = async () => { throw new Error('fetch failed'); };
        await assert.rejects(() => api.fetchJson('/api/tax?income=50000'), /Could not reach the calculation server/);
    });
});

describe('ApiClient getTax / getHEM', () => {
    it('getTax should request the tax endpoint and return the tax value', async () => {
        const api = new ApiClient();
        let calledWith;
        api.fetchJson = async (endpoint) => { calledWith = endpoint; return { tax: 25750 }; };
        assert.strictEqual(await api.getTax(125000), 25750);
        assert.strictEqual(calledWith, '/api/tax?income=125000');
    });

    it('getHEM should request the hem endpoint with income and dependents', async () => {
        const api = new ApiClient();
        let calledWith;
        api.fetchJson = async (endpoint) => { calledWith = endpoint; return { hem: 3100 }; };
        assert.strictEqual(await api.getHEM(125000, 2), 3100);
        assert.strictEqual(calledWith, '/api/hem?income=125000&dependents=2');
    });
});

describe('computeBorrowingPower (pure maths, no API needed)', () => {
    const base = {
        income: 120000,
        annualTax: 30000,
        baselineHEM: 3000,
        expenses: 3000,
        creditLimits: 10000,
        annualAssessmentRate: 7.5
    };

    it('should calculate borrowing power for standard values', () => {
        const result = computeBorrowingPower(base);
        assert.ok(result.maxLoanAmount > 0);
        // (120000 - 30000)/12 = 7500; minus 3000 HEM; minus 300 card = 4200
        assert.strictEqual(result.monthlyRepayment, 4200);
    });

    it('should use the HEM baseline when declared expenses are lower', () => {
        const low = computeBorrowingPower({ ...base, expenses: 100 });
        const same = computeBorrowingPower({ ...base, expenses: 3000 });
        assert.deepStrictEqual(low, same);
    });

    it('should return 0 when repayment capacity is negative', () => {
        const result = computeBorrowingPower({ ...base, income: 30000, annualTax: 5000, baselineHEM: 8000 });
        assert.deepStrictEqual(result, { maxLoanAmount: 0, monthlyRepayment: 0 });
    });
});

describe('BorrowingCalculator (with a fake API client)', () => {
    it('should combine API data with the maths', async () => {
        const fakeApi = { getTax: async () => 30000, getHEM: async () => 3000 };
        const calculator = new BorrowingCalculator(fakeApi);
        const result = await calculator.calculateBorrowingPower(120000, 2, 3000, 10000, 7.5);
        assert.strictEqual(result.monthlyRepayment, 4200);
        assert.ok(result.maxLoanAmount > 0);
    });

    it('should propagate errors thrown while fetching data', async () => {
        const fakeApi = {
            getTax: async () => { throw new Error('Could not reach the calculation server'); },
            getHEM: async () => 3000
        };
        const calculator = new BorrowingCalculator(fakeApi);
        await assert.rejects(
            () => calculator.calculateBorrowingPower(80000, 1, 2000, 5000, 7.5),
            /Could not reach the calculation server/
        );
    });

    it('should create its own ApiClient by default', () => {
        assert.ok(new BorrowingCalculator().api instanceof ApiClient);
    });
});

describe('getRepaymentBreakdown', () => {
    it('should build a 30-year schedule and split principal and interest', () => {
        const result = getRepaymentBreakdown(1000, 180000);
        assert.strictEqual(result.schedule.length, 30);
        assert.strictEqual(result.totalRepayment, 360000);
        assert.strictEqual(result.principalPct, 50);
        assert.strictEqual(result.interestPct, 50);
    });

    it('should handle a zero repayment without dividing by zero', () => {
        const result = getRepaymentBreakdown(0, 0);
        assert.strictEqual(result.principalPct, 0);
        assert.strictEqual(result.interestPct, 0);
    });
});

describe('parsePositiveNumber', () => {
    it('should parse a plain number string', () => {
        assert.strictEqual(parsePositiveNumber('50000'), 50000);
    });
    it('should strip commas and dollar signs', () => {
        assert.strictEqual(parsePositiveNumber('$100,000'), 100000);
    });
    it('should return null for empty input', () => {
        assert.strictEqual(parsePositiveNumber(''), null);
    });
    it('should return null for non-numeric text', () => {
        assert.strictEqual(parsePositiveNumber('abc'), null);
    });
    it('should return null for negative input', () => {
        assert.strictEqual(parsePositiveNumber('-500'), null);
    });
    it('should parse decimal values correctly', () => {
        assert.strictEqual(parsePositiveNumber('1,000.50'), 1000.5);
    });
});