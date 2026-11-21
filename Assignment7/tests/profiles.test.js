import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const profilesFile = new URL(
  "../public/data/profiles.json",
  import.meta.url
);

const profiles = JSON.parse(
  readFileSync(profilesFile, "utf8")
);

test("Sample profiles are a nonempty array", () => {
  assert.ok(
    Array.isArray(profiles),
    "Profiles must be an array."
  );

  assert.ok(
    profiles.length > 0,
    "Include at least one sample profile."
  );
});

test("Profile IDs are positive integers and unique", () => {
  for (const profile of profiles) {
    assert.ok(
      Number.isInteger(profile.id) && profile.id > 0,
      "Every profile must have a positive integer ID."
    );
  }

  const ids = profiles.map((profile) => profile.id);

  assert.equal(
    new Set(ids).size,
    ids.length,
    "Profile IDs must not repeat."
  );
});

test("Each profile has a nonempty name", () => {
  for (const profile of profiles) {
    assert.equal(
      typeof profile.name,
      "string",
      "Names must be strings."
    );

    assert.ok(
      profile.name.trim().length > 0,
      "Names must not be empty or contain only spaces."
    );
  }
});

test("Each profile has a nonempty classes array", () => {
  for (const profile of profiles) {
    assert.ok(
      Array.isArray(profile.classes),
      "Classes must be an array."
    );

    assert.ok(
      profile.classes.length > 0,
      "Each sample profile must include at least one class."
    );
  }
});

test("Class codes are nonempty strings", () => {
  for (const profile of profiles) {
    assert.ok(
      Array.isArray(profile.classes),
      "Classes must be an array."
    );

    for (const classCode of profile.classes) {
      assert.equal(
        typeof classCode,
        "string",
        "Class codes must be strings."
      );

      assert.ok(
        classCode.trim().length > 0,
        "Class codes must not be empty or contain only spaces."
      );
    }
  }
});
