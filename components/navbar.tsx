import { GetLabel } from "./get-label";
import { NotificationPanel } from './notification-panel';
import { LogoutButtonNav } from '@/components/logout-button-nav';
import { currentUser } from '@/lib/auth';

export const Navbar = async () => {
    const user = await currentUser();
  return (
    <div className="px-5  flex justify-between bg-gray-100">
      <GetLabel />
      <div className="flex items-center gap-2 py-2">
        <NotificationPanel />
        <LogoutButtonNav user={user} />
      </div>
    </div>
  );
};
