const normalizeMode = (value) => {
  if (!value) return null;
  return value === 'readonly' || value === 'view' ? 'readonly' : 'edit';
};

/**
 * The mode a form opens in. An explicit `mode` wins; a new record starts in edit mode (as Reform
 * opens new records); an existing record opens in `interaction.defaultMode`.
 * @param {{ mode?: string, recordKind?: 'new' | 'existing', defaultMode?: string }} [options]
 * @returns {'edit' | 'readonly'}
 */
export function resolveInitialMode({ mode, recordKind, defaultMode } = {}) {
  return (
    normalizeMode(mode) || (recordKind === 'new' ? 'edit' : normalizeMode(defaultMode)) || 'edit'
  );
}
