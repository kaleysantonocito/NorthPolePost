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

## Gift List setup for Kaley

1. In the existing Supabase project, open **SQL Editor** and run
   [202612060003_gift_purchase_tracking.sql](202612060003_gift_purchase_tracking.sql)
   once. It adds the purchase field if needed and grants signed-in parents
   permission to view and update purchase status for their own children.
2. For Harry's fictional test letter #11, check whether **gift_requests** has
   rows with `letter_id = 11`. If none exist, check the **santa-ai** Edge
   Function logs for the submission. Confirm the hosted function is deployed
   and has the `GEMINI_API_KEY` secret. If Gemini succeeded, check whether
   the gift insert failed, including the table's existing INSERT policy.
3. Once generation is working, use a new fictional letter with two gifts.
   Check that the gifts appear under the correct child, both retailer links
   search for the gift, and checking/unchecking Purchased survives a refresh.
   Return to the dashboard to check that the progress totals match.

The Gift List displays saved gift requests. This migration does not generate
or backfill gifts for earlier letters.
