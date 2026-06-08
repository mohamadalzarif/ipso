import Dashboard from '@/components/Dashboard';
import partners from '@/data/generated/partners.public.json';

export default function StudentPage() {
  return <Dashboard mode="public" partners={partners} />;
}
