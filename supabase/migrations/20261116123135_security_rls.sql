
-- ============================================================
-- 006 - SECURITY AND ROW LEVEL SECURITY
-- ============================================================

-- ------------------------------------------------------------
-- 1. ADMIN CHECK
-- ------------------------------------------------------------

CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = ''
AS $$
    SELECT COALESCE(
        (auth.jwt() -> 'app_metadata' ->> 'role') = 'admin',
        FALSE
    );
$$;

REVOKE ALL ON FUNCTION public.is_admin() FROM PUBLIC;
REVOKE ALL ON FUNCTION public.is_admin() FROM anon;
GRANT EXECUTE ON FUNCTION public.is_admin() TO authenticated;


-- ------------------------------------------------------------
-- 2. TABLE PRIVILEGES
-- ------------------------------------------------------------

-- Remove existing privileges from the client-facing roles.
REVOKE ALL PRIVILEGES ON ALL TABLES IN SCHEMA public
FROM anon, authenticated;

-- Authenticated users can access data at the SQL privilege level.
-- RLS will restrict these operations to administrators.
GRANT SELECT, INSERT, UPDATE
ON ALL TABLES IN SCHEMA public
TO authenticated;

-- Anonymous users receive no table privileges.
-- No DELETE privilege is granted globally.


-- ------------------------------------------------------------
-- 3. ENABLE RLS ON ALL APPLICATION TABLES
-- ------------------------------------------------------------

DO $$
DECLARE
    v_table TEXT;
BEGIN
    FOREACH v_table IN ARRAY ARRAY[
        'people',
        'patients',
        'appointments',
        'sessions',
        'care_processes',
        'events',
        'event_contacts',
        'treatments',
        'body_areas',
        'session_treatments',
        'session_body_areas',
        'session_care_processes',
        'appointment_reschedules'
    ]
    LOOP
        EXECUTE format(
            'ALTER TABLE public.%I ENABLE ROW LEVEL SECURITY',
            v_table
        );
    END LOOP;
END;
$$;


-- ------------------------------------------------------------
-- 4. ADMIN POLICIES: SELECT, INSERT AND UPDATE
-- ------------------------------------------------------------

DO $$
DECLARE
    v_table TEXT;
BEGIN
    FOREACH v_table IN ARRAY ARRAY[
        'people',
        'patients',
        'appointments',
        'sessions',
        'care_processes',
        'events',
        'event_contacts',
        'treatments',
        'body_areas',
        'session_treatments',
        'session_body_areas',
        'session_care_processes',
        'appointment_reschedules'
    ]
    LOOP
        EXECUTE format(
            'CREATE POLICY admin_select ON public.%I
             FOR SELECT TO authenticated
             USING (public.is_admin())',
            v_table
        );

        EXECUTE format(
            'CREATE POLICY admin_insert ON public.%I
             FOR INSERT TO authenticated
             WITH CHECK (public.is_admin())',
            v_table
        );

        EXECUTE format(
            'CREATE POLICY admin_update ON public.%I
             FOR UPDATE TO authenticated
             USING (public.is_admin())
             WITH CHECK (public.is_admin())',
            v_table
        );
    END LOOP;
END;
$$;


-- ------------------------------------------------------------
-- 5. SELECTIVE DELETE PRIVILEGES
-- ------------------------------------------------------------

-- Session associations can be removed.
GRANT DELETE ON TABLE
    public.session_treatments,
    public.session_body_areas,
    public.session_care_processes
TO authenticated;

CREATE POLICY admin_delete ON public.session_treatments
FOR DELETE TO authenticated
USING (public.is_admin());

CREATE POLICY admin_delete ON public.session_body_areas
FOR DELETE TO authenticated
USING (public.is_admin());

CREATE POLICY admin_delete ON public.session_care_processes
FOR DELETE TO authenticated
USING (public.is_admin());


-- Event contacts can only be deleted if no patient
-- references the contact as their acquisition source.
GRANT DELETE ON TABLE public.event_contacts TO authenticated;

CREATE POLICY admin_delete ON public.event_contacts
FOR DELETE TO authenticated
USING (
    public.is_admin()
    AND NOT EXISTS (
        SELECT 1
        FROM public.patients p
        WHERE p.source_event_contact_id = event_contacts.id
    )
);


-- ------------------------------------------------------------
-- 6. RPC EXECUTION PRIVILEGES
-- ------------------------------------------------------------

-- Remove default PUBLIC execution privileges.
REVOKE ALL ON FUNCTION public.complete_appointment(UUID)
FROM PUBLIC;

REVOKE ALL ON FUNCTION public.reschedule_appointment(UUID, TIMESTAMPTZ)
FROM PUBLIC;

REVOKE ALL ON FUNCTION public.complete_appointment(UUID)
FROM anon;

REVOKE ALL ON FUNCTION public.reschedule_appointment(UUID, TIMESTAMPTZ)
FROM anon;

-- Only authenticated users can execute these operations.
-- The functions remain SECURITY INVOKER and therefore respect
-- the caller's SQL privileges and RLS policies.
GRANT EXECUTE ON FUNCTION public.complete_appointment(UUID)
TO authenticated;

GRANT EXECUTE ON FUNCTION public.reschedule_appointment(UUID, TIMESTAMPTZ)
TO authenticated;


-- ============================================================
-- END OF MIGRATION 006
-- ============================================================
