
REVOKE EXECUTE ON FUNCTION public.has_role(uuid, public.app_role) FROM PUBLIC, anon;
REVOKE EXECUTE ON FUNCTION public.generate_application_reference() FROM PUBLIC, anon, authenticated;
REVOKE EXECUTE ON FUNCTION public.set_updated_at() FROM PUBLIC, anon, authenticated;

CREATE POLICY "app-pkg: admin all" ON storage.objects
  FOR ALL TO authenticated
  USING (bucket_id = 'application-packages' AND public.has_role(auth.uid(),'admin'))
  WITH CHECK (bucket_id = 'application-packages' AND public.has_role(auth.uid(),'admin'));

CREATE POLICY "app-pkg: owner read" ON storage.objects
  FOR SELECT TO authenticated
  USING (
    bucket_id = 'application-packages'
    AND EXISTS (
      SELECT 1 FROM public.applications a
      WHERE a.user_id = auth.uid() AND a.pdf_path = storage.objects.name
    )
  );
