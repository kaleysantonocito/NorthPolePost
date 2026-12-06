create or replace function public.delete_santa_letter(target_letter_id text)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
    owned_letter public.santa_letters%rowtype;
begin
    select letter.* into owned_letter
    from public.santa_letters as letter
    join public.children as child on child.child_id = letter.child_id
    where letter.letter_id::text = target_letter_id
      and child.parent_id = (select auth.uid())
    for update of letter, child;

    if not found then
        raise exception 'Letter not found or access denied.'
            using errcode = '42501';
    end if;

    delete from public.gift_requests
    where letter_id = owned_letter.letter_id
      and child_id = owned_letter.child_id;

    delete from public.santa_letters
    where letter_id = owned_letter.letter_id;
end;
$$;

revoke all on function public.delete_santa_letter(text) from public, anon;
grant execute on function public.delete_santa_letter(text) to authenticated;
