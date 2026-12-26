# Testing Morpheus

This folder holds the plan for testing Morpheus. Jest covers the logic. You check
motion, native behavior and accessibility by hand with the checklists here.

## Commands

| Command | Use it to |
| --- | --- |
| `npm test` | Watch tests while you work |
| `npm run test:ci` | Run the suite once |
| `npm run test:coverage` | Run the suite and check coverage |
| `npm run typecheck` | Check the types |
| `npm run quality` | Run the full release gate |

## For each change

1. Write down what the user should see.
2. Rate the risk by its likelihood and its impact.
3. Add a test at the lowest level that can catch a break.
4. Add a regression test for each bug you confirm.
5. Run the checklist for motion, native behavior or accessibility that Jest can't prove.
6. Record a bug with the shared severity format.
7. List the risks that remain in the pull request.

## Files

- `test-strategy.md`: principles, test levels and gates
- `risk-register.md`: current risks and the testing each one needs
- `defect-management.md`: severity and reporting
- `test-design/tray.md`: models of the tray and what they cover
- `checklists/tray.md`: manual checks
- `charters/tray.md`: exploratory sessions
- `templates/`: formats for a test case, a charter and a bug

## Test IDs

`<area>-<technique>-<number>`

- Areas: `AT` for the tray, `NAV` for navigation, `A11Y` for accessibility
- Techniques: `EP`, `BVA`, `DT`, `ST`, `REG`, `PERF`, `EXP`
- `AT-DT-004` is rule 4 of the tray decision table

An ID links a requirement to its tests and its bugs, whatever you name the files.
