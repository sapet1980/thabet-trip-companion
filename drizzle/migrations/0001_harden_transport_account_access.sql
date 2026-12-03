GRANT SELECT, UPDATE ON public.profiles TO authenticated;
GRANT SELECT ON public.user_roles, public.transport_bookings, public.transport_audit TO authenticated;
GRANT SELECT, INSERT, UPDATE ON public.transport_companies TO authenticated;
GRANT ALL ON public.profiles, public.user_roles, public.transport_bookings, public.transport_companies, public.transport_audit TO service_role;
REVOKE ALL ON public.profiles, public.user_roles, public.transport_bookings, public.transport_companies, public.transport_audit FROM anon;
ALTER POLICY company_access ON public.transport_companies TO authenticated USING ((user_id = auth.uid() AND active) OR public.has_role(auth.uid(), 'admin'::public.app_role));
ALTER POLICY booking_access ON public.transport_bookings TO authenticated USING (public.has_role(auth.uid(), 'admin'::public.app_role) OR EXISTS (SELECT 1 FROM public.transport_companies c WHERE c.id = transport_bookings.company_id AND c.user_id = auth.uid() AND c.active));
REVOKE EXECUTE ON FUNCTION public.has_role(uuid, public.app_role) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.has_role(uuid, public.app_role) TO authenticated, service_role;
REVOKE EXECUTE ON FUNCTION public.decide_transport_booking(uuid, boolean) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.decide_transport_booking(uuid, boolean) TO authenticated, service_role;
CREATE OR REPLACE FUNCTION public.audit_transport_company_change() RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
BEGIN
  IF auth.uid() IS NOT NULL THEN
    INSERT INTO public.transport_audit(actor_id, action, before_value, after_value)
    VALUES(auth.uid(), CASE WHEN TG_OP = 'INSERT' THEN 'company_created' ELSE 'company_updated' END,
      CASE WHEN TG_OP = 'UPDATE' THEN to_jsonb(OLD) ELSE NULL END, to_jsonb(NEW));
  END IF;
  RETURN NEW;
END;
$$;
REVOKE ALL ON FUNCTION public.audit_transport_company_change() FROM PUBLIC, anon, authenticated;
CREATE TRIGGER audit_transport_company_change AFTER INSERT OR UPDATE ON public.transport_companies FOR EACH ROW EXECUTE FUNCTION public.audit_transport_company_change();