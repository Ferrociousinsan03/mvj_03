-- Read-only regression checks for the owner's requested 120-question bank.
WITH bank AS (
  SELECT * FROM public.questions
  WHERE institution_id = '6c4e4c33-894e-481c-8a4a-b48f3a416d97'
), topics AS (
  SELECT topic, count(*) AS questions FROM bank GROUP BY topic
)
SELECT
  (SELECT count(*) = 120 FROM bank) AS total_is_120,
  (SELECT count(*) = 12 AND bool_and(questions = 10) FROM topics) AS twelve_topics_with_ten_each,
  (SELECT bool_and(subject = 'maths') FROM bank) AS one_generation_subject,
  (SELECT count(DISTINCT body) = 120 FROM bank) AS distinct_question_bodies,
  (SELECT count(*) = 3 FROM bank WHERE
    (id = 'c753bfa4-b5d6-43f2-9018-8163c794805c' AND body = 'what is linear algebra' AND topic = 'linear algebra') OR
    (id = '6abad33b-d82d-4768-ad57-0f26615b1d6a' AND body = 'describe more about it' AND topic = 'linear algebra') OR
    (id = 'c8bce9a8-8e3c-4631-a095-f03aaca20ca8' AND body = 'general form of quadratic' AND topic = 'quadratic')
  ) AS original_three_preserved,
  (SELECT count(*) = 117 AND bool_and(actor_id = 'abf9f605-3f12-4fee-b9a7-871c473c7771')
   FROM public.audit_logs WHERE institution_id = '6c4e4c33-894e-481c-8a4a-b48f3a416d97'
   AND event = 'questions maintenance import (owner attribution, not user session)') AS imports_honestly_audited;