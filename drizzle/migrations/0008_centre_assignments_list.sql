CREATE OR REPLACE FUNCTION public.centre_assignments() RETURNS TABLE(distribution_id uuid, centre_name text, title text, subject text, version integer, scheduled_at timestamptz, current boolean) LANGUAGE sql STABLE SECURITY DEFINER SET search_path=public AS $$
  SELECT d.id, c.name, p.title, p.subject, d.version, p.scheduled_at, (p.version=d.version AND p.scheduled_at IS NOT NULL)
  FROM distributions d JOIN centres c ON c.id=d.centre_id JOIN papers p ON p.id=d.paper_id
  WHERE public.centre_member(d.centre_id) ORDER BY p.scheduled_at NULLS LAST LIMIT 200 $$;
REVOKE ALL ON FUNCTION public.centre_assignments() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.centre_assignments() TO authenticated;