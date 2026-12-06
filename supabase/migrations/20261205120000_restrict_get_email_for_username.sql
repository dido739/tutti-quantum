-- Security fix: the username -> email lookup used to be callable by anyone
-- (anon). Because usernames are public on the leaderboard, this exposed every
-- player's e-mail address. The lookup now runs only inside the
-- `login-with-username` Edge Function, which uses the service role and never
-- returns the e-mail to the browser.
REVOKE EXECUTE ON FUNCTION public.get_email_for_username(TEXT) FROM anon;
REVOKE EXECUTE ON FUNCTION public.get_email_for_username(TEXT) FROM authenticated;
GRANT EXECUTE ON FUNCTION public.get_email_for_username(TEXT) TO service_role;
