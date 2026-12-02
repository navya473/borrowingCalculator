// Responsibility: talking to the API. Nothing else.
class ApiClient {
    constructor(
        apiToken = process.env.API_TOKEN || 'pat_abcdefghijklmnopqrstuvwxyz0123456789',
        baseUrl = process.env.API_BASE_URL || 'http://localhost:3000'
    ) {
        this.apiToken = apiToken;
        this.baseUrl = baseUrl;
    }

    async fetchJson(endpoint) {
        let response;
        try {
            response = await fetch(`${this.baseUrl}${endpoint}`, {
                method: 'GET',
                headers: {
                    'Authorization': `Bearer ${this.apiToken}`,
                    'Content-Type': 'application/json'
                }
            });
        } catch (networkError) {
            throw new Error(`Could not reach the calculation server at ${this.baseUrl}. Is it running?`);
        }

        if (!response.ok) {
            const errorData = await response.json().catch(() => ({}));
            throw new Error(errorData.message || `API request failed with status ${response.status}`);
        }
        return response.json();
    }

    async getTax(income) {
        const data = await this.fetchJson(`/api/tax?income=${income}`);
        return data.tax;
    }

    async getHEM(income, dependents) {
        const data = await this.fetchJson(`/api/hem?income=${income}&dependents=${dependents}`);
        return data.hem;
    }
}

module.exports = ApiClient;