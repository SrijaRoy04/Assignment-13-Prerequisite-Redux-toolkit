import React from 'react';
import { Loader2 } from 'lucide-react';

export default function LoadingState({ label = 'Loading records...' }) {
  return (
    <div className="flex flex-col items-center justify-center py-14 px-6 gap-3 text-slate-500">
      <Loader2 className="h-7 w-7 animate-spin text-indigo-600" />
      <p className="text-sm font-medium">{label}</p>
    </div>
  );
}
