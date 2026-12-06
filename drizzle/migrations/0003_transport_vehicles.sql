CREATE TABLE public.transport_vehicles (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
 name text NOT NULL,
 plate text NOT NULL,
 type text NOT NULL CHECK (type IN ('bus','minibus','van','car')),
 model text NOT NULL DEFAULT '',
 year integer NOT NULL DEFAULT 2026 CHECK (year BETWEEN 1980 AND 2100),
 owner text NOT NULL DEFAULT '',
 capacity integer NOT NULL CHECK (capacity BETWEEN 1 AND 80),
 layout text NOT NULL DEFAULT '2+2' CHECK (layout IN ('2+2','2+1','1+1')),
 disabled_seats integer[] NOT NULL DEFAULT '{}',
 ac boolean NOT NULL DEFAULT true,
 wifi boolean NOT NULL DEFAULT false,
 active boolean NOT NULL DEFAULT true,
 created_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE ON public.transport_vehicles TO authenticated;
GRANT ALL ON public.transport_vehicles TO service_role;
ALTER TABLE public.transport_vehicles ENABLE ROW LEVEL SECURITY;
CREATE POLICY vehicles_admin_read ON public.transport_vehicles FOR SELECT TO authenticated USING (public.has_role(auth.uid(), 'admin'));
CREATE POLICY vehicles_admin_insert ON public.transport_vehicles FOR INSERT TO authenticated WITH CHECK (public.has_role(auth.uid(), 'admin'));
CREATE POLICY vehicles_admin_update ON public.transport_vehicles FOR UPDATE TO authenticated USING (public.has_role(auth.uid(), 'admin')) WITH CHECK (public.has_role(auth.uid(), 'admin'));
CREATE UNIQUE INDEX transport_vehicle_plate_unique ON public.transport_vehicles (lower(btrim(plate)));
CREATE FUNCTION public.validate_vehicle_seats() RETURNS trigger LANGUAGE plpgsql SET search_path = public AS $$
BEGIN
 IF EXISTS (SELECT 1 FROM unnest(NEW.disabled_seats) AS s WHERE s IS NULL OR s < 1 OR s > NEW.capacity) OR cardinality(NEW.disabled_seats) <> (SELECT count(DISTINCT s) FROM unnest(NEW.disabled_seats) AS s) THEN
  RAISE EXCEPTION 'Invalid disabled seats';
 END IF;
 RETURN NEW;
END;
$$;
CREATE TRIGGER validate_vehicle_seats BEFORE INSERT OR UPDATE ON public.transport_vehicles FOR EACH ROW EXECUTE FUNCTION public.validate_vehicle_seats();