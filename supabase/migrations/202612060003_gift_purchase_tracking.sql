alter table public.gift_requests
    add column if not exists purchased boolean not null default false;

alter table public.gift_requests enable row level security;
grant select on public.gift_requests to authenticated;
grant update (purchased) on public.gift_requests to authenticated;

create policy "Parents can view their children's gift requests"
    on public.gift_requests for select to authenticated
    using (
        exists (
            select 1 from public.children as child
            where child.child_id = gift_requests.child_id
              and child.parent_id = (select auth.uid())
        )
    );

create policy "Parents can update their children's gift requests"
    on public.gift_requests for update to authenticated
    using (
        exists (
            select 1 from public.children as child
            where child.child_id = gift_requests.child_id
              and child.parent_id = (select auth.uid())
        )
    )
    with check (
        exists (
            select 1 from public.children as child
            where child.child_id = gift_requests.child_id
              and child.parent_id = (select auth.uid())
        )
    );

grant insert (letter_id, child_id, gift_name) on public.gift_requests to authenticated;

create policy "Parents can save gifts for their children's letters"
    on public.gift_requests for insert to authenticated
    with check (
        exists (
            select 1
            from public.children as child
            join public.santa_letters as letter on letter.child_id = child.child_id
            where child.child_id = gift_requests.child_id
              and letter.letter_id = gift_requests.letter_id
              and child.parent_id = (select auth.uid())
        )
    );
