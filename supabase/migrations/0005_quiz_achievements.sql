ALTER TABLE skillora_runtime.learning_records
  DROP CONSTRAINT IF EXISTS learning_records_kind_check;
ALTER TABLE skillora_runtime.learning_records
  ADD CONSTRAINT learning_records_kind_check CHECK (kind IN (
    'evaluation', 'profile', 'goal', 'assessment', 'private_assessment',
    'notification', 'program', 'subscription', 'progress', 'achievement'
  ));
