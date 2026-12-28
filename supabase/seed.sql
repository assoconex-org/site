-- Made-up requests, to have something to look at in the local Studio (http://127.0.0.1:54323).
-- Added by `npx supabase db reset`, after the migrations. Never sent to the online databases.
-- They go through the same function as the site, so they follow the same rules.

-- An adult artist who accepts image rights: they sign for themselves.
select public.submit_membership_request('{
    "first_name": "Alice",
    "last_name": "Fausse-Artiste",
    "birth_date": "1998-04-12",
    "city": "Lille",
    "email": "alice@example.com",
    "work_link": "https://example.com/alice",
    "profile": "artist",
    "artist_name": "DJ Fictive",
    "disciplines": ["music", "other"],
    "disciplines_other": "Le cirque",
    "requested_status": "conex_member",
    "about": "Fausse demande : je mixe depuis 3 ans.",
    "referral_source": "conex_event",
    "image_consent_requested": true
}');

-- A 12-year-old who accepts image rights: a parent signs. Age counted from today, so it stays true.
select public.submit_membership_request('{
    "first_name": "Basile",
    "last_name": "Faux-Mineur",
    "city": "Roubaix",
    "email": "basile@example.com",
    "parent_email": "parent-de-basile@example.com",
    "profile": "motivated",
    "requested_status": "conex_member",
    "about": "Fausse demande : je veux apprendre la vidéo.",
    "image_consent_requested": true
}'::jsonb || jsonb_build_object('birth_date', (current_date - interval '12 years')::date));

-- An active member, without image rights: nothing to sign.
select public.submit_membership_request('{
    "first_name": "Chloé",
    "last_name": "Fausse-Active",
    "birth_date": "1990-11-02",
    "city": "Croix",
    "email": "chloe@example.com",
    "phone": "06 00 00 00 00",
    "profile": "motivated",
    "requested_status": "active_member",
    "help_areas": ["communication", "events"],
    "availability": "weekends",
    "about": "Fausse demande : j''organise des soirées.",
    "motivation": "Donner un coup de main.",
    "referral_source": "other",
    "referral_source_other": "Une affiche",
    "image_consent_requested": false
}');
