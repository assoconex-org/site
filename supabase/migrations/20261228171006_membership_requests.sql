-- Membership requests and image consents (see site/projet/modele-donnees.md).
-- The site's server is the only one to write here, with the secret key. Visitors have no access at all.
-- The checks repeat the rules of src/lib/membership/schema.ts on purpose: a bug in the code cannot
-- put an inconsistent request in the database.

-- ---------------------------------------------------------------------------
-- Closed lists of values
-- ---------------------------------------------------------------------------

create type public.profile as enum ('artist', 'motivated');
create type public.member_status as enum ('conex_member', 'active_member');
create type public.availability as enum ('weekdays', 'weekends', 'both', 'occasionally');
create type public.request_state as enum ('pending', 'accepted', 'rejected', 'left');
create type public.consent_signer as enum ('member', 'parent');
create type public.consent_state as enum ('pending', 'signed', 'expired');

-- ---------------------------------------------------------------------------
-- One row per membership request
-- ---------------------------------------------------------------------------

create table public.membership_requests (
    id uuid primary key default gen_random_uuid(),

    -- Filled in by the visitor. '\S' = at least one character that is not a space.
    first_name text not null check (first_name ~ '\S' and char_length(first_name) <= 100),
    last_name text not null check (last_name ~ '\S' and char_length(last_name) <= 100),
    email text not null check (email ~ '\S' and char_length(email) <= 254),
    city text not null check (city ~ '\S' and char_length(city) <= 100),
    birth_date date not null,
    phone text check (char_length(phone) <= 30),
    social_links text check (char_length(social_links) <= 500),
    work_link text check (char_length(work_link) <= 500),
    profile public.profile not null,
    artist_name text check (char_length(artist_name) <= 100),
    disciplines text[] check (disciplines <@ array[
        'music', 'dance', 'theatre', 'visual_arts', 'photo_video', 'podcast', 'events', 'other'
    ]),
    disciplines_other text check (char_length(disciplines_other) <= 200),
    requested_status public.member_status not null,
    help_areas text[] check (help_areas <@ array[
        'communication', 'events', 'treasury', 'development', 'legal', 'other'
    ]),
    help_areas_other text check (char_length(help_areas_other) <= 200),
    availability public.availability,
    about text not null check (about ~ '\S' and char_length(about) <= 2000),
    motivation text check (char_length(motivation) <= 2000),
    referral_source text check (referral_source in ('social_media', 'word_of_mouth', 'conex_event', 'other')),
    referral_source_other text check (char_length(referral_source_other) <= 200),
    image_consent_requested boolean not null,

    -- Filled in by the board, never by the form.
    state public.request_state not null default 'pending',
    current_status public.member_status,
    decided_at timestamptz,
    left_at timestamptz,

    -- Filled in by the server.
    created_at timestamptz not null default now(),
    notified_at timestamptz, -- when the board was told by email; empty until then

    -- Rules between fields. A check lets a null result through, hence the coalesce.
    constraint artist_name_only_for_artists
        check (profile = 'artist' or artist_name is null),
    constraint help_only_from_active_members
        check (requested_status = 'active_member' or (help_areas is null and availability is null)),
    constraint disciplines_other_goes_with_other
        check ((disciplines_other is not null) = coalesce('other' = any (disciplines), false)),
    constraint help_areas_other_goes_with_other
        check ((help_areas_other is not null) = coalesce('other' = any (help_areas), false)),
    constraint referral_source_other_goes_with_other
        check ((referral_source_other is not null) = coalesce(referral_source = 'other', false))
);

-- ---------------------------------------------------------------------------
-- The document to sign, only if the image rights box was ticked
-- ---------------------------------------------------------------------------

create table public.image_consents (
    id uuid primary key default gen_random_uuid(),
    request_id uuid not null unique references public.membership_requests (id) on delete cascade,
    signer public.consent_signer not null,
    parent_email text check (char_length(parent_email) <= 254), -- erased after a month without an answer
    state public.consent_state not null default 'pending',
    sent_at timestamptz,
    signed_at timestamptz,

    constraint parent_email_only_if_parent_signs
        check (signer = 'parent' or parent_email is null)
);

-- ---------------------------------------------------------------------------
-- Access: nothing for visitors, the strict minimum for the server
-- ---------------------------------------------------------------------------

-- RLS without any policy: even if a right were granted by mistake, a visitor would see no row.
alter table public.membership_requests enable row level security;
alter table public.image_consents enable row level security;

revoke all on public.membership_requests, public.image_consents from anon, authenticated, service_role;

-- The server records, reads back to notify the board, and marks as notified. It cannot accept or delete.
grant select, insert on public.membership_requests, public.image_consents to service_role;
grant update (notified_at) on public.membership_requests to service_role;

-- ---------------------------------------------------------------------------
-- Recording a request: the request and its image consent, or nothing
-- ---------------------------------------------------------------------------

-- `request` holds the fields of the form. The columns are listed one by one:
-- `state`, `decided_at`, `notified_at`… are ignored, whatever was sent.
-- `id` is optional. If a request already has it, nothing is recorded: the form was sent twice,
-- because the first answer got lost on the way.
create function public.submit_membership_request(request jsonb) returns uuid
language plpgsql
security invoker
set search_path = ''
as $$
declare
    form public.membership_requests := jsonb_populate_record(null::public.membership_requests, request);
    form_parent_email text := request ->> 'parent_email';
    -- Under 18 today in France, same rule as isMinor (src/lib/membership/age.ts). The database is on UTC.
    is_minor boolean := form.birth_date > (now() at time zone 'Europe/Paris')::date - interval '18 years';
    needs_parent boolean := is_minor and form.image_consent_requested;
    new_id uuid;
begin
    insert into public.membership_requests (
        id, first_name, last_name, email, city, birth_date, phone, social_links, work_link,
        profile, artist_name, disciplines, disciplines_other,
        requested_status, help_areas, help_areas_other, availability,
        about, motivation, referral_source, referral_source_other, image_consent_requested
    ) values (
        coalesce(form.id, gen_random_uuid()), form.first_name, form.last_name, form.email, form.city, form.birth_date, form.phone,
        form.social_links, form.work_link,
        form.profile, form.artist_name, form.disciplines, form.disciplines_other,
        form.requested_status, form.help_areas, form.help_areas_other, form.availability,
        form.about, form.motivation, form.referral_source, form.referral_source_other,
        form.image_consent_requested
    )
    on conflict (id) do nothing
    returning id into new_id;

    if new_id is null then
        return form.id;
    end if;

    -- An error here undoes the insert above: the whole function is one transaction.
    if needs_parent <> (form_parent_email is not null) then
        raise exception 'parent_email is expected for a minor who accepts image rights, and only then'
            using errcode = 'check_violation';
    end if;

    if form.image_consent_requested then
        insert into public.image_consents (request_id, signer, parent_email)
        values (
            new_id,
            case when needs_parent then 'parent' else 'member' end::public.consent_signer,
            form_parent_email
        );
    end if;

    return new_id;
end;
$$;

-- Postgres lets everyone call a new function: close it, then open it to the server only.
revoke execute on function public.submit_membership_request(jsonb) from public, anon, authenticated;
grant execute on function public.submit_membership_request(jsonb) to service_role;
