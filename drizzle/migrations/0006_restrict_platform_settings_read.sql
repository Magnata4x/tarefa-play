DROP POLICY IF EXISTS "settings readable" ON public.platform_settings;
REVOKE SELECT ON public.platform_settings FROM anon;
GRANT SELECT ON public.platform_settings TO authenticated;
CREATE POLICY "settings readable by signed-in users" ON public.platform_settings FOR SELECT TO authenticated USING ((select auth.uid()) IS NOT NULL);