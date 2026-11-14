
-- =========================================================
-- APP-MASAJES
-- Migration: normalization
-- Purpose: normalize input data and maintain timestamps
-- =========================================================


-- =========================================================
-- 1. COMMON UPDATED_AT FUNCTION
-- =========================================================

CREATE OR REPLACE FUNCTION public.set_updated_at()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
BEGIN
    NEW.updated_at := now();
    RETURN NEW;
END;
$$;


-- =========================================================
-- 2. PEOPLE NORMALIZATION
-- =========================================================

CREATE OR REPLACE FUNCTION public.normalize_person_fields()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
DECLARE
    v_phone TEXT;
BEGIN
    -- First name: remove surrounding spaces.
    NEW.first_name := btrim(NEW.first_name);

    IF NEW.first_name IS NULL OR NEW.first_name = '' THEN
        RAISE EXCEPTION 'First name cannot be empty.';
    END IF;

    -- Last name: empty values become NULL.
    NEW.last_name := NULLIF(btrim(NEW.last_name), '');

    -- Email: remove surrounding spaces and convert to lowercase.
    NEW.email := NULLIF(lower(btrim(NEW.email)), '');

    -- Phone: remove common separators.
    IF NEW.phone IS NOT NULL THEN
        v_phone := regexp_replace(
            btrim(NEW.phone),
            '[[:space:]()./-]',
            '',
            'g'
        );

        IF v_phone = '' THEN
            NEW.phone := NULL;
        ELSE
            -- Accept 7 to 15 digits, with an optional leading +.
            -- Do not infer or add a country code.
            IF v_phone !~ '^\+?[0-9]{7,15}$' THEN
                RAISE EXCEPTION
                    'Invalid phone number. Use 7 to 15 digits and an optional leading +.';
            END IF;

            NEW.phone := v_phone;
        END IF;
    END IF;

    RETURN NEW;
END;
$$;


CREATE TRIGGER people_normalize_fields
BEFORE INSERT OR UPDATE ON public.people
FOR EACH ROW
EXECUTE FUNCTION public.normalize_person_fields();


-- =========================================================
-- 3. MARKETING CONSENT TIMESTAMP
-- =========================================================

CREATE OR REPLACE FUNCTION public.handle_marketing_consent()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
BEGIN
    IF TG_OP = 'INSERT' THEN
        IF NEW.marketing_consent THEN
            NEW.marketing_consent_at := now();
        ELSE
            NEW.marketing_consent_at := NULL;
        END IF;

    ELSE
        IF NEW.marketing_consent IS DISTINCT FROM OLD.marketing_consent THEN
            NEW.marketing_consent_at := now();
        ELSE
            -- Prevent unrelated updates from changing this timestamp.
            NEW.marketing_consent_at := OLD.marketing_consent_at;
        END IF;
    END IF;

    RETURN NEW;
END;
$$;


CREATE TRIGGER people_handle_marketing_consent
BEFORE INSERT OR UPDATE ON public.people
FOR EACH ROW
EXECUTE FUNCTION public.handle_marketing_consent();


-- =========================================================
-- 4. CATALOG NAME NORMALIZATION
-- =========================================================

CREATE OR REPLACE FUNCTION public.normalize_catalog_name()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
BEGIN
    NEW.name := btrim(NEW.name);

    IF NEW.name IS NULL OR NEW.name = '' THEN
        RAISE EXCEPTION 'Catalog name cannot be empty.';
    END IF;

    RETURN NEW;
END;
$$;


CREATE TRIGGER treatments_normalize_name
BEFORE INSERT OR UPDATE ON public.treatments
FOR EACH ROW
EXECUTE FUNCTION public.normalize_catalog_name();


CREATE TRIGGER body_areas_normalize_name
BEFORE INSERT OR UPDATE ON public.body_areas
FOR EACH ROW
EXECUTE FUNCTION public.normalize_catalog_name();


-- =========================================================
-- 5. AUTOMATIC UPDATED_AT TRIGGERS
-- =========================================================

CREATE TRIGGER people_set_updated_at
BEFORE UPDATE ON public.people
FOR EACH ROW
EXECUTE FUNCTION public.set_updated_at();


CREATE TRIGGER treatments_set_updated_at
BEFORE UPDATE ON public.treatments
FOR EACH ROW
EXECUTE FUNCTION public.set_updated_at();


CREATE TRIGGER body_areas_set_updated_at
BEFORE UPDATE ON public.body_areas
FOR EACH ROW
EXECUTE FUNCTION public.set_updated_at();


CREATE TRIGGER events_set_updated_at
BEFORE UPDATE ON public.events
FOR EACH ROW
EXECUTE FUNCTION public.set_updated_at();


CREATE TRIGGER patients_set_updated_at
BEFORE UPDATE ON public.patients
FOR EACH ROW
EXECUTE FUNCTION public.set_updated_at();


CREATE TRIGGER appointments_set_updated_at
BEFORE UPDATE ON public.appointments
FOR EACH ROW
EXECUTE FUNCTION public.set_updated_at();


CREATE TRIGGER care_processes_set_updated_at
BEFORE UPDATE ON public.care_processes
FOR EACH ROW
EXECUTE FUNCTION public.set_updated_at();


CREATE TRIGGER sessions_set_updated_at
BEFORE UPDATE ON public.sessions
FOR EACH ROW
EXECUTE FUNCTION public.set_updated_at();
