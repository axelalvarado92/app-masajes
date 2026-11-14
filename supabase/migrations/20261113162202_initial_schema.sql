-- =========================================================
-- APP-MASAJES
-- Migration: initial_schema
-- Purpose: create the initial relational database structure
-- =========================================================


-- 1. PEOPLE
-- Datos generales de las personas.

CREATE TABLE public.people (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    first_name TEXT NOT NULL,
    last_name TEXT,
    phone TEXT,
    email TEXT,
    marketing_consent BOOLEAN NOT NULL DEFAULT false,
    marketing_consent_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);


-- 2. TREATMENTS
-- Catálogo de tratamientos configurables.

CREATE TABLE public.treatments (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name TEXT NOT NULL,
    category TEXT NOT NULL,
    is_active BOOLEAN NOT NULL DEFAULT true,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);


-- 3. BODY AREAS
-- Catálogo de zonas corporales.

CREATE TABLE public.body_areas (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name TEXT NOT NULL,
    area_group TEXT NOT NULL,
    is_active BOOLEAN NOT NULL DEFAULT true,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);


-- 4. EVENTS
-- Eventos y actividades profesionales.

CREATE TABLE public.events (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name TEXT NOT NULL,
    description TEXT,
    event_date DATE NOT NULL,
    start_time TIME,
    end_time TIME,
    location TEXT,
    notes TEXT,
    status TEXT NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);


-- 5. PATIENTS
-- Información administrativa de los pacientes.
-- source_event_contact_id tendrá su FK en una migración posterior.

CREATE TABLE public.patients (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    person_id UUID NOT NULL,
    birth_date DATE,
    administrative_notes TEXT,
    is_active BOOLEAN NOT NULL DEFAULT true,
    acquisition_source TEXT NOT NULL,
    source_event_contact_id UUID,
    acquisition_source_detail TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),

    CONSTRAINT patients_person_id_fkey
        FOREIGN KEY (person_id)
        REFERENCES public.people (id) ON DELETE RESTRICT,

    CONSTRAINT patients_person_id_key
        UNIQUE (person_id)
);


-- 6. APPOINTMENTS
-- Turnos asociados a una persona, que puede no ser paciente.

CREATE TABLE public.appointments (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    person_id UUID NOT NULL,
    appointment_date TIMESTAMPTZ NOT NULL,
    duration_minutes INTEGER NOT NULL,
    status TEXT NOT NULL DEFAULT 'confirmed',
    notes TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),

    CONSTRAINT appointments_person_id_fkey
        FOREIGN KEY (person_id)
        REFERENCES public.people (id) ON DELETE RESTRICT
);


-- 7. CARE PROCESSES
-- Procesos de atención de cada paciente.

CREATE TABLE public.care_processes (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    patient_id UUID NOT NULL,
    name TEXT NOT NULL,
    description TEXT,
    start_date DATE NOT NULL,
    end_date DATE,
    status TEXT NOT NULL DEFAULT 'in_progress',
    notes TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),

    CONSTRAINT care_processes_patient_id_fkey
        FOREIGN KEY (patient_id)
        REFERENCES public.patients (id) ON DELETE RESTRICT
);


-- 8. EVENT CONTACTS
-- Personas que tuvieron contacto efectivo en un evento.

CREATE TABLE public.event_contacts (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    event_id UUID NOT NULL,
    person_id UUID NOT NULL,
    notes TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),

    CONSTRAINT event_contacts_event_id_fkey
        FOREIGN KEY (event_id)
        REFERENCES public.events (id) ON DELETE RESTRICT,

    CONSTRAINT event_contacts_person_id_fkey
        FOREIGN KEY (person_id)
        REFERENCES public.people (id) ON DELETE RESTRICT
);


-- 9. SESSIONS
-- Sesiones efectivamente realizadas.

CREATE TABLE public.sessions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    patient_id UUID NOT NULL,
    appointment_id UUID,
    event_id UUID,
    session_date TIMESTAMPTZ NOT NULL,
    duration_minutes INTEGER NOT NULL,
    notes TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),

    CONSTRAINT sessions_patient_id_fkey
        FOREIGN KEY (patient_id)
        REFERENCES public.patients (id) ON DELETE RESTRICT,

    CONSTRAINT sessions_appointment_id_fkey
        FOREIGN KEY (appointment_id)
        REFERENCES public.appointments (id) ON DELETE RESTRICT,

    CONSTRAINT sessions_event_id_fkey
        FOREIGN KEY (event_id)
        REFERENCES public.events (id) ON DELETE RESTRICT,

    CONSTRAINT sessions_appointment_id_key
        UNIQUE (appointment_id)
);


-- 10. SESSION TREATMENTS
-- Relación entre sesiones y tratamientos.

CREATE TABLE public.session_treatments (
    session_id UUID NOT NULL,
    treatment_id UUID NOT NULL,

    CONSTRAINT session_treatments_pkey
        PRIMARY KEY (session_id, treatment_id),

    CONSTRAINT session_treatments_session_id_fkey
        FOREIGN KEY (session_id)
        REFERENCES public.sessions (id) ON DELETE RESTRICT,

    CONSTRAINT session_treatments_treatment_id_fkey
        FOREIGN KEY (treatment_id)
        REFERENCES public.treatments (id) ON DELETE RESTRICT
);


-- 11. SESSION BODY AREAS
-- Relación entre sesiones y zonas corporales.

CREATE TABLE public.session_body_areas (
    session_id UUID NOT NULL,
    body_area_id UUID NOT NULL,

    CONSTRAINT session_body_areas_pkey
        PRIMARY KEY (session_id, body_area_id),

    CONSTRAINT session_body_areas_session_id_fkey
        FOREIGN KEY (session_id)
        REFERENCES public.sessions (id) ON DELETE RESTRICT,

    CONSTRAINT session_body_areas_body_area_id_fkey
        FOREIGN KEY (body_area_id)
        REFERENCES public.body_areas (id) ON DELETE RESTRICT
);


-- 12. SESSION CARE PROCESSES
-- Relación entre sesiones y procesos de atención.
-- patient_id permitirá validar que ambos pertenezcan
-- al mismo paciente mediante claves compuestas posteriores.

CREATE TABLE public.session_care_processes (
    session_id UUID NOT NULL,
    care_process_id UUID NOT NULL,
    patient_id UUID NOT NULL,

    CONSTRAINT session_care_processes_pkey
        PRIMARY KEY (session_id, care_process_id),

    CONSTRAINT session_care_processes_session_id_fkey
        FOREIGN KEY (session_id)
        REFERENCES public.sessions (id) ON DELETE RESTRICT,

    CONSTRAINT session_care_processes_care_process_id_fkey
        FOREIGN KEY (care_process_id)
        REFERENCES public.care_processes (id) ON DELETE RESTRICT
);


-- 13. APPOINTMENT RESCHEDULES
-- Historial de cambios de fecha y hora de los turnos.

CREATE TABLE public.appointment_reschedules (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    appointment_id UUID NOT NULL,
    previous_appointment_date TIMESTAMPTZ NOT NULL,
    new_appointment_date TIMESTAMPTZ NOT NULL,
    changed_at TIMESTAMPTZ NOT NULL DEFAULT now(),

    CONSTRAINT appointment_reschedules_appointment_id_fkey
        FOREIGN KEY (appointment_id)
        REFERENCES public.appointments (id) ON DELETE RESTRICT
);
