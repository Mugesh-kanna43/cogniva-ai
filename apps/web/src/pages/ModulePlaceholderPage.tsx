import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, Layers } from 'lucide-react';
import { Badge, Card } from '../components/ui/Primitives';

interface ModulePlaceholderPageProps {
  moduleName: string;
  description: string;
  plannedFeatures: string[];
}

export const ModulePlaceholderPage: React.FC<ModulePlaceholderPageProps> = ({
  moduleName,
  description,
  plannedFeatures,
}) => {
  return (
    <Card className="p-6 sm:p-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-cogniva-primary/30 bg-cogniva-primary/15 text-cogniva-secondary">
            <Layers className="h-5 w-5" />
          </div>
          <div>
            <h2 className="text-lg font-semibold text-cogniva-text">{moduleName}</h2>
            <p className="text-xs text-cogniva-muted">{description}</p>
          </div>
        </div>
        <Badge tone="primary">Phase 1 Next Build Step</Badge>
      </div>

      <ul className="mt-6 grid gap-2.5 sm:grid-cols-2">
        {plannedFeatures.map((feature) => (
          <li
            key={feature}
            className="rounded-xl border border-cogniva-border bg-cogniva-cardAlt/60 px-3.5 py-2.5 text-sm text-cogniva-muted"
          >
            {feature}
          </li>
        ))}
      </ul>

      <div className="mt-6">
        <Link
          to="/dashboard"
          className="inline-flex items-center gap-2 rounded-xl border border-cogniva-border bg-cogniva-cardAlt px-4 py-2 text-xs font-medium text-cogniva-text hover:border-cogniva-secondary/40"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Return to Dashboard
        </Link>
      </div>
    </Card>
  );
};
