# Contributing

Start with a small example that another person can reproduce. Use synthetic data. Reports in Turkish or English are welcome.

1. Describe the operation, input, expected output and actual result. Include the runtime version and time zone for formatting issues.
2. For a new case, add a unique ID and a literal expected result to `src/cases.js`. Explain the expectation. Include a negative case when a permissive fix could merge distinct words.
3. Update the assertions and counts in both READMEs. Keep the baseline example deliberately simple.
4. Run `npm test`, `npm run check` and `npm run demo`. Open `demo/index.html` offline and verify both languages. Commit the regenerated HTML alongside changes to its sources.

The CLI executes trusted local JavaScript. Never ask a maintainer to run a private adapter or share production data. Prefer a minimal example in the issue.
