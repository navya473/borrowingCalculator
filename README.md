# Borrowing Calculator
A command-line borrowing power and repayment calculator built with Node.js ES modules.

## Overview

The application collects financial inputs from the command line, fetches tax and Household Expenditure Measure (HEM) figures from an API, calculates maximum borrowing capacity and monthly repayments, and generates a 30-year repayment breakdown.

## Project Structure

- `src/cli.js` — Command-line entry point that handles user prompts and displays results.
- `src/input.js` — Input parsing and validation helpers (such as `parsePositiveNumber`).
- `src/apiClient.js` — HTTP client for requesting tax and HEM data from the calculation API.
- `src/calculator.js` — Core borrowing power calculation and orchestration logic.
- `src/repayment.js` — Repayment schedule and principal-versus-interest breakdown logic.
- `src/config.js` — Shared configuration constants.
- `server.js` — Local HTTP server exposing `/api/tax` and `/api/hem` endpoints on `http://localhost:3000`.
- `server.md` — API documentation for authentication, query parameters, responses, and error codes.
- `test_calculator.js` — Unit test suite covering input parsing, API handling, calculations, and repayment edge cases.

## Prerequisites
- Node.js 

## Setup & Running the App

1. **Install dependencies**
   ```bash
   npm install
   ```

2. Start the Calculation API Server
    In one terminal, start the local API server:

    ```bash
    node server.js
    ```

3. Run the CLI
    In a second terminal, run the calculator:

    ```bash
    npm start
    ```

4. Running Tests
    ```bash
    npm test
    ```