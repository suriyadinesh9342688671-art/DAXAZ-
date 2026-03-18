
-- Fix: restrict contact submissions insert to require non-empty fields (the USING true for insert is intentional for a public contact form, but let's tighten storage)
-- Tighten chat file uploads to require user folder structure
DROP POLICY IF EXISTS "Authenticated users can upload chat files" ON storage.objects;
CREATE POLICY "Authenticated users can upload chat files" ON storage.objects
  FOR INSERT TO authenticated WITH CHECK (bucket_id = 'chat-files' AND auth.uid()::text = (storage.foldername(name))[1]);
