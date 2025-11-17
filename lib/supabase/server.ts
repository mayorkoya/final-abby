import { createServerClient } from '@supabase/ssr';
import { cookies } from 'next/headers';

// ✅ Named export — required for `import { createClient } from '@/lib/supabase/server'`
export const createClient = async () => {
  // ✅ Await cookies (since it's a Promise in Next.js 14+)
  const cookieStore = await cookies();

  return createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        get(name: string) {
          return cookieStore.get(name)?.value;
        },
        set(name: string, value: string, options: any) {
          try {
            cookieStore.set({ name, value, ...options });
          } catch {
            // cookies() can be read-only in some server contexts — safe to ignore
          }
        },
        remove(name: string, options: any) {
          try {
            cookieStore.set({ name, value: '', ...options });
          } catch {
            // safe to ignore
          }
        },
      },
    }
  );
};
