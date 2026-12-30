import { buildFormRecordSnapshot, expandBuildingPlanSchema } from 'form0-core';
import { uuidv7 } from '../lib/record-utils.js';

/**
 * A form's start record (its registry entry's `loadStartRecord`), opened as a new record: the
 * renderer's snapshot of it, with a new id on every row and no times. Saved rows are found by
 * their ids, so two records started from the same example must not share them.
 * @param {object} schema The form's schema.
 * @param {object} record The start record, as Submit saves a record.
 * @param {() => string} [createId] Makes a row id.
 */
export function startSnapshot(schema, record, createId = uuidv7) {
  const { raw_values, repeatable } = buildFormRecordSnapshot(
    expandBuildingPlanSchema(schema).schema,
    record
  );
  return { raw_values, repeatable: withNewIds(repeatable, createId) };
}

function withNewIds(repeatable, createId) {
  return Object.fromEntries(
    Object.entries(repeatable || {}).map(([key, rows]) => [
      key,
      rows.map((row) => ({
        ...row,
        id: createId(),
        repeatable: withNewIds(row.repeatable, createId),
      })),
    ])
  );
}
