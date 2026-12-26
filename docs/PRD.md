# App review analyzer PRD

December 26, 2026

## Summary

The app review analyzer turns a batch of app reviews into a short, ranked list of user problems, each backed by the reviews behind it. It is for product managers (PMs) at small app companies who read reviews by hand.

**The bet:** PMs will act on an AI-made ranking if they can open the evidence behind every theme and correct what the AI got wrong.

**Stage:** a [working prototype](../app/) runs on synthetic sample reviews. No PM has been interviewed and no real reviews have been tested, so the user claims below are still assumptions.

## Problem and target user

Reviews tell a PM what is broken, but reading hundreds of them is slow, and the loudest review often wins over the most common problem.

**Primary user:** the only PM, or a founder acting as PM, on a consumer mobile app with a steady flow of new reviews and no research or data team.

**Job to be done:** “When I plan the next sprint, help me see which problems hurt the most users, so I can defend what we fix first.”

| Assumption | What would prove it wrong |
| --- | --- |
| PMs read reviews by hand before planning | Most interviewees rarely open their reviews |
| Sorting reviews into themes is the slow part | They say collecting reviews or convincing the team is harder |
| They do not trust AI summaries without evidence | They act on a ChatGPT summary without checking it |
| Reviews influence what gets built | They cannot name a recent decision that reviews changed |

## Existing tools and the gap

Price alone is not a gap: free and low-cost options already exist beside the enterprise tools.

| Tool | Published entry price | Source |
| --- | --- | --- |
| Amplitude AI Feedback | Free plan, 2,000 feedback records a month | [Canny roundup](https://canny.io/blog/?p=11138) |
| Enterpret | $250 a month per workspace | [Enterpret guide](https://www.enterpret.com/guides/feedback-analytics-pricing-enterpret-dovetail-chattermill-thematic-unwrap) |
| Unwrap | From $24,000 a year | [Enterpret guide](https://www.enterpret.com/guides/feedback-analytics-pricing-enterpret-dovetail-chattermill-thematic-unwrap) |
| Thematic | $25,000 a year | [Enterpret guide](https://www.enterpret.com/guides/feedback-analytics-pricing-enterpret-dovetail-chattermill-thematic-unwrap) |

These prices come from vendor blogs, mostly describing competitors, so confirm them before quoting them. Pasting reviews into a general AI chatbot is the other alternative, and probably the most common one.

**Gap to test:** a one-off analysis with no setup, where the PM can see why each theme ranks where it does and fix it. Whether existing tools already do this well is an open question.

## Scope

Version 1 does one job: one file of reviews in, one ranked and editable list of problems out.

| In v1 | Later, if v1 works | Not doing |
| --- | --- | --- |
| CSV upload, up to 500 English reviews | Import by App Store link | Replying to reviews |
| Themes with a count, severity and quotes | Google Play connection | Support tickets, surveys and call transcripts |
| Ranking with a visible formula | Trends between two uploads | Automatic roadmap decisions |
| Merge, rename and dismiss themes | Other languages | Team accounts and permissions |
| Copy the result as a short summary | Send themes to Jira or Linear | Billing |

**Why CSV first:** Google’s reviews API returns only [reviews created or changed in the last week](https://developers.google.com/android-publisher/reply-to-reviews?hl=en), while the Play Console exports the full history as a CSV. Apple’s public feed reportedly stops at [about 500 reviews per country](https://dev.to/quantoracle/the-app-store-review-ceiling-nobody-mentions-and-how-to-get-8x-past-it-484h). A file upload tests the core idea without depending on either.

## User flow and requirements

1. The PM uploads a CSV, or opens a sample dataset.
2. The tool confirms which columns hold the review text, rating and date.
3. The tool groups the reviews into themes and ranks them.
4. The PM opens a theme to read its reviews, then merges, renames or dismisses themes.
5. The PM copies a summary of the top themes for sprint planning.

| Requirement | Done when | Priority |
| --- | --- | --- |
| Every theme shows its evidence | Its count matches the reviews listed under it, and each quote is word for word | Must |
| The ranking is explained | Each theme shows its share of reviews, its severity and the resulting score | Must |
| The PM can correct themes | A merge or dismissal updates counts and ranks straight away | Must |
| Unclear reviews are not forced into a theme | They go to an “Unsorted” group with a visible count | Must |
| Personal details are removed | Names, emails and phone numbers are stripped before the AI sees the text | Must |
| Results can be shared | The copied summary holds the top 5 themes with one quote each | Should |

**Starting ranking formula:** score = share of reviews mentioning the problem × severity. Severity is 1 for an annoyance, 2 for a blocked task, and 3 for lost data, lost money or an unusable app.

## Success metrics

The main measure is whether a PM leaves with something to act on. All targets are starting proposals, to be reset after the first five test sessions.

| Metric | Target | How it is measured |
| --- | --- | --- |
| **Main:** testers who name at least one theme they would act on | 6 of 10 | Asked at the end of each test session |
| Theme accuracy | 80% of reviews in the right theme | Compared with 200 reviews labelled by hand |
| Trust | 7 of 10 testers open the evidence and keep the top 3 themes | Observed in the session |
| Speed | Under 10 minutes from upload to summary | Timed in the session |
| Guardrail: invented quotes | 0 | Automatic match of every quote to its source review |

## Risks and open questions

The biggest risk is that a general AI chatbot is already good enough.

| Risk | Response |
| --- | --- |
| A chatbot does the job well enough | Compare both on the same reviews before building |
| Reviewers are not typical users | Say so beside the ranking, and never present it as the view of all users |
| Themes are too vague, such as “bugs” | Require each theme to name a specific problem |
| The same file gives different themes each time | Run it three times and compare the top 5 |

**Open questions**

- How many reviews mix Hindi and English, and should v1 support them?
- Which review dataset may be used publicly in a portfolio?
- Should recent reviews count more in the ranking?
- Do PMs want a ranking, or only well-sorted evidence?
- Should v1 separate app, service and policy problems automatically?
- What should the targets be for severity and the order of the top 3? The prototype now checks both. In a trial on synthetic reviews, 87.5% of themes and 79.6% of severities matched, but the top two problems swapped places.
- How should names be removed reliably? The prototype catches emails and phone numbers, but only the most obvious names.

## First test: Zomato in India

The first real test will use 200 recent public reviews of the Zomato customer app in India, all in English. Food delivery is a hard test because one review often mixes an app problem with a delivery problem.

**Why India only:** fees, refund rules and payment methods can differ between countries, and the author knows this market. Reviews from other countries are left out.

**Getting the reviews:** Google Play is the main source, because Android had [94.75% of India’s mobile market in November 2026](https://gs.statcounter.com/os-market-share/mobile/india). The Play Console export is for an app’s own team, so the reviews must come from the public listing or a published dataset. Check first that the source’s terms allow this use and that its reviews are from India. Usernames are left out of the file.

**Language:** reviews that mix Hindi and English are skipped, because v1 handles English only. Count the skipped reviews: a high number means v1 would miss many Indian users.

**Label each review by cause.** These starting themes are guesses, to be revised after reading the first 50 reviews.

- **App problems:** checkout or payment fails, UPI payment fails, promo code rejected, wrong address or map pin, order tracking stuck, app crashes
- **Service problems:** late delivery, missing or wrong items, cold food, courier behaviour
- **Policy problems:** refund refused, unexpected fees, support hard to reach, cash on delivery unavailable

| Severity | Food delivery example |
| --- | --- |
| 1, annoyance | Tracking map updates slowly |
| 2, blocked task | Promo code or address error stops the order |
| 3, lost money or unusable app | Charged for an order that never arrived |

**Limit of this test:** Zomato probably has its own research team, so it is not the target user. Its reviews test the analysis; the interviews with PMs at small apps test the need.

## Validation still to do

The prototype was built early, as a portfolio piece to show in interviews. Develop it further only if the interviews confirm the problem and the tool beats a chatbot.

- [ ] Interview 5 to 8 PMs or founders who own a small mobile app, ideally 2 with an ordering or delivery app
- [ ] Label 200 Zomato reviews from India by hand to create the answer key
- [ ] Run the same reviews through a general AI chatbot and score the result
- [ ] Show 3 PMs the hand-made ranking and ask what they would do with it

**Interview questions**

1. Tell me about the last time a review changed what you built.
2. Walk me through how you went through reviews that time.
3. Which part took the longest?
4. What have you tried to make it easier, and what happened?
5. How did you convince your team that the problem mattered?

**Go:** more than half of the interviewees describe sorting reviews as a recent, repeated pain, and the chatbot misses the 80% accuracy target or cannot show its evidence.

**Stop or change direction:** most interviewees rarely use reviews, or are happy with the chatbot result.
