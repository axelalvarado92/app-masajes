-- =========================================================
-- APP-MASAJES
-- Migration: integrity_triggers
-- Purpose: enforce cross-table business rules
-- =========================================================


-- =========================================================
-- 1. CARE PROCESS DATE AND STATUS CONSISTENCY
-- =========================================================

ALTER TABLE public.care_processes
    ADD CONSTRAINT care_processes_status_end_date_check
    CHECK (
        (
            status IN ('in_progress', 'paused')
            AND end_date IS NULL
        )
        OR
        (
            status IN ('completed', 'cancelled')
            AND end_date IS NOT NULL
        )
    );


-- =========================================================
-- 2. SESSION - APPOINTMENT CONSISTENCY
-- =========================================================

CREATE OR REPLACE FUNCTION public.validate_session_appointment()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
DECLARE
    v_appointment_person_id UUID;
    v_patient_person_id UUID;
BEGIN
    IF NEW.appointment_id IS NULL THEN
        RETURN NEW;
    END IF;

        SELECT person_id
    INTO v_appointment_person_id
    FROM public.appointments
    WHERE id = NEW.appointment_id
    FOR SHARE;

    IF NOT FOUND THEN
        RAISE EXCEPTION 'Appointment not found.';
    END IF;

    SELECT person_id
    INTO v_patient_person_id
    FROM public.patients
    WHERE id = NEW.patient_id
    FOR SHARE;

    IF NOT FOUND THEN
        RAISE EXCEPTION 'Patient not found.';
    END IF;

    IF v_appointment_person_id IS DISTINCT FROM v_patient_person_id THEN
        RAISE EXCEPTION
            'The session patient does not match the appointment person.';
    END IF;

    RETURN NEW;
END;
$$;


CREATE TRIGGER sessions_validate_appointment
BEFORE INSERT OR UPDATE OF appointment_id, patient_id
ON public.sessions
FOR EACH ROW
EXECUTE FUNCTION public.validate_session_appointment();


-- Prevent changing an appointment person when an existing
-- session would become inconsistent.

CREATE OR REPLACE FUNCTION public.validate_appointment_person_change()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
DECLARE
    v_session_person_id UUID;
BEGIN
    IF NEW.person_id IS NOT DISTINCT FROM OLD.person_id THEN
        RETURN NEW;
    END IF;

    SELECT p.person_id
    INTO v_session_person_id
    FROM public.sessions s
    JOIN public.patients p ON p.id = s.patient_id
    WHERE s.appointment_id = OLD.id;

    IF FOUND AND v_session_person_id IS DISTINCT FROM NEW.person_id THEN
        RAISE EXCEPTION
            'Cannot change appointment person because an associated session belongs to another person.';
    END IF;

    RETURN NEW;
END;
$$;


CREATE TRIGGER appointments_validate_person_change
BEFORE UPDATE OF person_id
ON public.appointments
FOR EACH ROW
EXECUTE FUNCTION public.validate_appointment_person_change();


-- =========================================================
-- 3. CARE PROCESS STATE TRANSITIONS
-- =========================================================

CREATE OR REPLACE FUNCTION public.validate_care_process_transition()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
BEGIN
    IF TG_OP = 'INSERT' THEN
        IF NEW.status <> 'in_progress' THEN
            RAISE EXCEPTION
                'A new care process must start in progress.';
        END IF;

        RETURN NEW;
    END IF;

    IF NEW.status IS DISTINCT FROM OLD.status THEN
        IF NOT (
            (OLD.status = 'in_progress'
                AND NEW.status IN ('paused', 'completed', 'cancelled'))
            OR
            (OLD.status = 'paused'
                AND NEW.status IN ('in_progress', 'completed', 'cancelled'))
            OR
            (OLD.status IN ('completed', 'cancelled')
                AND NEW.status = 'in_progress')
        ) THEN
            RAISE EXCEPTION
                'Invalid care process status transition: % -> %.',
                OLD.status,
                NEW.status;
        END IF;

        IF NEW.status IN ('in_progress', 'paused') THEN
            NEW.end_date := NULL;
        ELSIF NEW.status IN ('completed', 'cancelled') THEN
            NEW.end_date := COALESCE(NEW.end_date, CURRENT_DATE);
        END IF;
    END IF;

    RETURN NEW;
END;
$$;


CREATE TRIGGER care_processes_validate_transition
BEFORE INSERT OR UPDATE OF status, start_date, end_date
ON public.care_processes
FOR EACH ROW
EXECUTE FUNCTION public.validate_care_process_transition();


-- =========================================================
-- 4. SESSION - CARE PROCESS ASSOCIATION
-- =========================================================

CREATE OR REPLACE FUNCTION public.validate_session_process()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
DECLARE
    v_process_status TEXT;
BEGIN
    -- Serialize association attempts with process state changes.
    SELECT status
    INTO v_process_status
    FROM public.care_processes
    WHERE id = NEW.care_process_id
    FOR SHARE;

    IF NOT FOUND THEN
        RAISE EXCEPTION 'Care process not found.';
    END IF;

    IF v_process_status IN ('completed', 'cancelled') THEN
        RAISE EXCEPTION
            'Cannot associate a new session with a closed care process.';
    END IF;

    RETURN NEW;
END;
$$;


CREATE TRIGGER session_care_processes_validate
BEFORE INSERT OR UPDATE OF care_process_id, session_id, patient_id
ON public.session_care_processes
FOR EACH ROW
EXECUTE FUNCTION public.validate_session_process();


-- =========================================================
-- 5. ACTIVE TREATMENTS VALIDATION
-- =========================================================

CREATE OR REPLACE FUNCTION public.validate_active_treatment()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
DECLARE
    v_is_active BOOLEAN;
BEGIN
    SELECT is_active
    INTO v_is_active
    FROM public.treatments
    WHERE id = NEW.treatment_id
    FOR SHARE;

    IF NOT FOUND OR NOT v_is_active THEN
        RAISE EXCEPTION
            'Inactive or nonexistent treatments cannot be assigned to new sessions.';
    END IF;

    RETURN NEW;
END;
$$;


CREATE TRIGGER session_treatments_validate_active
BEFORE INSERT OR UPDATE OF treatment_id, session_id
ON public.session_treatments
FOR EACH ROW
EXECUTE FUNCTION public.validate_active_treatment();


-- =========================================================
-- 6. ACTIVE BODY AREAS VALIDATION
-- =========================================================

CREATE OR REPLACE FUNCTION public.validate_active_body_area()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
DECLARE
    v_is_active BOOLEAN;
BEGIN
    SELECT is_active
    INTO v_is_active
    FROM public.body_areas
    WHERE id = NEW.body_area_id
    FOR SHARE;

    IF NOT FOUND OR NOT v_is_active THEN
        RAISE EXCEPTION
            'Inactive or nonexistent body areas cannot be assigned to new sessions.';
    END IF;

    RETURN NEW;
END;
$$;


CREATE TRIGGER session_body_areas_validate_active
BEFORE INSERT OR UPDATE OF body_area_id, session_id
ON public.session_body_areas
FOR EACH ROW
EXECUTE FUNCTION public.validate_active_body_area();

