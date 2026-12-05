# Running open-answer review

[עברית](README_he.md)

## Try your own admin account

1. Open `start.cmd` in this folder in a checkout of the site on a Windows computer with Node.js 22 or later. Keep the accompanying `curriculum` folder. On first use the launcher installs the Firebase library.
2. In the local window enter your LEANgame admin login and password, then the key for your OpenAI project. Password and key entry are hidden. The process keeps them in memory. The worker also accepts `OPENAI_API_KEY` from its environment.
3. Open [site administration](https://vibe-mathing.github.io/LEANgame/#/admin). Under **AI review for open answers**, choose daily limits, select **Enable reviewer**, and save. Select your account and turn on **Allow AI review for this account**. You can grant or revoke individual accounts here.
   Choose **Review model** to switch models. The selection saves immediately and applies to the next review the worker starts. The default is **GPT-6.2 Sol**. New reviews show which model assessed the answer.
4. When the panel shows **Review computer connected**, open the [distance-from-home question](https://vibe-mathing.github.io/LEANgame/#/hs/practice/3/graphs/7). Expand **Quick answer check**, enter your reasoning and choose **Review my reasoning with AI**. Try “The distance from home fell by 3 km, but the walker could have taken a longer detour.” Edit the answer to submit a different argument.
5. Clear an account’s permission to revoke access. To end the pilot, clear **Enable reviewer** and save. Press Ctrl+C in the local window to stop the worker. Saved access settings persist.

## Submissions and usage

The reviewer is available in the 107 curriculum questions that ask students to review open reasoning. On submission, OpenAI receives the mathematical exercise, assessment criteria and reasoning, with `store: false`. The student sees an AI review label. Lean verifies proof-table completion separately.

Firestore keeps one latest submission per account, readable by that authorized account and admins. Daily limits reset at midnight UTC. A request reserves capacity in both daily quotas before dispatch, including when a provider response is lost. Student text is limited to 2,400 characters and model output to 400 tokens. Reopening the latest reviewed answer restores the saved assessment.

Create the key in the [OpenAI API project](https://platform.openai.com/api-keys). Eligible ChatGPT subscribers can claim API credits under Billing and link them to the API organization that owns the project. [Eligibility and activation](https://help.openai.com/en/articles/20001626-api-credits-benefit-for-eligible-chatgpt-subscriptions)
