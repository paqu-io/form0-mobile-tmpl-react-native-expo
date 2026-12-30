import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import {
  buildFormRecordSnapshot,
  createBuildingPlanSession,
  createFormEngine,
  expandBuildingPlanSchema,
  readBuildingPlanRecord,
  validateSchema,
} from "form0-core";
import { starterForms } from "../src/forms/catalog.js";

const schemas = new Map();
for (const form of starterForms) {
  schemas.set(
    form.id,
    JSON.parse(await readFile(new URL(`../src/forms/${form.id}/schema.json`, import.meta.url))),
  );
}

function engineFor(id, initialValues = {}, path = []) {
  const engine = createFormEngine({
    schema: schemas.get(id),
    initialValues,
    eventScope: { instancePath: path },
  });
  engine.eval();
  return engine;
}

function dispatch(engine, type, field) {
  const result = engine.triggerDetailed(type, field);
  assert.deepEqual(result.issues, []);
  return result;
}

const row = (key, index = 0) => ({
  repeatableKey: key,
  instanceId: `test-${key}-${index}`,
  index,
  identity: "id",
});

test("three distinct starter schemas validate, match the catalogue, and evaluate cleanly", () => {
  assert.equal(schemas.size, 3);
  for (const form of starterForms) {
    const schema = schemas.get(form.id);
    assert.equal(schema.form.id, form.id);
    assert.equal(schema.form.name, form.title);
    assert.doesNotThrow(() => validateSchema(schema.form));
    assert.deepEqual(engineFor(form.id).getDiagnostics(), []);
    assert.deepEqual(dispatch(engineFor(form.id), "load-record").operations, []);
  }
});

test("uncertain nature identification reveals required notes and presents guidance", () => {
  const engine = engineFor("nature-observation", { identification_confidence: "uncertain" });
  const state = engine.getState();
  assert.equal(state.visible.identification_notes, true);
  assert.equal(state.required.identification_notes, true);
  const { operations } = dispatch(engine, "change", "identification_confidence");
  assert.equal(operations.length, 1);
  assert.equal(operations[0].operation, "ALERT");
  assert.equal(operations[0].params.title, "Identification notes");
  engine.setValue("identification_notes", "Small brown bird with a pale stripe above the eye.");
  assert.equal(engine.getState().errors.identification_notes, undefined);
  engine.setValue("identification_confidence", "confident");
  assert.equal(engine.getState().visible.identification_notes, false);
  assert.deepEqual(dispatch(engine, "change", "identification_confidence").operations, []);
});

test("equipment copies a contact only on request and keeps it editable", () => {
  const engine = engineFor("equipment-checkout", {
    borrower_name: "Alex Morgan",
    copy_borrower: "no",
    collection_contact: "Sam Rivera",
  });
  assert.deepEqual(dispatch(engine, "change", "copy_borrower").operations, []);
  engine.setValue("copy_borrower", "yes");
  const { operations } = dispatch(engine, "change", "copy_borrower");
  assert.deepEqual(
    operations.map((op) => op.params),
    [{ fieldDataName: "collection_contact", valueToSet: "Alex Morgan" }],
  );
  engine.setValue(operations[0].params.fieldDataName, operations[0].params.valueToSet);
  engine.setValue("collection_contact", "Pat Lee");
  assert.equal(engine.getState().values.collection_contact, "Pat Lee");
});

test("equipment duration and date validation recover after correcting the return date", () => {
  const engine = engineFor("equipment-checkout", {
    checkout_on: "2026-01-10",
    expected_return_on: "2026-01-09",
  });
  assert.equal(dispatch(engine, "validate-record").validationIssues.length, 1);
  engine.setValue("expected_return_on", "2026-01-13");
  assert.equal(engine.getState().values.planned_loan_days, 3);
  assert.deepEqual(dispatch(engine, "validate-record").validationIssues, []);
  assert.deepEqual(engine.getDiagnostics(), []);
});

test("equipment item events run in row scope and damage notes are required while shown", () => {
  const engine = engineFor("equipment-checkout", { item_condition: "damaged", damage_notes: "" }, [
    row("equipment_items"),
  ]);
  assert.equal(dispatch(engine, "change", "item_condition").operations[0].operation, "ALERT");
  const state = engine.getState();
  assert.equal(state.visible.damage_notes, true);
  assert.equal(state.required.damage_notes, true);
  // The engine's required check covers the notes, so no row validation event is needed.
  assert.deepEqual(dispatch(engine, "validate-repeatable", "equipment_items").validationIssues, []);
  engine.setValue("damage_notes", "Existing scratch on the case.");
  assert.equal(engine.getState().errors.damage_notes, undefined);
});

test("building survey condition, contact action, optional plan, and dates behave together", () => {
  const engine = engineFor("building-condition-survey", {
    overall_condition: "urgent",
    assessor: "Alex Morgan",
    copy_assessor: "yes",
    inspection_on: "2026-01-10",
    follow_up_on: "2026-01-09",
  });
  assert.equal(engine.getState().visible.urgent_details, true);
  assert.equal(engine.getState().required.urgent_details, true);
  assert.equal(engine.getState().visible.building_plan, false);
  assert.equal(dispatch(engine, "change", "overall_condition").operations[0].operation, "ALERT");
  assert.equal(
    dispatch(engine, "change", "copy_assessor").operations[0].params.valueToSet,
    "Alex Morgan",
  );
  assert.equal(dispatch(engine, "validate-record").validationIssues.length, 1);
  engine.setValue("follow_up_on", "2026-01-11");
  assert.deepEqual(dispatch(engine, "validate-record").validationIssues, []);
  engine.setValue("include_plan", "yes");
  assert.equal(engine.getState().visible.building_plan, true);
});

test("room calculations use parent references and urgent nested observations validate locally", () => {
  const roomEngine = engineFor(
    "building-condition-survey",
    { building_ref: "BLD-001", room_reference: "Kitchen", room_length_m: 4, room_width_m: 3 },
    [row("rooms")],
  );
  assert.equal(roomEngine.getState().values.room_area_m2, 12);
  assert.equal(roomEngine.getState().values.survey_reference, "BLD-001 / Kitchen");
  assert.deepEqual(roomEngine.getDiagnostics(), []);
  const finding = engineFor(
    "building-condition-survey",
    { finding_priority: "urgent", next_action: "" },
    [row("rooms"), row("findings")],
  );
  assert.equal(dispatch(finding, "change", "finding_priority").operations[0].operation, "ALERT");
  assert.equal(dispatch(finding, "validate-repeatable", "findings").validationIssues.length, 1);
  finding.setValue("next_action", "Arrange a follow-up visit.");
  assert.deepEqual(dispatch(finding, "validate-repeatable", "findings").validationIssues, []);
});

test("all supporting-image references resolve to bundled PNG assets", async () => {
  const manifest = JSON.parse(await readFile(new URL("../package.json", import.meta.url)));
  const directory = manifest.name.includes("mobile") ? "assets" : "public";
  const references = new Set();
  function visit(value) {
    if (!value || typeof value !== "object") return;
    if (value.supporting_image) references.add(value.supporting_image_path);
    Object.values(value).forEach(visit);
  }
  for (const schema of schemas.values()) visit(schema);
  assert.ok(references.size);
  for (const reference of references) {
    const bytes = await readFile(
      new URL(`../${directory}/supporting-images/${reference}`, import.meta.url),
    );
    assert.equal(bytes.subarray(0, 8).toString("hex"), "89504e470d0a1a0a");
  }
});

// The survey's plan (2026-12-13): its own fields in the plan's elements, and an example plan the
// survey starts from. A plan field's name in the expanded form is internal; the schema's events,
// calculations and conditions use the names written in the schema.
const survey = schemas.get("building-condition-survey");
const surveyPlan = expandBuildingPlanSchema(survey).buildingPlanMeta[0];
const planName = (node, name) =>
  surveyPlan.repeatablesByNodeKey[node].fieldsByOriginalDataName[name]?.dataName ?? name;
const choiceValue = (value) => value?.choice?.[0]?.value ?? value?.other?.[0]?.label ?? null;
// The observations list in a room, and its fields.
const observations = surveyPlan.repeatablesByNodeKey.rooms.fieldsByOriginalDataName.plan_observations;
const observationName = (name) =>
  observations.children.find((entry) => entry.originalDataName === name).dataName;
// An entry engine runs in its rows' scope: the plan's elements down to the one it edits.
const nodeRow = (node) => row(surveyPlan.repeatablesByNodeKey[node].preferredKey);
const inPlan = (...nodes) => ["floors", ...nodes].map(nodeRow);

async function startRecord(id) {
  try {
    return JSON.parse(
      await readFile(new URL(`../src/forms/${id}/start-record.json`, import.meta.url)),
    );
  } catch (error) {
    if (error.code === "ENOENT") return null;
    throw error;
  }
}

async function startPlan() {
  const record = await startRecord("building-condition-survey");
  assert.ok(record, "the survey has a start record");
  const snapshot = buildFormRecordSnapshot(expandBuildingPlanSchema(survey).schema, record);
  const plan = readBuildingPlanRecord({
    meta: surveyPlan,
    record: { values: snapshot.raw_values, repeatable: snapshot.repeatable },
  });
  return { snapshot, plan };
}

test("only the survey starts from an example: a house of two floors, with a boiler", async () => {
  assert.equal(await startRecord("nature-observation"), null);
  assert.equal(await startRecord("equipment-checkout"), null);
  const { snapshot, plan } = await startPlan();
  assert.equal(choiceValue(snapshot.raw_values.include_plan), "yes");
  assert.deepEqual(
    plan.floors.map((floor) => floor.rooms.map((room) => choiceValue(room.values.room_name))),
    [
      ["living_room", "kitchen", "Hall", "Toilet"],
      ["Main bedroom", "bedroom", "Landing", "Bathroom"],
    ],
  );
  const openings = (kind) =>
    plan.floors.map((floor) => floor.walls.flatMap((wall) => wall[kind]).length);
  assert.deepEqual(openings("doors"), [5, 3]);
  assert.deepEqual(openings("windows"), [6, 6]);
  const objects = plan.floors.flatMap((floor) => floor.rooms.flatMap((room) => room.objects));
  assert.deepEqual(
    objects.map((object) => choiceValue(object.values.object_category)),
    ["boiler"],
  );
});

test("the example answers only the plan: the form sets the rest, such as the date", async () => {
  const { form_values: answers } = await startRecord("building-condition-survey");
  const answered = Object.entries(answers).filter(([, value]) => value?.length !== 0);
  assert.deepEqual(
    answered.map(([name]) => name),
    ["include_plan", surveyPlan.repeatablesByNodeKey.floors.preferredKey],
  );
});

test("walls take the floor's typical material, and one wall keeps its own", async () => {
  const { plan } = await startPlan();
  const materials = plan.floors.flatMap((floor) => {
    assert.equal(choiceValue(floor.values.wall_material_default), "brick");
    return floor.walls.map((wall) => choiceValue(wall.properties.wall_material));
  });
  assert.equal(materials.filter((value) => value === "timber_frame").length, 1);
  assert.ok(materials.every((value) => ["brick", "timber_frame"].includes(value)));
  // A room drawn on a new floor takes that floor's material too.
  const session = createBuildingPlanSession({ properties: surveyPlan.properties });
  const stone = { choice: [{ value: "stone", label: "Stone" }], other: [] };
  const floorId = session.apply({
    type: "create_floor",
    values: { wall_material_default: stone },
  }).created.id;
  session.apply({ type: "create_room", floorId, rectangle: { x: 0, y: 0, width: 4, height: 3 } });
  for (const wall of session.getSnapshot().floors[0].walls)
    assert.equal(choiceValue(wall.properties.wall_material), "stone");
});

test("a wall side's damage details follow that side's condition; urgent damage asks for a photo", () => {
  const side = planName("walls", "wall_condition");
  const outside = planName("walls", "wall_condition_outside");
  const description = planName("walls", "damage_description");
  const outsideDescription = planName("walls", "damage_description_outside");
  // The outside side shows on an exterior wall: core sets its applicability flag.
  const applicable = JSON.stringify(
    surveyPlan.repeatablesByNodeKey.walls.fieldsByOriginalDataName.damage_description_outside.field
      .visible_conditions,
  ).match(/"field_id":"([^"]*applicable[^"]*)"/)[1];
  const flag = surveyPlan.repeatablesByNodeKey.walls.fields.find((entry) => entry.key === applicable);
  const engine = engineFor(
    "building-condition-survey",
    { [side]: "attention", [outside]: "good", [flag.dataName]: 1 },
    inPlan("rooms", "walls"),
  );
  assert.equal(engine.getState().visible[description], true);
  assert.equal(engine.getState().required[description], true);
  assert.equal(engine.getState().visible[planName("walls", "damage_photos")], true);
  assert.equal(engine.getState().visible[outsideDescription], false);
  engine.setValue(outside, "urgent");
  engine.eval();
  assert.equal(engine.getState().visible[outsideDescription], true);
  assert.equal(dispatch(engine, "change", outside).operations[0].operation, "ALERT");
  engine.setValue(side, "urgent");
  assert.equal(dispatch(engine, "change", side).operations[0].operation, "ALERT");
});

test("a room's finish to order is its area plus 10%, shown when the finish is replaced", () => {
  const order = planName("rooms", "finish_to_order_m2");
  const engine = engineFor(
    "building-condition-survey",
    {
      [planName("rooms", "room_area")]: 12.25,
      [planName("rooms", "replace_floor_finish")]: "yes",
    },
    inPlan("rooms"),
  );
  assert.equal(engine.getState().values[order], 13.48);
  assert.equal(engine.getState().visible[order], true);
  engine.setValue(planName("rooms", "replace_floor_finish"), "no");
  engine.eval();
  assert.equal(engine.getState().visible[order], false);
});

test("the plan's urgent observations need a next action, as Rooms surveyed's do", () => {
  const priority = observationName("plan_observation_priority");
  const engine = engineFor(
    "building-condition-survey",
    { [priority]: "urgent", [observationName("plan_next_action")]: "" },
    [...inPlan("rooms"), row(observations.key)],
  );
  assert.equal(dispatch(engine, "change", priority).operations[0].operation, "ALERT");
  const list = observations.dataName;
  assert.equal(dispatch(engine, "validate-repeatable", list).validationIssues.length, 1);
  engine.setValue(observationName("plan_next_action"), "Find the source of the damp.");
  assert.deepEqual(dispatch(engine, "validate-repeatable", list).validationIssues, []);
});

test("an object's service date is asked for a boiler", () => {
  const category = planName("objects", "object_category");
  const due = planName("objects", "service_due_on");
  const engine = engineFor(
    "building-condition-survey",
    { [category]: "boiler" },
    inPlan("rooms", "objects"),
  );
  assert.equal(engine.getState().visible[due], true);
  engine.setValue(category, "radiator");
  engine.eval();
  assert.equal(engine.getState().visible[due], false);
});

test("Rooms surveyed shows only without a building layout", () => {
  assert.equal(engineFor("building-condition-survey", { include_plan: "yes" }).getState().visible.rooms, false);
  assert.equal(engineFor("building-condition-survey", { include_plan: "no" }).getState().visible.rooms, true);
  assert.equal(engineFor("building-condition-survey").getState().visible.rooms, true);
});
