
-- Add FK from messages.user_id to profiles.id so we can join
ALTER TABLE public.messages
  ADD CONSTRAINT messages_user_id_profiles_fkey
  FOREIGN KEY (user_id) REFERENCES public.profiles(id) ON DELETE CASCADE;
