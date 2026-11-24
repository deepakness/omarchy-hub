'use client';

interface FilterOption {
  value: string;
  label: string;
  count: number;
}

interface FilterBarProps {
  heading: string;
  allLabel: string;
  options: FilterOption[];
  selected: string | null;
  onSelect: (value: string | null) => void;
}

export default function FilterBar({
  heading,
  allLabel,
  options,
  selected,
  onSelect,
}: FilterBarProps) {
  const total = options.reduce((sum, option) => sum + option.count, 0);
  const baseClasses =
    'px-4 py-2 rounded-lg font-mono text-sm border-2 transition-all duration-200';
  const activeClasses = 'bg-blue text-background border-blue';
  const inactiveClasses =
    'bg-secondary text-foreground border-secondary hover:border-blue hover:bg-blue/10';

  return (
    <div className="mb-8">
      <h2 className="text-xl font-mono text-blue mb-4">{heading}</h2>
      <div className="flex flex-wrap gap-2" role="group" aria-label={heading}>
        <button
          type="button"
          onClick={() => onSelect(null)}
          aria-pressed={selected === null}
          className={`${baseClasses} ${selected === null ? activeClasses : inactiveClasses}`}
        >
          {allLabel} ({total})
        </button>
        {options.map((option) => (
          <button
            key={option.value}
            type="button"
            onClick={() => onSelect(option.value)}
            aria-pressed={selected === option.value}
            className={`${baseClasses} ${
              selected === option.value ? activeClasses : inactiveClasses
            }`}
          >
            {option.label} ({option.count})
          </button>
        ))}
      </div>
    </div>
  );
}
