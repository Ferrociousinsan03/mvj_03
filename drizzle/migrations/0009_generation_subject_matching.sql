CREATE OR REPLACE FUNCTION public.generate_paper(_institution uuid, _title text, _subject text, _topics integer DEFAULT 10, _per_topic integer DEFAULT 9)
RETURNS uuid LANGUAGE plpgsql SET search_path TO 'public'
AS $function$
DECLARE chosen text[]; t text; result jsonb := '[]'; chunk jsonb; new_id uuid; eligible integer;
BEGIN
  IF NOT public.institution_access(_institution,ARRAY['institution_admin']::public.app_role[]) THEN RAISE EXCEPTION 'Administrator access required'; END IF;
  IF _topics<1 OR _topics>30 OR _per_topic<1 OR _per_topic>30 THEN RAISE EXCEPTION 'Invalid generation configuration'; END IF;
  SELECT count(*) INTO eligible FROM (
    SELECT topic FROM questions WHERE institution_id=_institution AND lower(btrim(subject))=lower(btrim(_subject)) GROUP BY topic HAVING count(*)>=_per_topic
  ) x;
  IF eligible<_topics THEN
    RAISE EXCEPTION 'Subject "%" has % topics with at least % questions each in this institution; you requested % topics. Choose a subject from your question bank, reduce the counts, or add questions.', _subject, eligible, _per_topic, _topics;
  END IF;
  SELECT array_agg(topic ORDER BY topic) INTO chosen FROM (
    SELECT topic FROM questions WHERE institution_id=_institution AND lower(btrim(subject))=lower(btrim(_subject)) GROUP BY topic HAVING count(*)>=_per_topic ORDER BY topic LIMIT _topics
  ) x;
  FOREACH t IN ARRAY chosen LOOP
    SELECT jsonb_agg(to_jsonb(q)) INTO chunk FROM (
      SELECT id,topic,body,difficulty,marks FROM questions WHERE institution_id=_institution AND lower(btrim(subject))=lower(btrim(_subject)) AND topic=t ORDER BY random() LIMIT _per_topic
    ) q;
    result:=result||chunk;
  END LOOP;
  INSERT INTO papers(institution_id,title,subject,content) VALUES(_institution,_title,_subject,result) RETURNING id INTO new_id;
  RETURN new_id;
END $function$;