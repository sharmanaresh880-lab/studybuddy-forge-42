import { test } from "node:test";
import assert from "node:assert/strict";
import { additionalStudyMaterials, filterStudyMaterials } from "./study-materials";

test("search finds notes by a concept inside the material, ignoring case and surrounding spaces", () => {
  const result = filterStudyMaterials(additionalStudyMaterials, "  WINDUP  ", "All subjects");
  assert.deepEqual(result.map((item) => item.subject), ["Process Control Systems"]);
});

test("subject filtering and search both apply", () => {
  assert.equal(filterStudyMaterials(additionalStudyMaterials, "MQTT", "Industrial IoT").length, 1);
  assert.equal(filterStudyMaterials(additionalStudyMaterials, "MQTT", "Industrial Safety").length, 0);
});

test("each added subject has unique material with an example and an answered self-check", () => {
  assert.equal(additionalStudyMaterials.length, 17);
  assert.equal(new Set(additionalStudyMaterials.map((item) => item.id)).size, 17);
  for (const material of additionalStudyMaterials) {
    assert.ok(material.content.includes("WORKED EXAMPLE\n"));
    assert.ok(material.content.includes("SELF-CHECK\n"));
    assert.ok(material.content.includes("ANSWER\n"));
    assert.ok(material.content.length > 900);
  }
});