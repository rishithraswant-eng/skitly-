-- Apply once after deploying the worker and storing its secret in Vault.
-- Enable pg_cron and pg_net through Supabase Database Extensions first.
-- Store a Vault secret named skitly_reminder_worker_secret using the dashboard.
-- The exact same value must be the function's REMINDER_WORKER_SECRET.
select cron.schedule(
  'skitly-deadline-emails',
  '* * * * *',
  $$
  select net.http_post(
    url := 'https://emockoynrtiothgjygjl.supabase.co/functions/v1/deadline-mailer',
    headers := jsonb_build_object(
      'Content-Type','application/json',
      'X-Worker-Secret',(select decrypted_secret from vault.decrypted_secrets
        where name='skitly_reminder_worker_secret' limit 1)
    ),
    body := '{}'::jsonb,
    timeout_milliseconds := 120000
  );
  $$
);
