# App review analyzer case study

December 26, 2026

I designed and built a working tool that turns a file of app reviews into a ranked list of user problems, with the reviews behind each one. It is for product managers (PMs) at small app companies who read reviews by hand.

**Status:** the prototype works on synthetic sample reviews. Testing with real reviews and PMs comes next.

**See the work:** [prototype](../app/), [PRD](PRD.md), [labeled reviews](../data/sample_reviews_labeled.csv)

## Problem and main choices

Reading hundreds of reviews is slow, and the loudest review can win over the most common problem. My bet is that PMs will act on an AI-made ranking if they can open the evidence and correct mistakes. That is still an assumption.

| Choice | Why | What it costs |
| --- | --- | --- |
| Test on Zomato in India | I know the market, and UPI, cash on delivery and refund rules create distinct problems | Zomato probably has its own research team, so it is not the target user |
| Upload a CSV file | Tests the main idea without depending on an app store connection | The PM has to get the file first |
| Show the ranking formula | A PM must be able to defend the order to a team | A simple formula ignores trends and revenue |
| English reviews only | Keeps the first version small | Skips reviews that mix Hindi and English, which may be common in India |

## What I built

The prototype takes up to 500 reviews and sorts them with Claude or with simple keyword rules. The rules give a baseline to compare the AI against.

- **Ranking:** score = share of reviews × average severity. Severity is 1 for an annoyance, 2 for a blocked task, and 3 for lost money or an unusable app.
- **Evidence:** every problem opens to its reviews. Quotes are copied from the file, never written by the AI, so none can be invented.
- **Corrections:** the PM can merge, rename or dismiss a problem, and the ranking updates at once.
- **Honest gaps:** unclear reviews go to an Unsorted group with a visible count.
- **Privacy:** emails and phone numbers are removed before the AI sees the text. Names are removed only where they are easy to spot, so this requirement is only partly met.

I used Claude to help draft the documents, the synthetic reviews and the code.

## What the first test showed

Sorting reviews into the right theme is not enough to get the ranking right. The keyword rules matched 175 of 200 labels (87.5%), above the 80% target, yet put the top two problems in the wrong order. Severity just missed its own 80% target: it was right for 129 of the 162 reviews with a problem in the right theme (79.6%).

| Problem | Score from the labels | Score from the keyword rules |
| --- | --- | --- |
| Missing or wrong items | 0.305 (1st) | 0.185 (2nd) |
| Refund refused | 0.260 (2nd) | 0.195 (1st) |
| UPI payment fails | 0.200 (3rd) | 0.165 (3rd) |

The rules missed 7 of the 26 reviews about missing or wrong items, and rated that problem as less severe than the labels did. **What I changed:** the prototype now checks theme, severity and the order of the top 3 whenever a file has labels. I left the rules as they were, because tuning them on this sample would only make the score look better.

> ⚠️ Measured on synthetic reviews that were written and labeled for this demo, so real accuracy is still to be measured. The Claude option has not been scored yet.

## What comes next

The need itself is still unproven, so interviews come before any new feature. My plan was to interview PMs before building. I built the prototype first, which gives me something to show but does not replace the interviews.

- [ ] Interview 5 to 8 PMs or founders of small apps
- [ ] Replace the synthetic reviews with 200 real ones, after checking that the source allows it, and label them by hand
- [ ] Score Claude, the keyword rules and a general AI chatbot on the same reviews
- [ ] Watch 10 PMs use the prototype. The target is that 6 of them name a problem they would act on

**I would stop or change direction if** most PMs rarely use reviews, or are happy with what a chatbot already gives them.
