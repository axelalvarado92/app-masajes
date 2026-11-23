-- =========================================================
-- 009: SESSION FUNCTIONS
-- =========================================================

-- ---------------------------------------------------------
-- 1. Create session
-- ---------------------------------------------------------
-- Creates a session and its optional associations atomically.
-- Appointment and event associations remain NULL for now.

CREATE OR REPLACE FUNCTION public.create_session(
    p_patient_id UUID,
    p_session_date TIMESTAMPTZ,
    p_duration_minutes INTEGER,
    p_notes TEXT DEFAULT NULL,
    p_treatment_ids UUID[] DEFAULT '{}'::UUID[],
    p_body_area_ids UUID[] DEFAULT '{}'::UUID[],
    p_care_process_ids UUID[] DEFAULT '{}'::UUID[]
)
RETURNS UUID
LANGUAGE plpgsql
SECURITY INVOKER
SET search_path = public, pg_temp
AS $$
DECLARE
    v_session_id UUID;
BEGIN
    IF p_patient_id IS NULL THEN
        RAISE EXCEPTION 'Patient is required.';
    END IF;

    IF p_session_date IS NULL THEN
        RAISE EXCEPTION 'Session date is required.';
    END IF;

    IF p_duration_minutes IS NULL OR p_duration_minutes <= 0 THEN
        RAISE EXCEPTION 'Session duration must be greater than zero.';
    END IF;

    INSERT INTO public.sessions (
        patient_id,
        session_date,
        duration_minutes,
        notes
    )
    VALUES (
        p_patient_id,
        p_session_date,
        p_duration_minutes,
        NULLIF(BTRIM(p_notes), '')
    )
    RETURNING id INTO v_session_id;

    INSERT INTO public.session_treatments (
        session_id,
        treatment_id
    )
    SELECT
        v_session_id,
        items.id
    FROM (
        SELECT DISTINCT id
        FROM unnest(
            COALESCE(p_treatment_ids, '{}'::UUID[])
        ) AS values_list(id)
    ) AS items;

    INSERT INTO public.session_body_areas (
        session_id,
        body_area_id
    )
    SELECT
        v_session_id,
        items.id
    FROM (
        SELECT DISTINCT id
        FROM unnest(
            COALESCE(p_body_area_ids, '{}'::UUID[])
        ) AS values_list(id)
    ) AS items;

    INSERT INTO public.session_care_processes (
        session_id,
        care_process_id,
        patient_id
    )
    SELECT
        v_session_id,
        items.id,
        p_patient_id
    FROM (
        SELECT DISTINCT id
        FROM unnest(
            COALESCE(p_care_process_ids, '{}'::UUID[])
        ) AS values_list(id)
    ) AS items;

    RETURN v_session_id;
END;
$$;


-- ---------------------------------------------------------
-- 2. Update session
-- ---------------------------------------------------------
-- Updates session data and synchronizes associations.
-- Existing associations are preserved when their IDs remain
-- in the submitted arrays. Only differences are inserted
-- or deleted, avoiding unnecessary trigger executions.

CREATE OR REPLACE FUNCTION public.update_session(
    p_session_id UUID,
    p_session_date TIMESTAMPTZ,
    p_duration_minutes INTEGER,
    p_notes TEXT DEFAULT NULL,
    p_treatment_ids UUID[] DEFAULT '{}'::UUID[],
    p_body_area_ids UUID[] DEFAULT '{}'::UUID[],
    p_care_process_ids UUID[] DEFAULT '{}'::UUID[]
)
RETURNS UUID
LANGUAGE plpgsql
SECURITY INVOKER
SET search_path = public, pg_temp
AS $$
DECLARE
    v_patient_id UUID;
    v_session_id UUID;
    v_treatment_ids UUID[];
    v_body_area_ids UUID[];
    v_care_process_ids UUID[];
BEGIN
    IF p_session_id IS NULL THEN
        RAISE EXCEPTION 'Session ID is required.';
    END IF;

    IF p_session_date IS NULL THEN
        RAISE EXCEPTION 'Session date is required.';
    END IF;

    IF p_duration_minutes IS NULL OR p_duration_minutes <= 0 THEN
        RAISE EXCEPTION 'Session duration must be greater than zero.';
    END IF;

    v_treatment_ids := COALESCE(
        p_treatment_ids,
        '{}'::UUID[]
    );

    v_body_area_ids := COALESCE(
        p_body_area_ids,
        '{}'::UUID[]
    );

    v_care_process_ids := COALESCE(
        p_care_process_ids,
        '{}'::UUID[]
    );

    UPDATE public.sessions
    SET
        session_date = p_session_date,
        duration_minutes = p_duration_minutes,
        notes = NULLIF(BTRIM(p_notes), '')
    WHERE id = p_session_id
    RETURNING id, patient_id
    INTO v_session_id, v_patient_id;

    IF NOT FOUND THEN
        RAISE EXCEPTION 'Session % does not exist.', p_session_id;
    END IF;

    -- Treatments: remove only associations no longer selected.
    DELETE FROM public.session_treatments
    WHERE session_id = v_session_id
      AND NOT (treatment_id = ANY(v_treatment_ids));

    -- Insert only new associations.
    INSERT INTO public.session_treatments (
        session_id,
        treatment_id
    )
    SELECT
        v_session_id,
        items.id
    FROM (
        SELECT DISTINCT id
        FROM unnest(v_treatment_ids) AS values_list(id)
    ) AS items
    WHERE NOT EXISTS (
        SELECT 1
        FROM public.session_treatments existing
        WHERE existing.session_id = v_session_id
          AND existing.treatment_id = items.id
    );

    -- Body areas: remove only associations no longer selected.
    DELETE FROM public.session_body_areas
    WHERE session_id = v_session_id
      AND NOT (body_area_id = ANY(v_body_area_ids));

    INSERT INTO public.session_body_areas (
        session_id,
        body_area_id
    )
    SELECT
        v_session_id,
        items.id
    FROM (
        SELECT DISTINCT id
        FROM unnest(v_body_area_ids) AS values_list(id)
    ) AS items
    WHERE NOT EXISTS (
        SELECT 1
        FROM public.session_body_areas existing
        WHERE existing.session_id = v_session_id
          AND existing.body_area_id = items.id
    );

    -- Care processes: preserve unchanged associations.
    DELETE FROM public.session_care_processes
    WHERE session_id = v_session_id
      AND NOT (care_process_id = ANY(v_care_process_ids));

    INSERT INTO public.session_care_processes (
        session_id,
        care_process_id,
        patient_id
    )
    SELECT
        v_session_id,
        items.id,
        v_patient_id
    FROM (
        SELECT DISTINCT id
        FROM unnest(v_care_process_ids) AS values_list(id)
    ) AS items
    WHERE NOT EXISTS (
        SELECT 1
        FROM public.session_care_processes existing
        WHERE existing.session_id = v_session_id
          AND existing.care_process_id = items.id
    );

    RETURN v_session_id;
END;
$$;


-- ---------------------------------------------------------
-- 3. Function privileges
-- ---------------------------------------------------------

REVOKE ALL ON FUNCTION public.create_session(
    UUID,
    TIMESTAMPTZ,
    INTEGER,
    TEXT,
    UUID[],
    UUID[],
    UUID[]
) FROM PUBLIC;

REVOKE ALL ON FUNCTION public.update_session(
    UUID,
    TIMESTAMPTZ,
    INTEGER,
    TEXT,
    UUID[],
    UUID[],
    UUID[]
) FROM PUBLIC;

REVOKE ALL ON FUNCTION public.create_session(
    UUID,
    TIMESTAMPTZ,
    INTEGER,
    TEXT,
    UUID[],
    UUID[],
    UUID[]
) FROM anon;

REVOKE ALL ON FUNCTION public.update_session(
    UUID,
    TIMESTAMPTZ,
    INTEGER,
    TEXT,
    UUID[],
    UUID[],
    UUID[]
) FROM anon;

GRANT EXECUTE ON FUNCTION public.create_session(
    UUID,
    TIMESTAMPTZ,
    INTEGER,
    TEXT,
    UUID[],
    UUID[],
    UUID[]
) TO authenticated;

GRANT EXECUTE ON FUNCTION public.update_session(
    UUID,
    TIMESTAMPTZ,
    INTEGER,
    TEXT,
    UUID[],
    UUID[],
    UUID[]
) TO authenticated;


-- =========================================================
-- END OF MIGRATION 009
-- =========================================================
