# LinkedIn post (draft)

Post from Mus's personal profile. Paste the text between the lines. Put the repo link in the post itself, not the first comment, so people can find it later.

---

The worst n8n failure is the one nobody notices.

A credential expires, an API changes, a trigger stops firing. n8n records the failed run, but unless someone opens the executions list, nobody knows. For a small team, that can mean a missed lead or a client update that never went out.

At ILMIC we now run one error workflow behind every production automation, and I have published it as a free template.

When any workflow fails, it:

- logs the error to a Notion database, so there is one list to review each day
- sends a Telegram alert for failures that matter, marked critical or high by workflow name
- strips emails, phone numbers and tokens before anything is stored or sent
- groups repeats, so one broken node sends one alert an hour rather than fifty
- catches workflows that fail before they start, such as an expired trigger credential

It takes about 15 minutes to set up: import one JSON file, connect Notion and Telegram, and point your workflows at it. The clean-up and classification code has tests, and the README is in English and Turkish.

MIT licence. If you try it, I would like to hear what breaks.

https://github.com/ilmic-ltd/n8n-error-handler

#n8n #automation #opensource

---

Word count: about 200 (excluding the link and hashtags).

If you have a real example of a silent failure ILMIC caught (no client details), it will land better than the general line in paragraph two.
