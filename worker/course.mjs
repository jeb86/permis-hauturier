// Internal persistence only. Caller verifies Stripe signature, environment,
// event type, order and payment status before mapping to a business event.
export const recordPayment = `INSERT INTO payment_event(event_id,checkout_id,kind)
 SELECT ?,checkout_id,? FROM purchase
 WHERE checkout_id=? AND expected_amount=? AND currency=?
 ON CONFLICT(event_id) DO NOTHING`;
// Identity is supplied by the session adapter, never by the client.
export const saveProgress = `INSERT INTO progress(learner_id,lesson_id,completed)
 SELECT learner_id,lesson_id,? FROM allowed_lesson WHERE learner_id=? AND lesson_id=?
 ON CONFLICT(learner_id,lesson_id) DO UPDATE SET completed=excluded.completed`;
export const lookupMedia = `SELECT private_object_key FROM allowed_lesson
 WHERE learner_id=? AND lesson_id=?`;
