# KIKO backend upgrade

## Included files
Replace the matching files in `backend/kiko/` with the files in this package:
`models.py`, `admin.py`, `knowledge.py`, `services.py`, `views.py`, `urls.py`,
`apps.py`, and `tests.py`.

Add `google-genai==3.12.0` to your existing `requirements.txt` if it is not already
present. Do not replace your whole requirements file with the one-line addition.

## Apply changes (PowerShell, from backend folder)
```powershell
.\venv\Scripts\Activate.ps1
pip install google-genai==3.12.0
python manage.py makemigrations kiko
python manage.py migrate
python manage.py check
python manage.py test kiko
python manage.py test
```

## API
POST `/api/kiko/chat/`
```json
{"message":"Mixer grinder under 5000"}
```
First anonymous response includes `conversation_id` and `conversation_token`.
For later messages, send both back:
```json
{
  "message":"Which one has higher power?",
  "conversation_id":"<returned-id>",
  "conversation_token":"<returned-token>"
}
```
Store the anonymous token securely in the frontend session. It is a bearer secret.
Authenticated users need only the `conversation_id` and must use the same account.

## Important notes
- Existing `gemini-3.5-flash-lite` model name is preserved from your current code.
- Existing database product/content model fields are preserved.
- Budget filtering applies whenever a budget is detected, not only recommendation queries.
- Conversation history stores customer messages and assistant replies in your database.
  Review your privacy policy/retention requirements before enabling it publicly.
- Rate limits: anonymous 10/hour; authenticated 30/hour. Adjust if required.
- Prompt-injection detection is defense-in-depth, not a guarantee. System prompt and
  retrieved content are also treated as untrusted; never place secrets in prompts.
- If your current project uses a different app config class, retain your existing
  `apps.py` instead of overwriting it.
