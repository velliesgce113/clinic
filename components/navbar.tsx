import { GetLabel } from "./get-label";
import { NotificationPanel } from './notification-panel';
import { LogoutButtonNav } from '@/components/logout-button-nav';
import { ThemeToggle } from "./theme-switcher";
import { currentUser } from '@/lib/auth';

export const Navbar = async () => {
    const user = await currentUser();
  return (
    <div className="px-5 pt-5  flex justify-between">
      <GetLabel />
      <div className="flex items-center gap-4">
        <NotificationPanel />
        <ThemeToggle />
        <LogoutButtonNav user={user} />
      </div>
    </div>
  );
};
