-- Records the manually applied database changes. Apply to existing
-- GESTAGE schema only; this is not an initial schema migration.
BEGIN;

REVOKE TRUNCATE, TRIGGER, REFERENCES
ON TABLE public.presentations FROM authenticated;

CREATE TABLE IF NOT EXISTS public.session_join_attempts (
    user_id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
    window_started_at timestamptz NOT NULL,
    attempts integer NOT NULL CHECK (attempts >= 1)
);
ALTER TABLE public.session_join_attempts ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON TABLE public.session_join_attempts FROM PUBLIC, anon, authenticated;

CREATE OR REPLACE FUNCTION public.join_session(p_join_code text)
RETURNS public.presentation_sessions
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO ''
AS $function$
DECLARE
    v_session public.presentation_sessions;
    v_user_id uuid := auth.uid();
    v_attempts integer;
    v_now timestamptz;
BEGIN
    IF v_user_id IS NULL THEN
        RAISE EXCEPTION 'Authentication required';
    END IF;

    PERFORM pg_advisory_xact_lock(
        hashtextextended('session_join:' || v_user_id::text, 0)
    );

    v_now := clock_timestamp();

    INSERT INTO public.session_join_attempts AS a (
        user_id, window_started_at, attempts
    ) VALUES (v_user_id, v_now, 1)
    ON CONFLICT (user_id) DO UPDATE SET
        attempts = CASE
            WHEN a.window_started_at <= v_now - interval '60 seconds'
            THEN 1 ELSE least(a.attempts + 1, 11)
        END,
        window_started_at = CASE
            WHEN a.window_started_at <= v_now - interval '60 seconds'
            THEN v_now ELSE a.window_started_at
        END
    RETURNING attempts INTO v_attempts;

    -- Returning NULL rather than raising keeps failed attempts committed.
    IF v_attempts > 10 THEN RETURN NULL; END IF;
    IF p_join_code IS NULL OR p_join_code !~ '^[0-9]{6}$'
    THEN RETURN NULL; END IF;

    SELECT * INTO v_session
    FROM public.presentation_sessions
    WHERE join_code = p_join_code AND status = 'live';

    IF NOT FOUND THEN RETURN NULL; END IF;

    INSERT INTO public.session_participants (session_id, user_id)
    VALUES (v_session.id, v_user_id)
    ON CONFLICT (session_id, user_id)
    DO UPDATE SET last_seen_at = now();

    RETURN v_session;
END;
$function$;

REVOKE ALL ON FUNCTION public.join_session(text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.join_session(text) TO authenticated;

COMMIT;
