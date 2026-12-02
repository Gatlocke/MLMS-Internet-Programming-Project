export type ProfileInput = {
  name: string;
  classes: string[];
};

type ValidationResult =
  | { ok: true; value: ProfileInput }
  | { ok: false; error: string };

export function validateProfile(body: unknown): ValidationResult {
  if (typeof body !== "object" || body === null || Array.isArray(body)) {
    return { ok: false, error: "Send a JSON object with name and classes." };
  }

  const input = body as Record<string, unknown>;

  if (Object.keys(input).some((key) => key !== "name" && key !== "classes")) {
    return { ok: false, error: "Only name and classes may be submitted." };
  }

  if (typeof input.name !== "string") {
    return { ok: false, error: "Name must be a string." };
  }

  const name = input.name.trim();

  if (name.length < 1 || name.length > 120 || name.includes("\u0000")) {
    return { ok: false, error: "Name must contain 1 to 120 characters and no null characters." };
  }

  if (
    !Array.isArray(input.classes) ||
    input.classes.length < 1 ||
    input.classes.length > 20
  ) {
    return { ok: false, error: "Classes must be an array of 1 to 20 class codes." };
  }

  const classes: string[] = [];

  for (const code of input.classes) {
    if (typeof code !== "string") {
      return { ok: false, error: "Every class code must be a string." };
    }

    const trimmed = code.trim();

    if (trimmed.length < 1 || trimmed.length > 30 || trimmed.includes("\u0000")) {
      return { ok: false, error: "Each class code must contain 1 to 30 characters and no null characters." };
    }

    classes.push(trimmed);
  }

  return {
    ok: true,
    value: { name, classes: [...new Set(classes)] },
  };
}
// Study group input validation

export type GroupInput = {
  name: string;
  class_code: string;
};

type GroupValidationResult =
  | { ok: true; value: GroupInput }
  | { ok: false; error: string };

export function validateGroup(body: unknown): GroupValidationResult {
  if (typeof body !== "object" || body === null || Array.isArray(body)) {
    return {
      ok: false,
      error: "Send a JSON object with name and class_code.",
    };
  }

  const input = body as Record<string, unknown>;

  if (
    Object.keys(input).some(
      (key) => key !== "name" && key !== "class_code"
    )
  ) {
    return {
      ok: false,
      error: "Only name and class_code may be submitted.",
    };
  }

  if (typeof input.name !== "string") {
    return {
      ok: false,
      error: "Group name must be a string.",
    };
  }

  if (typeof input.class_code !== "string") {
    return {
      ok: false,
      error: "Class code must be a string.",
    };
  }

  const name = input.name.trim();
  const class_code = input.class_code.trim();

  if (
    name.length < 1 ||
    name.length > 120 ||
    name.includes("\u0000")
  ) {
    return {
      ok: false,
      error: "Group name must contain 1 to 120 characters and no null characters.",
    };
  }

  if (
    class_code.length < 1 ||
    class_code.length > 30 ||
    class_code.includes("\u0000")
  ) {
    return {
      ok: false,
      error: "Class code must contain 1 to 30 characters and no null characters.",
    };
  }

  return {
    ok: true,
    value: { name, class_code },
  };
}