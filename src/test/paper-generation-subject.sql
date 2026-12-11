-- Read-only regression checks for the live bank; all rows remain untouched.
-- Match the same institution and subject expression used by generate_paper.
WITH requests(subject) AS (VALUES ('maths'), ('Maths'), (' MATHS ')),
eligible AS (
  SELECT r.subject, q.institution_id, q.topic, count(*) AS questions
  FROM requests r JOIN public.questions q
    ON lower(btrim(q.subject)) = lower(btrim(r.subject))
  GROUP BY r.subject, q.institution_id, q.topic
  HAVING count(*) >= 10
)
SELECT subject, institution_id, count(*) AS eligible_topics,
       count(*) >= 12 AS can_generate_120
FROM eligible GROUP BY subject, institution_id;