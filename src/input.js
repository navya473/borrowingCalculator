// Responsibility: cleaning and validating raw user input.
function parsePositiveNumber(rawValue) {
    if (rawValue.trim().startsWith('-')) {
        return null;
    }
    const cleaned = rawValue.replace(/[^0-9.]/g, '');
    const value = parseFloat(cleaned);
    if (!Number.isFinite(value)) {
        return null;
    }
    return value;
}

module.exports = { parsePositiveNumber };