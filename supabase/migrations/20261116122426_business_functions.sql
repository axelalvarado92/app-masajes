
-- =========================================================
-- 005: BUSINESS FUNCTIONS
-- =========================================================

-- ---------------------------------------------------------
-- 1. Complete appointment
-- ---------------------------------------------------------
-- Completes a confirmed appointment:
--   - Creates or reuses the patient's record.
--   - Creates the corresponding session.
--   - Updates the appointment status.
--
-- Returns the ID of the newly created session.
-- All operations execute atomically.

CREATE OR REPLACE FUNCTION public.complete_appointment(
    p_appointment_id UUID
)
RETURNS UUID
LANGUAGE plpgsql
SECURITY INVOKER
SET search_path = public, pg_temp
AS $$
DECLARE
    v_person_id UUID;
    v_patient_id UUID;
    v_appointment_date TIMESTAMPTZ;
    v_duration_minutes INTEGER;
    v_status TEXT;
    v_session_id UUID;
BEGIN
    -- Lock the appointment to prevent concurrent completion.
    SELECT
        person_id,
        appointment_date,
        duration_minutes,
        status
    INTO
        v_person_id,
        v_appointment_date,
        v_duration_minutes,
        v_status
    FROM public.appointments
    WHERE id = p_appointment_id
    FOR UPDATE;

    IF NOT FOUND THEN
        RAISE EXCEPTION 'Appointment % does not exist',
            p_appointment_id;
    END IF;

    IF v_status <> 'confirmed' THEN
        RAISE EXCEPTION
            'Only confirmed appointments can be completed. Current status: %',
            v_status;
    END IF;

    -- Create the patient record if it does not exist.
    -- ON CONFLICT handles concurrent creation for the same person.
    INSERT INTO public.patients (
        person_id,
        acquisition_source
    )
    VALUES (
        v_person_id,
        'unknown'
    )
    ON CONFLICT (person_id) DO NOTHING;

    -- Retrieve the existing or newly created patient.
    SELECT id
    INTO v_patient_id
    FROM public.patients
    WHERE person_id = v_person_id
    FOR UPDATE;

    IF NOT FOUND THEN
        RAISE EXCEPTION
            'Could not retrieve patient for person %',
            v_person_id;
    END IF;

    -- Create the session using the appointment data.
    INSERT INTO public.sessions (
        patient_id,
        appointment_id,
        session_date,
        duration_minutes
    )
    VALUES (
        v_patient_id,
        p_appointment_id,
        v_appointment_date,
        v_duration_minutes
    )
    RETURNING id INTO v_session_id;

    -- Mark the appointment as completed.
    UPDATE public.appointments
    SET status = 'completed'
    WHERE id = p_appointment_id;

    RETURN v_session_id;
END;
$$;


-- ---------------------------------------------------------
-- 2. Reschedule appointment
-- ---------------------------------------------------------
-- Reschedules a confirmed appointment:
--   - Locks the appointment.
--   - Rejects appointments that are not confirmed.
--   - Updates the date only if it actually changed.
--   - Records the previous and new dates in the history.
--
-- Returns TRUE if the date changed.
-- Returns FALSE if the requested date is identical.

CREATE OR REPLACE FUNCTION public.reschedule_appointment(
    p_appointment_id UUID,
    p_new_appointment_date TIMESTAMPTZ
)
RETURNS BOOLEAN
LANGUAGE plpgsql
SECURITY INVOKER
SET search_path = public, pg_temp
AS $$
DECLARE
    v_previous_date TIMESTAMPTZ;
    v_status TEXT;
BEGIN
    IF p_new_appointment_date IS NULL THEN
        RAISE EXCEPTION
            'New appointment date cannot be NULL';
    END IF;

    -- Lock the appointment to serialize concurrent changes.
    SELECT
        appointment_date,
        status
    INTO
        v_previous_date,
        v_status
    FROM public.appointments
    WHERE id = p_appointment_id
    FOR UPDATE;

    IF NOT FOUND THEN
        RAISE EXCEPTION 'Appointment % does not exist',
            p_appointment_id;
    END IF;

    IF v_status <> 'confirmed' THEN
        RAISE EXCEPTION
            'Only confirmed appointments can be rescheduled. Current status: %',
            v_status;
    END IF;

    -- No change: do not update or create history.
    IF v_previous_date = p_new_appointment_date THEN
        RETURN FALSE;
    END IF;

    -- Update the appointment date.
    UPDATE public.appointments
    SET appointment_date = p_new_appointment_date
    WHERE id = p_appointment_id;

    -- Record the date change.
    INSERT INTO public.appointment_reschedules (
        appointment_id,
        previous_appointment_date,
        new_appointment_date
    )
    VALUES (
        p_appointment_id,
        v_previous_date,
        p_new_appointment_date
    );

    RETURN TRUE;
END;
$$;
