
-- ============================================================
-- 007 - ATOMIC PATIENT CREATION
-- ============================================================

CREATE OR REPLACE FUNCTION public.create_patient(
    p_first_name TEXT,
    p_last_name TEXT,
    p_phone TEXT,
    p_email TEXT,
    p_birth_date DATE,
    p_administrative_notes TEXT,
    p_acquisition_source TEXT,
    p_acquisition_source_detail TEXT,
    p_marketing_consent BOOLEAN
)
RETURNS TABLE (
    person_id UUID,
    patient_id UUID
)
LANGUAGE plpgsql
SECURITY INVOKER
SET search_path = ''
AS $$
DECLARE
    v_person_id UUID;
    v_patient_id UUID;
BEGIN
    INSERT INTO public.people (
        first_name,
        last_name,
        phone,
        email,
        marketing_consent
    )
    VALUES (
        p_first_name,
        p_last_name,
        p_phone,
        p_email,
        COALESCE(p_marketing_consent, FALSE)
    )
    RETURNING id INTO v_person_id;

    INSERT INTO public.patients (
        person_id,
        birth_date,
        administrative_notes,
        acquisition_source,
        acquisition_source_detail
    )
    VALUES (
        v_person_id,
        p_birth_date,
        p_administrative_notes,
        p_acquisition_source,
        p_acquisition_source_detail
    )
    RETURNING id INTO v_patient_id;

    RETURN QUERY
    SELECT v_person_id, v_patient_id;
END;
$$;

REVOKE ALL ON FUNCTION public.create_patient(
    TEXT, TEXT, TEXT, TEXT, DATE, TEXT, TEXT, TEXT, BOOLEAN
) FROM PUBLIC;

REVOKE ALL ON FUNCTION public.create_patient(
    TEXT, TEXT, TEXT, TEXT, DATE, TEXT, TEXT, TEXT, BOOLEAN
) FROM anon;

GRANT EXECUTE ON FUNCTION public.create_patient(
    TEXT, TEXT, TEXT, TEXT, DATE, TEXT, TEXT, TEXT, BOOLEAN
) TO authenticated;
