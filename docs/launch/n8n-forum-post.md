# n8n community forum post (draft)

Category: **Built with n8n**. Suggested tags: `error-handling`, `notion`, `telegram`. Fill in the two bracketed items before posting.

---

**Title:** Error workflow template: log every failure to Notion, alert on Telegram, with PII scrubbing and repeat grouping

Hi all,

I run ILMIC, a small UK company, and we rely on n8n for our own production workflows. The thing that kept catching us out was silent failures: a run fails, n8n records it, and nobody looks until something downstream is missing. So we built one error workflow that every production workflow points to, and I have tidied it up and published it as a free template.

**What it does**

```
Error Trigger → Normalise & classify ─┬─► Log to Notion
                                      └─► Critical or high? ─► Alert on Telegram
```

- **Logs every new error to Notion** (workflow, node, message, severity, link to the execution, time, and a Status column for your daily review).
- **Alerts on Telegram** only for `critical` and `high` errors. Severity comes from regex rules on the workflow name, or you can force it by putting `[critical]`, `[high]` or `[low]` in the name.
- **Scrubs personal data** (emails, phone numbers, bearer tokens, API keys, long secrets) from the message, workflow name and node name before anything leaves n8n.
- **Groups repeats**: the same error from the same node alerts once per hour, using workflow static data. The next alert says how many were grouped.
- **Handles trigger failures** as well as node failures, such as an expired credential on a trigger.
- Notion and Telegram are independent: if one fails, the other still runs.
- The classification and clean-up code is tested with `node --test`.

[Screenshot: the workflow canvas, plus a Notion row and the Telegram alert it produced]

**How to import**

1. Download `workflows/error-handler.json` from the repo.
2. In n8n: **Workflows → Import from file** and choose the file.
3. Pick your Notion and Telegram credentials, and paste your Notion database ID and Telegram chat ID over the two `PASTE_YOUR_…` placeholders.
4. In the **Normalise & classify** Code node, set your n8n base URL and adjust the severity rules to how you name your workflows.
5. Save it (an error workflow does not need activating), then in each production workflow go to **Settings → Error workflow** and choose it.

To test it, make a workflow with a **Schedule Trigger → Stop and Error**, set this as its error workflow, and activate it. Running it by hand with **Execute workflow** will not call the error workflow.

**Requirements**

- n8n 1.x, self-hosted or cloud (tested on [your n8n version])
- A Notion integration and a database with the properties listed in the README (`Name`, `Workflow`, `Node`, `Message`, `Severity`, `Status`, `Execution`, `Time`)
- A Telegram bot token and the chat or group ID to send to (you need to have messaged the bot first)
- Node 20 or later, only if you want to run the tests

**Known limitations**

- Grouping is per workflow + node + cleaned message, and is best-effort under heavy parallel failures.
- Grouped repeats are counted but not logged as separate Notion rows.
- Notion runs before Telegram, so a slow Notion response delays the alert.

Repo (MIT): https://github.com/ilmic-ltd/n8n-error-handler

Feedback welcome, especially on the severity rules and anything the scrubber misses. I am also curious how others handle this: do you use a single error workflow, or one per project?
