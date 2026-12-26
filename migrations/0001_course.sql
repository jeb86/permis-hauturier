-- D1 business tables. learner.id must be provisioned from a verified auth session.
CREATE TABLE learner(id TEXT PRIMARY KEY NOT NULL);
CREATE TABLE course(id TEXT PRIMARY KEY NOT NULL);
CREATE TABLE lesson(
  id TEXT PRIMARY KEY NOT NULL,
  course_id TEXT NOT NULL REFERENCES course(id),
  private_object_key TEXT UNIQUE NOT NULL
);
CREATE TABLE purchase(
  checkout_id TEXT PRIMARY KEY NOT NULL,
  learner_id TEXT NOT NULL REFERENCES learner(id),
  course_id TEXT NOT NULL REFERENCES course(id),
  expected_amount INTEGER NOT NULL CHECK(typeof(expected_amount)='integer' AND expected_amount>0),
  currency TEXT NOT NULL CHECK(currency='eur'),
  paid_at INTEGER,
  revoked_at INTEGER,
  expires_at INTEGER
);
CREATE INDEX purchase_access_idx ON purchase(learner_id,course_id,revoked_at,paid_at);
CREATE TABLE payment_event(
  event_id TEXT PRIMARY KEY NOT NULL,
  checkout_id TEXT NOT NULL REFERENCES purchase(checkout_id),
  kind TEXT NOT NULL CHECK(kind IN ('paid','revoked')),
  received_at INTEGER NOT NULL DEFAULT (unixepoch())
);
CREATE TRIGGER apply_event AFTER INSERT ON payment_event BEGIN
  UPDATE purchase SET
    paid_at=CASE WHEN NEW.kind='paid' THEN coalesce(paid_at,NEW.received_at) ELSE paid_at END,
    revoked_at=CASE WHEN NEW.kind='revoked' THEN coalesce(revoked_at,NEW.received_at) ELSE revoked_at END
  WHERE checkout_id=NEW.checkout_id;
END;
CREATE VIEW allowed_lesson AS
 SELECT DISTINCT p.learner_id,l.id AS lesson_id,l.private_object_key
 FROM purchase p JOIN lesson l ON l.course_id=p.course_id
 WHERE p.paid_at IS NOT NULL AND p.revoked_at IS NULL
 AND (p.expires_at IS NULL OR p.expires_at>unixepoch());
CREATE TABLE progress(
  learner_id TEXT NOT NULL REFERENCES learner(id),
  lesson_id TEXT NOT NULL REFERENCES lesson(id),
  completed INTEGER NOT NULL CHECK(completed IN (0,1)),
  PRIMARY KEY(learner_id,lesson_id)
);
