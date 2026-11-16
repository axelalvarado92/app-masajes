
-- ============================================================
-- 008 - ATOMIC PATIENT UPDATE
-- ============================================================

CREATE OR REPLACE FUNCTION public.update_patient(
    p_patient_id UUID,
    p_first_name TEXT,
    p_last_name TEXT,
    p_phone TEXT,
    p_email TEXT,
    p_birth_date DATE,
    p_administrative_notes TEXT,
    p_marketing_consent BOOLEAN
)
RETURNS VOID
LANGUAGE plpgsql
SECURITY INVOKER
SET search_path = ''
AS $$
DECLARE
    v_person_id UUID;
BEGIN
    UPDATE public.people AS pe
    SET
        first_name = p_first_name,
        last_name = p_last_name,
        phone = p_phone,
        email = p_email,
        marketing_consent = COALESCE(p_marketing_consent, FALSE)
    FROM public.patients AS pa
    WHERE
        pa.id = p_patient_id
        AND pe.id = pa.person_id
    RETURNING pe.id INTO v_person_id;

    IF v_person_id IS NULL THEN
        RAISE EXCEPTION 'No se encontró el paciente solicitado.';
    END IF;

    UPDATE public.patients
    SET
        birth_date = p_birth_date,
        administrative_notes = p_administrative_notes
    WHERE id = p_patient_id;
END;
$$;

REVOKE ALL ON FUNCTION public.update_patient(
    UUID, TEXT, TEXT, TEXT, TEXT, DATE, TEXT, BOOLEAN
) FROM PUBLIC;

REVOKE ALL ON FUNCTION public.update_patient(
    UUID, TEXT, TEXT, TEXT, TEXT, DATE, TEXT, BOOLEAN
) FROM anon;

GRANT EXECUTE ON FUNCTION public.update_patient(
    UUID, TEXT, TEXT, TEXT, TEXT, DATE, TEXT, BOOLEAN
) TO authenticated;
