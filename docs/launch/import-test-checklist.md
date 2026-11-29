# Import and test checklist

Run this once on a real n8n instance before posting anything. It takes about 15 minutes. You need a Notion database set up as in the README (step 1) and a Telegram bot you have already messaged.

1. **Import.** In n8n, go to **Workflows → Import from file** and choose `workflows/error-handler.json`. Check that it opens without warnings and shows five nodes: Error Trigger, Normalise & classify, Log to Notion, Critical or high?, Alert on Telegram.

2. **Connect.** In **Log to Notion**, pick your Notion credential and replace `PASTE_YOUR_NOTION_DATABASE_ID`. In **Alert on Telegram**, pick your Telegram credential and replace `PASTE_YOUR_TELEGRAM_CHAT_ID`. In **Normalise & classify**, set `N8N_BASE_URL` to your n8n address. Save. (No need to activate it.)

3. **Build a test workflow.** Create a new workflow called `Error handler test [high]` with a **Schedule Trigger** (every 1 minute) connected to a **Stop and Error** node (message: `Test error for the handler`). In its **Settings → Error workflow**, choose **Error Handler (Notion log + Telegram alert)**. Save and **activate** it. Do not use **Execute workflow** by hand: n8n does not call error workflows for manual runs.

4. **Check the results.** Within a minute or two you should see:
   - a new row in the Notion database: Severity `high`, Status `Open`, and a working Execution link;
   - a Telegram message starting with 🟠 **HIGH** · Error handler test [high], with an "Open execution" link.

   Leave it running for one or two more minutes. You should **not** get more rows or messages: repeats inside the hour are grouped. If something is missing, open the handler's **Executions** tab and look at the output of the Notion or Telegram node (both are set to continue on failure, so the run can look green even when one of them failed).

5. **Clean up.** Deactivate (or delete) the test workflow so it stops failing every minute. Mark the Notion row as `Fixed`. Take a screenshot of the workflow canvas, plus the Notion row and Telegram message, for the forum post. Note your n8n version; the forum post asks for it.
