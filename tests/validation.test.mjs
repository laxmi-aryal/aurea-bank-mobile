import assert from "node:assert/strict";
import test from "node:test";
import {
  normalizeAcademicIdentifier,
  required,
  runValidators,
  validateAcademicEmail,
  validateContactEmail,
  validateEmail,
  validateNif,
  validatePassword,
  validatePhone,
  validatePin,
  validatePostalCode,
} from "../src/utils/validation.js";

test("required rejects empty or whitespace strings", () => {
  assert.ok(required("", "Name"));
  assert.ok(required("   ", "Name"));
  assert.equal(required("Mariana", "Name"), null);
});

test("institutional email validation accepts Aurea University addresses only", () => {
  assert.equal(validateEmail("a00001@students.aurea.edu"), null);
  assert.equal(validateEmail("staff@aurea.edu"), null);
  assert.equal(
    normalizeAcademicIdentifier("A00001@STUDENTS.AUREA.EDU"),
    "a00001@students.aurea.edu"
  );
  assert.ok(validateEmail("a00001@aurea.edu.example.com"));
  assert.ok(validateEmail(""));
});

test("new registrations require role-specific Aurea University domain", () => {
  assert.equal(validateAcademicEmail("a00001@students.aurea.edu", "Student"), null);
  assert.ok(validateAcademicEmail("a00001@aurea.edu", "Student"));

  for (const role of ["Professor", "Staff", "Researcher"]) {
    assert.equal(validateAcademicEmail("name@aurea.edu", role), null);
    assert.ok(validateAcademicEmail("name@students.aurea.edu", role));
  }
  assert.ok(validateAcademicEmail("name@aurea.edu.example.com", "Researcher"));
});

test("password, PIN, NIF, phone, contact email, and postal code validators", () => {
  assert.ok(validatePassword("short1"));
  assert.ok(validatePassword("onlyletters"));
  assert.ok(validatePassword("12345678"));
  assert.equal(validatePassword("ValidPass1"), null);

  assert.ok(validatePin("123"));
  assert.ok(validatePin("12ab"));
  assert.equal(validatePin("1234"), null);

  assert.ok(validateNif("12345"));
  assert.equal(validateNif("999999990"), null);

  assert.ok(validatePhone("812345678"));
  assert.equal(validatePhone("912 345 678"), null);

  assert.ok(validateContactEmail("not-an-email"));
  assert.equal(validateContactEmail("user@example.com"), null);

  assert.equal(validatePostalCode(""), null);
  assert.ok(validatePostalCode("1000000"));
  assert.equal(validatePostalCode("1000-000"), null);
});

test("runValidators aggregates only failing fields", () => {
  const errors = runValidators({
    name: () => required("", "Name"),
    pin: () => validatePin("1234"),
    password: () => validatePassword("abc"),
  });
  assert.deepEqual(Object.keys(errors), ["name", "password"]);
});
