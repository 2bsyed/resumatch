import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { createServerClient } from '../../../lib/supabase';
import { apiGet } from '../../../lib/api';
import HistoryClient from './HistoryClient';

export default async function HistoryPage() {
  const cookieStore = await cookies();
  const supabase = createServerClient(cookieStore);

  // Authenticate user first
  const { data: { session } } = await supabase.auth.getSession();
  if (!session) {
    redirect('/login');
  }

  const token = session.access_token;
  let tailoringHistory = [];
  let fetchError = false;

  try {
    const data = await apiGet<any>('/tailor/history?limit=20&offset=0', {
      headers: {
        Authorization: `Bearer ${token}`
      }
    });
    tailoringHistory = Array.isArray(data) ? data : (data?.tailoredCvs || []);
  } catch (error) {
    console.error('Failed to fetch tailoring history:', error);
    fetchError = true;
  }

  return <HistoryClient initialHistory={tailoringHistory} fetchError={fetchError} />;
}
