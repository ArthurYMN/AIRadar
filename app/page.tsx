import { Dashboard } from '../components/dashboard';
import { getDashboardData } from '../lib/dashboard';

export const revalidate = 3600;

export default async function HomePage() {
  const data = await getDashboardData();
  return <Dashboard data={data} />;
}
