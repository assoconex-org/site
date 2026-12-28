-- The access rules and constraints of the membership tables.
-- Run with `npx supabase test db`. Everything happens in a transaction, undone at the end.
begin;
select plan(60);

-- ---------------------------------------------------------------------------
-- Helpers (pg_temp: they only exist during this test)
-- ---------------------------------------------------------------------------

-- The smallest valid request (an adult, required fields only), with some fields replaced or added.
create function pg_temp.request(changes jsonb default '{}') returns jsonb
language sql as $$
    select '{
        "first_name": "Camille",
        "last_name": "Exemple",
        "birth_date": "1995-06-01",
        "city": "Lille",
        "email": "camille@exemple.fr",
        "profile": "motivated",
        "requested_status": "conex_member",
        "about": "Je filme les concerts de mes potes.",
        "image_consent_requested": false
    }'::jsonb || changes;
$$;

-- A birth date counted from today, so that these tests stay true next year.
create function pg_temp.born(ago interval) returns jsonb
language sql as $$
    select jsonb_build_object('birth_date', (current_date - ago)::date);
$$;

-- Passes if the database refuses the request with this error code.
create function pg_temp.refuses(changes jsonb, error_code text, description text) returns text
language sql as $$
    select throws_ok(
        format('select public.submit_membership_request(%L)', pg_temp.request(changes)),
        error_code::char(5), null, description
    );
$$;

-- ---------------------------------------------------------------------------
-- A visitor (public key) can do nothing
-- ---------------------------------------------------------------------------

select ok(relrowsecurity, 'RLS is enabled on ' || relname)
from pg_class
where oid in ('public.membership_requests'::regclass, 'public.image_consents'::regclass);

select policies_are('public', 'membership_requests', array[]::name[], 'no policy on membership_requests');
select policies_are('public', 'image_consents', array[]::name[], 'no policy on image_consents');

-- has_table_privilege is true as soon as one right of the list is granted.
select ok(
    not has_table_privilege(role_name, 'public.' || table_name,
        'select, insert, update, delete, truncate, references, trigger'),
    role_name || ' has no right on ' || table_name
)
from unnest(array['anon', 'authenticated']) as role_name,
     unnest(array['membership_requests', 'image_consents']) as table_name;

select ok(
    not has_function_privilege(role_name, 'public.submit_membership_request(jsonb)', 'execute'),
    role_name || ' cannot call submit_membership_request'
)
from unnest(array['anon', 'authenticated']) as role_name;

-- The same, by really trying (42501 = insufficient privilege).
set local role anon;
select throws_ok('select * from public.membership_requests', '42501', null, 'a visitor cannot read requests');
select throws_ok('insert into public.membership_requests default values', '42501', null,
    'a visitor cannot add a request');
select throws_ok('update public.membership_requests set city = ''Paris''', '42501', null,
    'a visitor cannot change a request');
select throws_ok('delete from public.membership_requests', '42501', null, 'a visitor cannot delete a request');
select throws_ok('select * from public.image_consents', '42501', null, 'a visitor cannot read image consents');
select throws_ok('select public.submit_membership_request(''{}'')', '42501', null,
    'a visitor cannot call the function');
reset role;

-- ---------------------------------------------------------------------------
-- The server (secret key) records a request
-- ---------------------------------------------------------------------------

set local role service_role;

create temp table submitted as
select public.submit_membership_request(pg_temp.request('{"first_name": "Minimale"}')) as id;

select is(
    (select id from submitted),
    (select id from public.membership_requests where first_name = 'Minimale'),
    'the function records the request and returns its id'
);

create temp table full_request as
select pg_temp.request('{
    "first_name": "Complète",
    "phone": "06 00 00 00 00",
    "social_links": "@exemple",
    "work_link": "https://exemple.fr",
    "profile": "artist",
    "artist_name": "DJ Exemple",
    "disciplines": ["music", "other"],
    "disciplines_other": "Le cirque",
    "requested_status": "active_member",
    "help_areas": ["events", "other"],
    "help_areas_other": "La cuisine",
    "availability": "weekends",
    "motivation": "Rencontrer du monde.",
    "referral_source": "other",
    "referral_source_other": "Une affiche"
}') as content;
select lives_ok(
    'select public.submit_membership_request(content) from full_request',
    'a request with every field is accepted'
);
select ok(
    (select to_jsonb(saved) @> content
     from public.membership_requests as saved, full_request
     where saved.first_name = 'Complète'),
    'every field is recorded as sent'
);

select public.submit_membership_request(pg_temp.request('{
    "first_name": "Tricheur",
    "state": "accepted",
    "current_status": "active_member",
    "decided_at": "2026-12-15",
    "left_at": "2026-12-15",
    "notified_at": "2026-12-15"
}'));
select ok(
    (select state = 'pending' and current_status is null
        and decided_at is null and left_at is null and notified_at is null
     from public.membership_requests where first_name = 'Tricheur'),
    'a new request is always pending, whatever was sent'
);

-- ---------------------------------------------------------------------------
-- The database refuses inconsistent requests, even if the code let them through
-- (23514 = check violation, 23502 = missing value, 22P02 = value not in the enum)
-- ---------------------------------------------------------------------------

select pg_temp.refuses(changes, error_code, description)
from (values
    ('{"about": null}'::jsonb, '23502', 'about is required'),
    ('{"about": "   "}', '23514', 'about cannot be made of spaces'),
    ('{"profile": "boss"}', '22P02', 'unknown profile'),
    ('{"requested_status": "president"}', '22P02', 'unknown status'),
    ('{"requested_status": "active_member", "availability": "never"}', '22P02', 'unknown availability'),
    ('{"disciplines": ["cuisine"]}', '23514', 'unknown discipline'),
    ('{"requested_status": "active_member", "help_areas": ["cuisine"]}', '23514', 'unknown help area'),
    ('{"referral_source": "television"}', '23514', 'unknown referral source'),
    ('{"artist_name": "DJ Exemple"}', '23514', 'artist name from someone who is not an artist'),
    ('{"help_areas": ["events"]}', '23514', 'help areas from a Conex member'),
    ('{"availability": "weekends"}', '23514', 'availability from a Conex member'),
    ('{"disciplines": ["other"]}', '23514', 'other discipline without details'),
    ('{"disciplines": ["music"], "disciplines_other": "Le cirque"}', '23514', 'details without other discipline'),
    ('{"disciplines_other": "Le cirque"}', '23514', 'details without any discipline'),
    ('{"requested_status": "active_member", "help_areas": ["other"]}', '23514', 'other help area without details'),
    ('{"requested_status": "active_member", "help_areas_other": "La cuisine"}', '23514',
        'details without any help area'),
    ('{"referral_source": "other"}', '23514', 'other referral source without details'),
    ('{"referral_source_other": "Une affiche"}', '23514', 'details without any referral source')
) as refused (changes, error_code, description);

-- One character more than the maximum (same limits as src/lib/membership/schema.ts).
select pg_temp.refuses(
    context || jsonb_build_object(field, repeat('a', max_length + 1)), '23514',
    field || ' is limited to ' || max_length || ' characters'
)
from (values
    ('first_name', 100, '{}'::jsonb),
    ('last_name', 100, '{}'),
    ('city', 100, '{}'),
    ('email', 254, '{}'),
    ('artist_name', 100, '{"profile": "artist"}'),
    ('phone', 30, '{}'),
    ('social_links', 500, '{}'),
    ('work_link', 500, '{}'),
    ('disciplines_other', 200, '{"disciplines": ["other"]}'),
    ('help_areas_other', 200, '{"requested_status": "active_member", "help_areas": ["other"]}'),
    ('referral_source_other', 200, '{"referral_source": "other"}'),
    ('about', 2000, '{}'),
    ('motivation', 2000, '{}')
) as limits (field, max_length, context);

-- ---------------------------------------------------------------------------
-- Image rights
-- ---------------------------------------------------------------------------

select pg_temp.refuses('{"image_consent_requested": true, "parent_email": "parent@exemple.fr"}', '23514',
    'a parent email is refused for an adult');
select pg_temp.refuses(pg_temp.born('12 years') || '{"parent_email": "parent@exemple.fr"}', '23514',
    'a parent email is refused for a minor who does not accept image rights');
select pg_temp.refuses(pg_temp.born('12 years') || '{"image_consent_requested": true}', '23514',
    'a parent email is required for a minor who accepts image rights');

select public.submit_membership_request(pg_temp.request(
    pg_temp.born('18 years') || '{"first_name": "Majeure", "image_consent_requested": true}'));
select public.submit_membership_request(pg_temp.request(
    pg_temp.born('17 years 11 months')
    || '{"first_name": "Mineure", "image_consent_requested": true, "parent_email": "parent@exemple.fr"}'));

create temp view consents as
select request.first_name, consent.signer::text, consent.parent_email, consent.state::text
from public.image_consents as consent
join public.membership_requests as request on request.id = consent.request_id;

select results_eq(
    'select signer, parent_email, state from consents where first_name = ''Majeure''',
    $$values ('member', null::text, 'pending')$$,
    'someone who turns 18 today signs for themselves'
);
select results_eq(
    'select signer, parent_email, state from consents where first_name = ''Mineure''',
    $$values ('parent', 'parent@exemple.fr', 'pending')$$,
    'a parent signs for a minor'
);
select is_empty(
    'select * from consents where first_name = ''Minimale''',
    'no consent to sign when the box is not ticked'
);

-- All or nothing: here the request is valid, but its image consent is not.
select pg_temp.refuses(
    pg_temp.born('12 years') || jsonb_build_object(
        'first_name', 'Moitié', 'image_consent_requested', true, 'parent_email', repeat('a', 255)),
    '23514', 'parent_email is limited to 254 characters');
select is_empty(
    'select * from public.membership_requests where first_name = ''Moitié''',
    'nothing is recorded when the image consent is refused'
);

reset role;

delete from public.membership_requests where first_name = 'Mineure';
select is(
    (select count(*)::int from public.image_consents where parent_email = 'parent@exemple.fr'), 0,
    'deleting a request deletes its image consent'
);

select * from finish();
rollback;
