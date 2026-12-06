# Delete Letter Setup

The Delete Letter button calls a Supabase function that checks that the
signed-in parent owns the letter. The function deletes the letter and its
associated gift requests in one transaction.

## Supabase deployment

1. Open the group's existing Supabase project and go to **SQL Editor**.
2. Open [202612060002_delete_santa_letter.sql](202612060002_delete_santa_letter.sql).
3. Paste the complete SQL into a new query and click **Run**.
4. On the updated website, sign in and open a fictional letter with gift requests.
5. Click **Delete Letter** and confirm. Check All Letters, Recent Letters,
   the child's details page, and Gift List to verify that the letter and
   its associated gift requests are gone.

If the SQL fails, copy the Supabase error so the team can diagnose it.
