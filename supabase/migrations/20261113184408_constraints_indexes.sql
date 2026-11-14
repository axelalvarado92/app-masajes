-- =========================================================
-- APP-MASAJES
-- Migration: constraints_indexes
-- Purpose: add business constraints and query indexes
-- =========================================================


-- =========================================================
-- 1. PEOPLE
-- =========================================================

-- Email único, ignorando mayúsculas y espacios exteriores.
CREATE UNIQUE INDEX people_email_normalized_uidx
    ON public.people (lower(btrim(email)))
    WHERE email IS NOT NULL AND btrim(email) <> '';

-- Teléfono único, ignorando separadores habituales.
CREATE UNIQUE INDEX people_phone_normalized_uidx
    ON public.people (regexp_replace(phone, '[^0-9+]', '', 'g'))
    WHERE phone IS NOT NULL AND btrim(phone) <> '';


-- =========================================================
-- 2. TREATMENTS
-- =========================================================

ALTER TABLE public.treatments
    ADD CONSTRAINT treatments_category_check
    CHECK (category IN (
        'sports_massage',
        'decontracting',
        'injuries',
        'wellness_relaxation'
    ));

CREATE UNIQUE INDEX treatments_name_normalized_uidx
    ON public.treatments (lower(btrim(name)));

CREATE INDEX treatments_category_active_idx
    ON public.treatments (category, is_active);


-- =========================================================
-- 3. BODY AREAS
-- =========================================================

ALTER TABLE public.body_areas
    ADD CONSTRAINT body_areas_area_group_check
    CHECK (area_group IN (
        'head_neck',
        'back_torso',
        'upper_limbs',
        'lower_limbs'
    ));

CREATE UNIQUE INDEX body_areas_name_normalized_uidx
    ON public.body_areas (lower(btrim(name)));

CREATE INDEX body_areas_group_active_idx
    ON public.body_areas (area_group, is_active);


-- =========================================================
-- 4. EVENTS
-- =========================================================

ALTER TABLE public.events
    ADD CONSTRAINT events_status_check
    CHECK (status IN ('planned', 'completed', 'cancelled'));

ALTER TABLE public.events
    ADD CONSTRAINT events_time_range_check
    CHECK (
        start_time IS NULL
        OR end_time IS NULL
        OR end_time > start_time
    );

CREATE INDEX events_date_status_idx
    ON public.events (event_date, status);


-- =========================================================
-- 5. PATIENTS
-- =========================================================

ALTER TABLE public.patients
    ADD CONSTRAINT patients_acquisition_source_check
    CHECK (acquisition_source IN (
        'event',
        'referral',
        'social_media',
        'web_search',
        'other',
        'unknown'
    ));

ALTER TABLE public.patients
    ADD CONSTRAINT patients_event_source_check
    CHECK (
        acquisition_source <> 'event'
        OR source_event_contact_id IS NOT NULL
    );

ALTER TABLE public.patients
    ADD CONSTRAINT patients_id_person_id_key
    UNIQUE (id, person_id);

CREATE INDEX patients_acquisition_source_idx
    ON public.patients (acquisition_source);


-- =========================================================
-- 6. APPOINTMENTS
-- =========================================================

ALTER TABLE public.appointments
    ADD CONSTRAINT appointments_duration_check
    CHECK (duration_minutes > 0);

ALTER TABLE public.appointments
    ADD CONSTRAINT appointments_status_check
    CHECK (status IN (
        'confirmed',
        'completed',
        'cancelled',
        'no_show'
    ));

CREATE INDEX appointments_person_id_idx
    ON public.appointments (person_id);

CREATE INDEX appointments_date_idx
    ON public.appointments (appointment_date);

CREATE INDEX appointments_status_date_idx
    ON public.appointments (status, appointment_date);


-- =========================================================
-- 7. CARE PROCESSES
-- =========================================================

ALTER TABLE public.care_processes
    ADD CONSTRAINT care_processes_status_check
    CHECK (status IN (
        'in_progress',
        'paused',
        'completed',
        'cancelled'
    ));

ALTER TABLE public.care_processes
    ADD CONSTRAINT care_processes_date_range_check
    CHECK (
        end_date IS NULL
        OR end_date >= start_date
    );

ALTER TABLE public.care_processes
    ADD CONSTRAINT care_processes_id_patient_id_key
    UNIQUE (id, patient_id);

CREATE INDEX care_processes_patient_status_idx
    ON public.care_processes (patient_id, status);


-- =========================================================
-- 8. EVENT CONTACTS
-- =========================================================

ALTER TABLE public.event_contacts
    ADD CONSTRAINT event_contacts_event_person_key
    UNIQUE (event_id, person_id);

ALTER TABLE public.event_contacts
    ADD CONSTRAINT event_contacts_id_person_id_key
    UNIQUE (id, person_id);

CREATE INDEX event_contacts_person_id_idx
    ON public.event_contacts (person_id);


-- =========================================================
-- 9. SESSIONS
-- =========================================================

ALTER TABLE public.sessions
    ADD CONSTRAINT sessions_duration_check
    CHECK (duration_minutes > 0);

ALTER TABLE public.sessions
    ADD CONSTRAINT sessions_id_patient_id_key
    UNIQUE (id, patient_id);

CREATE INDEX sessions_patient_date_idx
    ON public.sessions (patient_id, session_date);

CREATE INDEX sessions_event_id_idx
    ON public.sessions (event_id);


-- =========================================================
-- 10. SESSION TREATMENTS
-- =========================================================

CREATE INDEX session_treatments_treatment_id_idx
    ON public.session_treatments (treatment_id);


-- =========================================================
-- 11. SESSION BODY AREAS
-- =========================================================

CREATE INDEX session_body_areas_body_area_id_idx
    ON public.session_body_areas (body_area_id);


-- =========================================================
-- 12. SESSION CARE PROCESSES
-- =========================================================

-- Reemplazamos las FK simples por FK compuestas.
-- Así verificamos que sesión y proceso pertenezcan
-- al mismo paciente.

ALTER TABLE public.session_care_processes
    DROP CONSTRAINT session_care_processes_session_id_fkey,
    DROP CONSTRAINT session_care_processes_care_process_id_fkey;

ALTER TABLE public.session_care_processes
    ADD CONSTRAINT session_care_processes_session_patient_fkey
    FOREIGN KEY (session_id, patient_id)
    REFERENCES public.sessions (id, patient_id)
    ON DELETE RESTRICT;

ALTER TABLE public.session_care_processes
    ADD CONSTRAINT session_care_processes_process_patient_fkey
    FOREIGN KEY (care_process_id, patient_id)
    REFERENCES public.care_processes (id, patient_id)
    ON DELETE RESTRICT;

CREATE INDEX session_care_processes_care_process_id_idx
    ON public.session_care_processes (care_process_id);


-- =========================================================
-- 13. APPOINTMENT RESCHEDULES
-- =========================================================

ALTER TABLE public.appointment_reschedules
    ADD CONSTRAINT appointment_reschedules_date_change_check
    CHECK (previous_appointment_date <> new_appointment_date);

CREATE INDEX appointment_reschedules_appointment_changed_idx
    ON public.appointment_reschedules (appointment_id, changed_at);


-- =========================================================
-- 14. PATIENTS - EVENT CONTACT RELATIONSHIP
-- =========================================================

-- Garantiza que el contacto de origen corresponda
-- a la misma persona asociada al paciente.

ALTER TABLE public.patients
    ADD CONSTRAINT patients_source_event_contact_person_fkey
    FOREIGN KEY (source_event_contact_id, person_id)
    REFERENCES public.event_contacts (id, person_id)
    ON DELETE RESTRICT;

