import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { expandBuildingPlanSchema, readBuildingPlanRecord } from "form0-core";
import { startSnapshot } from "../src/forms/start-record.js";

const folder = new URL("../src/forms/building-condition-survey/", import.meta.url);
const schema = JSON.parse(await readFile(new URL("schema.json", folder)));
const record = JSON.parse(await readFile(new URL("start-record.json", folder)));

const rowIds = (repeatable) =>
  Object.values(repeatable || {}).flatMap((rows) =>
    rows.flatMap((row) => [row.id, ...rowIds(row.repeatable)]),
  );

test("a start record opens as a new record: every row a new id, no times", () => {
  let serial = 0;
  const first = startSnapshot(schema, record, () => `first-${++serial}`);
  const ids = rowIds(first.repeatable);
  assert.ok(ids.length > 0);
  assert.equal(new Set(ids).size, ids.length);
  assert.ok(ids.every((id) => id.startsWith("first-")));
  assert.equal(first.timestamps, undefined);
  const second = startSnapshot(schema, record);
  assert.ok(rowIds(second.repeatable).every((id) => !ids.includes(id)));
});

test("the plan reads back the same from a start record opened with new ids", () => {
  const meta = expandBuildingPlanSchema(schema).buildingPlanMeta[0];
  const snapshot = startSnapshot(schema, record);
  const plan = readBuildingPlanRecord({
    meta,
    record: { values: snapshot.raw_values, repeatable: snapshot.repeatable },
  });
  assert.deepEqual(plan.floors.map((floor) => floor.rooms.length), [4, 4]);
  assert.deepEqual(
    plan.floors.map((floor) => floor.walls.flatMap((wall) => wall.doors).length),
    [5, 3],
  );
});

// Node can't import the registry, whose JSON imports Metro resolves: read as text.
test("the survey's registry entry opens the example", async () => {
  const registry = await readFile(new URL("../src/forms/registry.js", import.meta.url), "utf8");
  assert.match(
    registry,
    /import (\w+) from "\.\/building-condition-survey\/start-record\.json";[\s\S]*id: "building-condition-survey",[\s\S]*loadStartRecord: async \(\) => \1,/,
  );
});
