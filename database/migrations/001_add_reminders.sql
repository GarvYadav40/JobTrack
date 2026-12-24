
CREATE TABLE IF NOT EXISTS reminders (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    user_id UUID NOT NULL
        REFERENCES users(id) ON DELETE CASCADE,

    application_id UUID NOT NULL
        REFERENCES applications(id) ON DELETE CASCADE,

    message TEXT NOT NULL,

    reminder_at TIMESTAMPTZ NOT NULL,

    is_completed BOOLEAN NOT NULL DEFAULT FALSE,

    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- Index for efficiently finding pending reminders
CREATE INDEX IF NOT EXISTS idx_reminders_user_due
ON reminders(user_id, reminder_at)
WHERE is_completed = FALSE;
