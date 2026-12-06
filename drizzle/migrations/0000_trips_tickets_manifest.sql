CREATE TABLE public.transport_trips (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  route text NOT NULL,
  travel_date date NOT NULL,
  depart_time text NOT NULL DEFAULT '07:00',
  vehicle_id uuid NOT NULL REFERENCES public.transport_vehicles(id),
  price numeric NOT NULL CHECK (price >= 0),
  active boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE ON public.transport_trips TO authenticated;
GRANT ALL ON public.transport_trips TO service_role;
ALTER TABLE public.transport_trips ENABLE ROW LEVEL SECURITY;
CREATE INDEX transport_trips_vehicle_idx ON public.transport_trips(vehicle_id);
CREATE INDEX transport_trips_date_idx ON public.transport_trips(travel_date DESC);
CREATE POLICY trips_read ON public.transport_trips FOR SELECT TO authenticated USING ((select public.has_role((select auth.uid()),'admin')) OR (active AND EXISTS (SELECT 1 FROM public.transport_companies c WHERE c.user_id=(select auth.uid()) AND c.active)));
CREATE POLICY trips_admin_insert ON public.transport_trips FOR INSERT TO authenticated WITH CHECK ((select public.has_role((select auth.uid()),'admin')));
CREATE POLICY trips_admin_update ON public.transport_trips FOR UPDATE TO authenticated USING ((select public.has_role((select auth.uid()),'admin'))) WITH CHECK ((select public.has_role((select auth.uid()),'admin')));

ALTER TABLE public.transport_bookings ADD COLUMN trip_id uuid REFERENCES public.transport_trips(id);
ALTER TABLE public.transport_bookings ADD COLUMN passenger text NOT NULL DEFAULT '';
ALTER TABLE public.transport_bookings ADD COLUMN ticket_code text NOT NULL DEFAULT upper(substr(replace(gen_random_uuid()::text,'-',''),1,12));
CREATE UNIQUE INDEX transport_bookings_ticket_code_idx ON public.transport_bookings(ticket_code);
CREATE INDEX transport_bookings_trip_idx ON public.transport_bookings(trip_id);

CREATE OR REPLACE FUNCTION public.book_trip_seats(_trip_id uuid, _company_id uuid, _seats integer[], _passenger text, _method text)
RETURNS uuid LANGUAGE plpgsql SECURITY DEFINER SET search_path TO '' AS $$
DECLARE t public.transport_trips; v public.transport_vehicles; c public.transport_companies; is_admin boolean; new_id uuid; total numeric;
BEGIN
  is_admin := public.has_role(auth.uid(),'admin');
  SELECT * INTO c FROM public.transport_companies WHERE id=_company_id;
  IF c.id IS NULL OR NOT c.active THEN RAISE EXCEPTION 'Company unavailable'; END IF;
  IF NOT is_admin AND c.user_id IS DISTINCT FROM auth.uid() THEN RAISE EXCEPTION 'Forbidden'; END IF;
  IF _method NOT IN ('instant','deferred') THEN RAISE EXCEPTION 'Invalid method'; END IF;
  IF coalesce(array_length(_seats,1),0)=0 OR array_length(_seats,1)<>(SELECT count(DISTINCT s) FROM unnest(_seats) s) THEN RAISE EXCEPTION 'Invalid seats'; END IF;
  PERFORM pg_advisory_xact_lock(61001);
  SELECT * INTO t FROM public.transport_trips WHERE id=_trip_id FOR UPDATE;
  IF t.id IS NULL OR NOT t.active OR t.travel_date < current_date THEN RAISE EXCEPTION 'Trip unavailable'; END IF;
  SELECT * INTO v FROM public.transport_vehicles WHERE id=t.vehicle_id;
  IF EXISTS (SELECT 1 FROM unnest(_seats) s WHERE s<1 OR s>v.capacity OR s = ANY(v.disabled_seats)) THEN RAISE EXCEPTION 'Seat unavailable'; END IF;
  IF EXISTS (SELECT 1 FROM public.transport_bookings b WHERE b.trip_id=t.id AND b.status IN ('pending','confirmed') AND b.seats && _seats) THEN RAISE EXCEPTION 'Seat unavailable'; END IF;
  total := t.price * array_length(_seats,1);
  INSERT INTO public.transport_bookings(code,company_id,trip,bus,seats,total,paid,status,method,due,travel_date,trip_id,passenger)
  VALUES ('BK-'||upper(substr(replace(gen_random_uuid()::text,'-',''),1,6)), c.id, t.route, v.name||' • '||v.plate, _seats, total, 0,
          CASE WHEN is_admin THEN 'confirmed' ELSE 'pending' END, _method, t.travel_date, t.travel_date, t.id, left(coalesce(_passenger,''),100))
  RETURNING id INTO new_id;
  INSERT INTO public.transport_audit(booking_id,actor_id,action,after_value) VALUES(new_id,auth.uid(),'book',jsonb_build_object('trip',t.id,'seats',_seats));
  RETURN new_id;
END $$;
REVOKE EXECUTE ON FUNCTION public.book_trip_seats(uuid,uuid,integer[],text,text) FROM public, anon;
GRANT EXECUTE ON FUNCTION public.book_trip_seats(uuid,uuid,integer[],text,text) TO authenticated, service_role;

CREATE OR REPLACE FUNCTION public.record_booking_payment(_id uuid, _amount numeric)
RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path TO '' AS $$
DECLARE b public.transport_bookings;
BEGIN
  IF NOT public.has_role(auth.uid(),'admin') THEN RAISE EXCEPTION 'Forbidden'; END IF;
  SELECT * INTO b FROM public.transport_bookings WHERE id=_id FOR UPDATE;
  IF b.id IS NULL OR b.status<>'confirmed' THEN RAISE EXCEPTION 'Booking not confirmed'; END IF;
  IF _amount<=0 OR b.paid+_amount>b.total THEN RAISE EXCEPTION 'Invalid amount'; END IF;
  UPDATE public.transport_bookings SET paid=paid+_amount WHERE id=_id;
  INSERT INTO public.transport_audit(booking_id,actor_id,action,before_value,after_value) VALUES(b.id,auth.uid(),'payment',jsonb_build_object('paid',b.paid),jsonb_build_object('paid',b.paid+_amount));
END $$;
REVOKE EXECUTE ON FUNCTION public.record_booking_payment(uuid,numeric) FROM public, anon;
GRANT EXECUTE ON FUNCTION public.record_booking_payment(uuid,numeric) TO authenticated, service_role;