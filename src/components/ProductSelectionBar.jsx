import { memo } from 'react';

function ProductSelectionBar({
  selectedCount,
  allSelected,
  disabled,
  pending,
  error,
  onSelectAll,
  onFeature,
  onUnfeature,
  onDelete,
}) {
  return (
    <div className="mb-4 flex flex-wrap items-center gap-3 rounded-lg border border-slate-200 bg-white p-4">
      <label className="flex items-center gap-2 text-sm">
        <input
          type="checkbox"
          checked={allSelected}
          disabled={disabled}
          onChange={(event) => onSelectAll(event.target.checked)}
          className="h-4 w-4 accent-teal-700"
        />
        Select all on this page
      </label>
      <span className="text-sm text-slate-500">{selectedCount} selected on this page</span>
      <button
        type="button"
        disabled={disabled || !selectedCount || pending}
        onClick={onFeature}
        className="rounded border border-teal-700 px-3 py-1.5 text-sm font-medium text-teal-800 disabled:opacity-40"
      >
        Feature selected
      </button>
      <button
        type="button"
        disabled={disabled || !selectedCount || pending}
        onClick={onUnfeature}
        className="rounded border border-slate-300 px-3 py-1.5 text-sm font-medium disabled:opacity-40"
      >
        Unfeature selected
      </button>
      <button
        type="button"
        disabled={disabled || !selectedCount || pending}
        onClick={onDelete}
        className="rounded border border-red-200 px-3 py-1.5 text-sm font-medium text-red-700 disabled:opacity-40"
      >
        Delete selected
      </button>
      {error && <p role="alert" className="w-full text-sm text-red-700">{error}</p>}
    </div>
  );
}

export default memo(ProductSelectionBar);
