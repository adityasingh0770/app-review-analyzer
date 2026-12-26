# App review analyzer

[![Tests](https://github.com/adityasingh0770/app-review-analyzer/actions/workflows/test.yml/badge.svg)](https://github.com/adityasingh0770/app-review-analyzer/actions/workflows/test.yml)

Turns a file of app reviews into a ranked list of user problems, with the reviews behind each one. It is a product management portfolio project for product managers (PMs) at small app companies who read reviews by hand.

![The analyzer showing ranked problems beside the reviews for the top one](docs/screenshot.png)

- [Case study](docs/case-study.md): the problem, the choices and what the first test showed
- [PRD](docs/PRD.md): scope, requirements, success metrics and validation plan
- [Labeled reviews](data/sample_reviews_labeled.csv): 200 synthetic sample reviews with theme, cause and severity

## Try it

Download the repository and open `app/index.html` in a browser. There is nothing to install.

1. Use the sample reviews, or upload a CSV with up to 500 English reviews.
2. Check which columns hold the text, rating and date.
3. Sort the reviews, then open a problem to read its evidence.
4. Merge, rename or dismiss problems. The ranking updates at once.
5. Copy the summary for sprint planning.

## How it ranks

**Score = share of reviews × average severity.** Severity is 1 for an annoyance, 2 for a blocked task, and 3 for lost money or an unusable app.

There are two ways to sort reviews:

- **Keyword rules** run in the browser and use no AI. They only know food delivery problems.
- **Claude** finds the problems itself. This option works only when the page runs as a Claude artifact, so it is switched off in a local copy.

Quotes are always copied from the uploaded file, never written by the AI. Emails and phone numbers are removed before Claude sees the text. Names are removed only where they are easy to spot.

## How it checks itself

If the uploaded file has your own theme and severity labels, the page compares its result with them. This is the keyword rules on the sample:

| Check | Result | Target |
| --- | --- | --- |
| Reviews in the right theme | 175 of 200 (87.5%) | 80% |
| Right severity, where the theme is right | 129 of 162 (79.6%) | 80% |
| Top 3 problems in the right order | No, the top two are swapped | Yes |

The rules were not tuned to pass, because that would only make the score look better on this one sample.

## Status

The sample data is synthetic: it was written for this project and is not from Zomato customers. Accuracy on real reviews, PM interviews and user tests are still to come.

This project is not affiliated with Zomato.

## Files

| Path | What it holds |
| --- | --- |
| `app/index.html` | The page |
| `app/logic.js` | CSV reading, cleaning, sorting and ranking |
| `app/sample.js` | Sample reviews, built by `data/build.py` |
| `data/` | Sample reviews and the script that builds them |
| `tests/logic.test.js` | Tests, run with `npm test` (needs Node 20 or newer) |
| `.github/workflows/test.yml` | Runs the tests on every push |
