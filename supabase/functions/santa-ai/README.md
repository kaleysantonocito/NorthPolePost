# Deploy Santa AI

Deploy `supabase/functions/santa-ai/index.ts` as the `santa-ai` Edge Function
in the existing Supabase project. Add `GEMINI_API_KEY` under Edge Function
Secrets. The default model is `gemini-3.6-flash`. Set the optional
`GEMINI_MODEL` secret if the project uses a different structured-output model.

The function validates the signed-in user's token with Supabase Auth before
calling Gemini. If the project gateway rejects a valid user token, check the
function's Verify JWT setting. The handler validates the token independently.

Use the website with a fictional child and letter. The parent dashboard should
generate a reply and gift cards with the local Node server stopped. Letters
awaiting processing and the latest results stay in the current browser tab.
