interface StatCardProps {
  title: string;
  value: string;
  change: string;
  icon: string;
}

export default function StatCard({ title, value, change, icon }: StatCardProps) {
  return (
    <div className='bg-surface border border-border rounded-lg p-6 hover:border-primary transition-colors'>
      <div className='flex items-start justify-between'>
        <div>
          <p className='text-foreground-muted text-sm font-medium'>{title}</p>
          <p className='text-3xl font-bold text-foreground mt-2'>{value}</p>
          <p className='text-accent text-sm mt-2'>{change}</p>
        </div>
        <span className='text-4xl'>{icon}</span>
      </div>
    </div>
  );
}
