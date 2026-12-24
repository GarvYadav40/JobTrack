
const cron = require("node-cron");
const pool = require("../config/db");

const startReminderScheduler = () => {

    cron.schedule("* * * * *", async () => {

        try {
            const result = await pool.query(
                `UPDATE reminders
                 SET is_notified = TRUE
                 WHERE reminder_at <= NOW()
                 AND is_completed = FALSE
                 AND is_notified = FALSE
                 RETURNING *`
            );

            for (const reminder of result.rows) {
                console.log("Reminder due:", reminder.message);
            }

        } catch (err) {
            console.error("Reminder scheduler error:", err);
        }

    });

};

module.exports = startReminderScheduler;
