# n8n Error Handler: Notion log + Telegram alert

One error workflow for all your n8n automations. When any workflow fails, it logs the error to a Notion database and alerts you on Telegram, without leaking personal data and without flooding your phone.

Built and used by [ILMIC](https://ilmic.co.uk) on our own production workflows. Part of the [ILMIC Automation Playbook](https://github.com/ilmic-ltd/ilmic-automation-playbook).

**[Türkçe özet aşağıda ↓](#türkçe-özet)**

---

## What it does

```
Any workflow fails
   └─► Error Trigger
         └─► Normalise & classify  (removes personal data, sets severity, groups repeats)
               ├─► Log to Notion           (every new error)
               └─► Critical or high? ──yes──► Alert on Telegram
```

| Feature | Why it matters |
|---|---|
| **Personal data removed** | Emails, phone numbers (UK, Turkish and others), tokens and long secrets are replaced with `[email]`, `[phone]`, `[redacted]` before anything is stored or sent. Better for UK GDPR. |
| **Severity levels** | `critical` and `high` alert you now; `low` is only logged for your daily review. Rules are based on the workflow name. |
| **Repeat grouping** | The same error from the same node alerts once per hour, not fifty times. The next alert tells you how many were grouped. |
| **Works when things break** | If Notion is down, the Telegram alert still goes out (and vice versa). |
| **Trigger failures too** | Catches workflows that fail before they even start (e.g. expired credentials on a trigger). |
| **Tested** | The classification and clean-up code has automated tests (`node --test`). |

## Setup (about 15 minutes)

### 1. Create the Notion database

Create a full-page database called **Workflow Errors** with these properties (names must match exactly):

| Property | Type | Notes |
|---|---|---|
| `Name` | Title | default title column |
| `Workflow` | Text | |
| `Node` | Text | |
| `Message` | Text | already cleaned of personal data |
| `Severity` | Select | options: `critical`, `high`, `low` |
| `Status` | Select | options: `Open`, `Fixed`, `Ignored` |
| `Execution` | URL | link to the failed run |
| `Time` | Date | |

Share the database with your n8n Notion integration (••• → Connections).

### 2. Import the workflow

In n8n: **Workflows → Import from file** → choose [`workflows/error-handler.json`](workflows/error-handler.json).

### 3. Connect accounts and IDs

- **Log to Notion**: select your Notion credential and paste your database ID in place of `PASTE_YOUR_NOTION_DATABASE_ID`. (The ID is the 32-character code in the database URL.)
- **Alert on Telegram**: select your Telegram bot credential and replace `PASTE_YOUR_TELEGRAM_CHAT_ID` with your chat or group ID.

### 4. Adjust the settings

Open the **Normalise & classify** node. The top of the code has a settings block:

```js
const N8N_BASE_URL = 'https://n8n.example.com'; // your n8n address
const DEDUPE_MINUTES = 60;
const SEVERITY_RULES = [
  { match: /intake|payment|stripe|booking|webhook|lead capture/i, severity: 'critical' },
  { match: /follow.?up|reminder|whatsapp|email|sms|sync/i, severity: 'high' },
];
const DEFAULT_SEVERITY = 'low';
```

Change the rules to match how you name your workflows. To force a level for one workflow, add `[critical]`, `[high]` or `[low]` to its name.

### 5. Turn it on

1. **Activate** this error workflow (repeat grouping only works on active runs).
2. In **every** production workflow: **Settings → Error workflow → Error Handler (Notion log + Telegram alert)** → Save.

### 6. Test it

Make a small test workflow with a **Stop and Error** node, set this as its error workflow, activate it and let it run. You should get a Notion row and, if its name matches a critical or high rule, a Telegram message.

## Daily habit

Once a day, filter the Notion database by `Status = Open`, fix or mark as `Ignored`, and look at the `low` items. Five minutes a day keeps small problems from becoming lost leads.

## Running the tests

```bash
node --test   # Node 20 or later
```

## Limitations

- n8n keeps the repeat-grouping memory only for active (production) runs, so manual test runs always alert.
- The cleaner catches common patterns, not every possible personal detail. Avoid putting client data into error messages in the first place.
- Notion's API allows about 3 requests a second; a storm of errors may drop some log rows (Telegram still alerts).

## Licence

[MIT](LICENSE). Free to use and adapt.

---

## Türkçe özet

**n8n için tek bir hata akışı.** Herhangi bir otomasyonunuz hata verdiğinde, hatayı bir Notion veritabanına kaydeder ve Telegram'dan size haber verir.

**Öne çıkanlar**
- **Kişisel veriler temizlenir:** e-posta, telefon numarası (İngiltere, Türkiye ve diğerleri), token ve şifreler kaydedilmeden ya da gönderilmeden önce silinir. UK GDPR açısından daha güvenlidir.
- **Önem seviyesi:** `critical` ve `high` hatalar anında bildirilir; `low` hatalar sadece kaydedilir, günlük kontrolde bakılır.
- **Tekrarlar gruplanır:** aynı hata saatte bir kez bildirilir, telefonunuz 50 mesajla dolmaz.
- **Biri çökse de diğeri çalışır:** Notion'a ulaşılamazsa Telegram uyarısı yine gider.

**Kurulum (yaklaşık 15 dakika)**
1. Notion'da yukarıdaki tablodaki alanlarla **Workflow Errors** adında bir veritabanı oluşturun ve n8n entegrasyonunuzla paylaşın.
2. n8n'de **Workflows → Import from file** ile `workflows/error-handler.json` dosyasını içe aktarın.
3. Notion ve Telegram bağlantılarınızı seçin; `PASTE_YOUR_NOTION_DATABASE_ID` ve `PASTE_YOUR_TELEGRAM_CHAT_ID` yerine kendi bilgilerinizi yazın.
4. **Normalise & classify** düğümünün başındaki ayarları kendi iş akışı adlarınıza göre düzenleyin.
5. Bu akışı **aktif edin**, sonra her canlı iş akışında **Settings → Error workflow** olarak bunu seçin.

Bu şablon, [ILMIC](https://ilmic.co.uk) tarafından kendi canlı sistemlerimizde kullanılmaktadır. Kurulumda yardım isterseniz web sitemizden bize ulaşabilirsiniz.
