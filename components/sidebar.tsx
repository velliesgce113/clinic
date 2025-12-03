'use client';

import {
  Bell,
  ClipboardPlus,
  LayoutDashboard,
  List,
  ListOrdered,
  Logs,
  LucideIcon,
  Pill,
  Receipt,
  Settings,
  SquareActivity,
  User,
  UserRound,
  Users,
  UsersRound,
  Airplay,
  Stethoscope,
  BookOpen,
  FileText,
  ScrollText,
  HeartHandshake
} from 'lucide-react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { LogoutButton } from './logout-button';
import { Card } from './ui/card';
import Image from 'next/image';

const ACCESS_LEVELS_ALL = [
  'admin',
  'doctor',
  'nurse',
  'laboratory',
  'patient',
  'pharmacy',
  'account',
  'reception',
];

const STAFF_ONLY = [
  'admin',
  'doctor',
  'nurse',
  'laboratory',
  'pharmacy',
  'account',
  'reception',
];

const SidebarIcon = ({ Icon }: { Icon: LucideIcon }) => {
  return <Icon className="size-6 lg:size-5" />;
};

export const LogoLink = () => (
  <div className="flex items-center justify-center lg:justify-start gap-2">
    <Link href="/" className="flex items-center gap-2">
      <div className="rounded-md text-white">
        <Image
          src={'/logo.png'}
          width={35}
          height={35}
          alt="Doctor"
          className="w-full h-full object-cover"
        />
      </div>
      <span className="hidden lg:flex text-base 2xl:text-xl font-bold">
        IHIS
      </span>
    </Link>
  </div>
);

export const Sidebar = (userRole: any) => {
  const pathname = usePathname();
  let role = userRole.role;

  const SIDEBAR_LINKS = [
    {
      label: 'MENU',
      links: [
        {
          name: 'Dashboard',
          href: `/${role.toLowerCase()}`,
          access: ACCESS_LEVELS_ALL,
          icon: LayoutDashboard,
        },
        {
          name: 'Profile',
          href: '/patient/self',
          access: ['patient'],
          icon: User,
        },
      ],
    },
    {
      label: 'Manage',
      links: [
        // {
        //   name: 'Users',
        //   href: '/record/users',
        //   access: ['admin'],
        //   icon: Users,
        // },
        {
          name: 'Doctors',
          href: '/record/doctors',
          activePaths: ['/record/doctors'],
          access: ['admin', 'nurse'],
          icon: User,
        },
        {
          name: 'Staffs',
          href: '/record/staffs',
          access: ['admin'],
          icon: UserRound,
        },
        {
          name: 'Patients',
          href: '/record/patients',
          activePaths: ['/record/patients', '/patient'],
          access: ['admin', 'reception'],
          icon: UsersRound,
        },
        {
          name: 'Appointments',
          href: '/record/appointments',
          activePaths: ['/record/appointments'],
          access: ['admin', 'nurse', 'reception'],
          icon: ListOrdered,
        },
        {
          name: 'Consultation',
          href: '/record/appointments',
          access: ['doctor'],
          icon: ListOrdered,
        },
        {
          name: 'Encounter',
          href: '/record/encounters',
          access: ['admin', 'reception', 'doctor', 'nurse'],
          icon: Stethoscope,
        },
        // {
        //   name: 'Prescriptions',
        //   href: '/pharmacy/prescriptions',
        //   activePaths: ['/pharmacy/prescriptions'],
        //   access: ['admin', 'pharmacy'],
        //   icon: ClipboardPlus,
        // },
        {
          name: 'Appointments',
          href: '/pharmacy/appointment',
          activePaths: ['/pharmacy/appointment'],
          access: ['admin', 'pharmacy'],
          icon: ClipboardPlus,
        },
        {
          name: 'Drugs',
          href: '/pharmacy/drugs',
          access: ['admin', 'pharmacy'],
          icon: Pill,
        },
        // {
        //   name: 'Drugs Issued',
        //   href: '/pharmacy/drug-issuance',
        //   access: ['admin', 'pharmacy'],
        //   icon: HeartHandshake,
        // },
        {
          name: 'Medical Records',
          href: '/record/medical-records',
          activePaths: ['record/appointments', '/record/medical-records'],
          access: ['admin', 'doctor', 'nurse', 'laboratory', 'pharmacy'],
          icon: SquareActivity,
        },
        {
          name: 'Financial',
          href: '/financial',
          access: ['admin'],
          icon: Receipt,
        },
        {
          name: 'Billing Overview',
          href: '/record/billing',
          access: ['admin', 'doctor', 'account', 'reception', 'nurse','pharmacy'],
          icon: Receipt,
        },
        {
          name: 'Received Payments',
          href: '/record/payments',
          access: ['admin', 'account', 'reception', 'nurse', 'pharmacy'],
          icon: Receipt,
        },
        {
          name: 'Medical Cerificates',
          href: '/record/medical-certificates',
          access: ['admin', 'doctor'],
          icon: BookOpen,
        },
        {
          name: 'Referal Letters',
          href: '/record/referal-letters',
          access: ['admin', 'doctor'],
          icon: FileText,
        },
        {
          name: 'Staffs',
          href: '/record/staffs',
          access: ['doctor'],
          icon: UserRound,
        },
        {
          name: 'Patients',
          href: '/record/patients',
          activePaths: ['/record/patients', '/patient'],
          access: ['doctor', 'nurse', 'laboratory', 'pharmacy', 'account'],
          icon: UsersRound,
        },
        {
          name: 'Appointments',
          href: '/record/appointments',
          access: ['patient'],
          icon: ListOrdered,
        },
        {
          name: 'Doctors',
          href: '/record/available-doctors',
          access: ['patient'],
          icon: Users,
        },
        {
          name: 'Records',
          href: '/patient/self',
          access: ['patient'],
          icon: List,
        },
        {
          name: 'Prescription',
          href: '#',
          access: ['patient'],
          icon: Pill,
        },
        {
          name: 'Billing',
          href: '/patient/self?cat=payments',
          access: ['patient'],
          icon: Receipt,
        },
        // {
        //   name: 'Leaves',
        //   href: '/admin/leaves',
        //   access: ['admin'],
        //   icon: List,
        // },
        // {
        //   name: 'Leaves',
        //   href: '/record/leaves',
        //   access: STAFF_ONLY.slice(1),
        //   icon: List,
        // },
        {
          name: 'Invoices',
          href: '/pharmacy/invoices',
          access: ['admin', 'pharmacy', 'account'],
          icon: List,
        },
        {
          name: 'Audit Logs',
          href: '/admin/audit-logs',
          access: ['admin'],
          icon: Logs,
        },
        {
          name: 'Settings',
          href: '/admin/system-settings',
          access: ['admin'],
          icon: Settings,
        },
      ],
    },
    // {
    //   label: 'System',
    //   links: [
    //     {
    //       name: 'Notifications',
    //       href: '/notifications',
    //       access: ACCESS_LEVELS_ALL,
    //       icon: Bell,
    //     },
    //     {
    //       name: 'Audit Logs',
    //       href: '/admin/audit-logs',
    //       access: ['admin'],
    //       icon: Logs,
    //     },
    //     {
    //       name: 'Settings',
    //       href: '/admin/system-settings',
    //       access: ['admin'],
    //       icon: Settings,
    //     },
    //   ],
    // },
  ];

  return (
    <Card className="h-full px-4 py-2 flex flex-col justify-between gap-4 overflow-y-scroll bg-gray-100">
      <div>
        <LogoLink />
        <div className="mt-4 text-sm">
          {SIDEBAR_LINKS.map((section) => (
            <div key={section.label} className="flex flex-col gap-2">
              <span className="hidden uppercase lg:block text-foreground font-light my-4">
                {section.label}
              </span>
              {section.links.map((item) => {
                if (item.access.includes(role)) {
                  // const isActive = pathname === item.href;
                  // const isActive = item.activePaths
                  //   ? item.activePaths.some((path: string) =>
                  //       pathname.startsWith(path),
                  //     )
                  //   : pathname === item.href;

                  const isActive = item.activePaths
                    ? item.activePaths.some(
                        (path: string) =>
                          pathname === path || pathname.startsWith(`${path}/`),
                      )
                    : pathname === item.href;

                  return (
                    <Link
                      href={item.href}
                      key={item.name}
                      className={`flex items-center justify-center lg:justify-start gap-4 py-2 md:px-2 rounded-md transition-colors  ${
                        isActive
                          ? 'bg-blue-500 text-white'
                          : 'text-muted-foreground hover:bg-blue-600/10'
                      }`}
                    >
                      <SidebarIcon Icon={item.icon} />
                      <span className="hidden lg:block">{item.name}</span>
                    </Link>
                  );
                }
                return null;
              })}
            </div>
          ))}
        </div>
      </div>
      {/* <LogoutButton /> */}
    </Card>
  );
};
