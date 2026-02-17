import { Dumbbell } from 'lucide-react';
import type { SVGProps } from 'react';

export function Logo(props: SVGProps<SVGSVGElement>) {
  return (
    <div className="flex items-center gap-2" {...props}>
      <Dumbbell className="h-8 w-8 text-primary" />
      <h1 className="text-2xl font-bold text-primary-foreground">SmartSleeve</h1>
    </div>
  );
}

export function MuscleGroupsIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      {...props}
    >
      <path d="M12 5C8.69 5 6 7.69 6 11v5a6 6 0 0 0 12 0v-5c0-3.31-2.69-6-6-6Z" />
      <path d="M9 11v5" />
      <path d="M15 11v5" />
      <path d="M7.5 13.5c-1.5 0-2.5-1-2.5-2.5" />
      <path d="M16.5 13.5c1.5 0 2.5-1 2.5-2.5" />
    </svg>
  );
}
