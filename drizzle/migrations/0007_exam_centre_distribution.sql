CREATE TABLE public.centres (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  institution_id uuid NOT NULL REFERENCES public.institutions(id) ON DELETE CASCADE,
  name text NOT NULL CHECK (length(trim(name)) BETWEEN 2 AND 120),
  code text NOT NULL CHECK (length(trim(code)) BETWEEN 2 AND 30),
  city text NOT NULL DEFAULT '' CHECK (length(city) <= 120),
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (institution_id, code)
);
CREATE TABLE public.centre_members (
  centre_id uuid NOT NULL REFERENCES public.centres(id) ON DELETE CASCADE,
  user_id uuid NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (centre_id, user_id)
);
CREATE TABLE public.distributions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  institution_id uuid NOT NULL REFERENCES public.institutions(id) ON DELETE CASCADE,
  paper_id uuid NOT NULL REFERENCES public.papers(id) ON DELETE CASCADE,
  centre_id uuid NOT NULL REFERENCES public.centres(id) ON DELETE CASCADE,
  version integer NOT NULL,
  created_by uuid NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (paper_id, centre_id, version)
);
CREATE INDEX centres_institution_idx ON public.centres(institution_id);
CREATE INDEX centre_members_user_idx ON public.centre_members(user_id);
CREATE INDEX distributions_paper_idx ON public.distributions(paper_id);
CREATE INDEX distributions_centre_idx ON public.distributions(centre_id);
CREATE INDEX distributions_institution_idx ON public.distributions(institution_id);
GRANT SELECT ON public.centres, public.centre_members, public.distributions TO authenticated;
GRANT ALL ON public.centres, public.centre_members, public.distributions TO service_role;
ALTER TABLE public.centres ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.centre_members ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.distributions ENABLE ROW LEVEL SECURITY;

CREATE OR REPLACE FUNCTION public.centre_member(_centre uuid) RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path=public AS $$
  SELECT EXISTS(SELECT 1 FROM centre_members m JOIN centres c ON c.id=m.centre_id JOIN user_roles r ON r.user_id=m.user_id AND r.institution_id=c.institution_id AND r.role='centre' WHERE m.centre_id=_centre AND m.user_id=(select auth.uid())) $$;
REVOKE ALL ON FUNCTION public.centre_member(uuid) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.centre_member(uuid) TO authenticated;

CREATE POLICY centres_read ON public.centres FOR SELECT TO authenticated USING (public.institution_access(institution_id, ARRAY['institution_admin','investigator']::public.app_role[]) OR public.centre_member(id));
CREATE POLICY centre_members_read ON public.centre_members FOR SELECT TO authenticated USING (user_id=(select auth.uid()) OR EXISTS(SELECT 1 FROM centres c WHERE c.id=centre_id AND public.institution_access(c.institution_id, ARRAY['institution_admin']::public.app_role[])));
CREATE POLICY distributions_read ON public.distributions FOR SELECT TO authenticated USING (public.institution_access(institution_id, ARRAY['institution_admin','investigator']::public.app_role[]) OR public.centre_member(centre_id));

CREATE OR REPLACE FUNCTION public.create_centre(_institution uuid, _name text, _code text, _city text) RETURNS uuid LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
DECLARE new_id uuid; BEGIN
  IF NOT public.institution_access(_institution, ARRAY['institution_admin']::public.app_role[]) THEN RAISE EXCEPTION 'Administrator access required'; END IF;
  INSERT INTO centres(institution_id,name,code,city) VALUES(_institution,trim(_name),upper(trim(_code)),trim(coalesce(_city,''))) RETURNING id INTO new_id;
  INSERT INTO audit_logs(institution_id,actor_id,event,entity_id) VALUES(_institution,(select auth.uid()),'Centre created',new_id);
  RETURN new_id;
EXCEPTION WHEN unique_violation THEN RAISE EXCEPTION 'A centre with this code already exists';
END $$;

CREATE OR REPLACE FUNCTION public.add_centre_member(_centre uuid, _user uuid) RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
DECLARE inst uuid; BEGIN
  SELECT institution_id INTO inst FROM centres WHERE id=_centre;
  IF inst IS NULL OR NOT public.institution_access(inst, ARRAY['institution_admin']::public.app_role[]) THEN RAISE EXCEPTION 'Administrator access required'; END IF;
  IF NOT EXISTS(SELECT 1 FROM auth.users WHERE id=_user) THEN RAISE EXCEPTION 'No account found with this ID'; END IF;
  INSERT INTO user_roles(user_id,institution_id,role) SELECT _user,inst,'centre' WHERE NOT EXISTS(SELECT 1 FROM user_roles WHERE user_id=_user AND institution_id=inst AND role='centre');
  INSERT INTO centre_members(centre_id,user_id) VALUES(_centre,_user) ON CONFLICT DO NOTHING;
  INSERT INTO audit_logs(institution_id,actor_id,event,entity_id) VALUES(inst,(select auth.uid()),'Centre staff added',_centre);
END $$;

CREATE OR REPLACE FUNCTION public.distribute_paper(_paper uuid, _centres uuid[]) RETURNS integer LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
DECLARE p papers; added integer; BEGIN
  SELECT * INTO p FROM papers WHERE id=_paper;
  IF p.id IS NULL OR NOT public.institution_access(p.institution_id, ARRAY['institution_admin']::public.app_role[]) THEN RAISE EXCEPTION 'Administrator access required'; END IF;
  IF p.scheduled_at IS NULL THEN RAISE EXCEPTION 'Schedule the approved paper before distributing it'; END IF;
  IF coalesce(cardinality(_centres),0)=0 THEN RAISE EXCEPTION 'Choose at least one centre'; END IF;
  IF EXISTS(SELECT 1 FROM unnest(_centres) x WHERE NOT EXISTS(SELECT 1 FROM centres WHERE id=x AND institution_id=p.institution_id)) THEN RAISE EXCEPTION 'Centres must belong to this institution'; END IF;
  INSERT INTO distributions(institution_id,paper_id,centre_id,version,created_by) SELECT p.institution_id,p.id,x,p.version,(select auth.uid()) FROM (SELECT DISTINCT unnest(_centres) x) c ON CONFLICT DO NOTHING;
  GET DIAGNOSTICS added = ROW_COUNT;
  INSERT INTO audit_logs(institution_id,actor_id,event,entity_id) VALUES(p.institution_id,(select auth.uid()),'Paper distributed to '||added||' centre(s)',p.id);
  RETURN added;
END $$;

CREATE OR REPLACE FUNCTION public.open_centre_paper(_distribution uuid) RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
DECLARE d distributions; p papers; BEGIN
  SELECT * INTO d FROM distributions WHERE id=_distribution;
  IF d.id IS NULL OR NOT public.centre_member(d.centre_id) THEN RAISE EXCEPTION 'Centre access required'; END IF;
  SELECT * INTO p FROM papers WHERE id=d.paper_id;
  IF p.version<>d.version OR p.scheduled_at IS NULL THEN RAISE EXCEPTION 'This paper was revised; wait for the new approved version'; END IF;
  IF now() < p.scheduled_at THEN RAISE EXCEPTION 'This paper is locked until its scheduled release time'; END IF;
  INSERT INTO audit_logs(institution_id,actor_id,event,entity_id) VALUES(p.institution_id,(select auth.uid()),'Centre opened paper',p.id);
  RETURN jsonb_build_object('title',p.title,'subject',p.subject,'version',p.version,'content',p.content);
END $$;

REVOKE ALL ON FUNCTION public.create_centre(uuid,text,text,text), public.add_centre_member(uuid,uuid), public.distribute_paper(uuid,uuid[]), public.open_centre_paper(uuid) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.create_centre(uuid,text,text,text), public.add_centre_member(uuid,uuid), public.distribute_paper(uuid,uuid[]), public.open_centre_paper(uuid) TO authenticated;