"use strict";
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __export = (target, all) => {
  for (var name in all)
    __defProp(target, name, { get: all[name], enumerable: true });
};
var __copyProps = (to, from, except, desc) => {
  if (from && typeof from === "object" || typeof from === "function") {
    for (let key of __getOwnPropNames(from))
      if (!__hasOwnProp.call(to, key) && key !== except)
        __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
  }
  return to;
};
var __toCommonJS = (mod) => __copyProps(__defProp({}, "__esModule", { value: true }), mod);

// build-local/owrp/src/school.ts
var school_exports = {};
__export(school_exports, {
  advanceYear: () => advanceYear,
  compileCurriculum: () => compileCurriculum,
  completeLesson: () => completeLesson,
  createStudent: () => createStudent,
  houses: () => houses,
  sortStudent: () => sortStudent
});
module.exports = __toCommonJS(school_exports);
var houses = Object.freeze(["gryffindor", "hufflepuff", "ravenclaw", "slytherin"]);
var compiled = /* @__PURE__ */ new WeakSet();
function requireCondition(condition, code) {
  if (!condition) throw new Error(code);
}
function record(value) {
  requireCondition(value !== null && typeof value === "object" && !Array.isArray(value), "INVALID_RECORD");
}
function identifier(value) {
  requireCondition(typeof value === "string" && /^[A-Za-z][A-Za-z0-9:_-]{0,63}$/.test(value) && !["constructor", "prototype", "__proto__"].includes(value), "INVALID_IDENTIFIER");
}
function year(value) {
  requireCondition(Number.isSafeInteger(value) && Number(value) >= 1 && Number(value) <= 7, "INVALID_YEAR");
}
function strings(value) {
  requireCondition(Array.isArray(value) && value.length <= 512, "INVALID_LIST");
  for (const item of value) identifier(item);
  requireCondition(new Set(value).size === value.length, "DUPLICATE_VALUE");
}
function freezeStudent(value) {
  return Object.freeze({ ...value, completedLessons: Object.freeze([...value.completedLessons]), spells: Object.freeze([...value.spells]) });
}
function validateStudent(value) {
  record(value);
  requireCondition(value.version === 1, "UNSUPPORTED_STATE_VERSION");
  requireCondition(Number.isSafeInteger(value.characterId) && Number(value.characterId) > 0, "INVALID_CHARACTER");
  year(value.year);
  requireCondition(value.house === null || houses.includes(value.house), "INVALID_HOUSE");
  strings(value.completedLessons);
  strings(value.spells);
  requireCondition(value.house !== null || value.completedLessons.length === 0 && value.spells.length === 0 && value.year === 1, "INVALID_UNSORTED_STATE");
}
function validateProgress(student, curriculum) {
  validateStudent(student);
  requireCondition(compiled.has(curriculum), "UNCOMPILED_CURRICULUM");
  const spells = /* @__PURE__ */ new Set();
  for (const id of student.completedLessons) {
    const lesson = curriculum.lessons.find((item) => item.id === id);
    requireCondition(lesson && lesson.year <= student.year, "INVALID_LESSON_HISTORY");
    requireCondition(lesson.prerequisites.every((item) => student.completedLessons.includes(item)), "INVALID_PREREQUISITE_HISTORY");
    spells.add(lesson.spell);
  }
  requireCondition(spells.size === student.spells.length && student.spells.every((item) => spells.has(item)), "INCONSISTENT_ENTITLEMENTS");
}
function teacher(actor) {
  requireCondition(actor?.verified === true && Array.isArray(actor.capabilities) && actor.capabilities.includes("school.teach"), "TEACHER_FORBIDDEN");
}
function compileCurriculum(input) {
  requireCondition(Array.isArray(input) && input.length > 0 && input.length <= 512, "INVALID_CURRICULUM");
  const lessons = input.map((value) => {
    record(value);
    identifier(value.id);
    identifier(value.spell);
    year(value.year);
    strings(value.prerequisites);
    requireCondition(typeof value.restricted === "boolean", "INVALID_RESTRICTION");
    return Object.freeze({ id: value.id, spell: value.spell, year: value.year, restricted: value.restricted, prerequisites: Object.freeze([...value.prerequisites]) });
  });
  const byId = new Map(lessons.map((item) => [item.id, item]));
  requireCondition(byId.size === lessons.length, "DUPLICATE_LESSON");
  requireCondition(new Set(lessons.map((item) => item.spell)).size === lessons.length, "DUPLICATE_SPELL");
  const visited = /* @__PURE__ */ new Set(), visiting = /* @__PURE__ */ new Set();
  function visit(lesson) {
    requireCondition(!visiting.has(lesson.id), "CYCLIC_PREREQUISITE");
    if (visited.has(lesson.id)) return;
    visiting.add(lesson.id);
    for (const id of lesson.prerequisites) {
      const parent = byId.get(id);
      requireCondition(parent && parent.year <= lesson.year, "INVALID_PREREQUISITE");
      visit(parent);
    }
    visiting.delete(lesson.id);
    visited.add(lesson.id);
  }
  lessons.forEach(visit);
  const result = Object.freeze({ lessons: Object.freeze(lessons) });
  compiled.add(result);
  return result;
}
function createStudent(characterId) {
  const result = { version: 1, characterId, year: 1, house: null, completedLessons: [], spells: [] };
  validateStudent(result);
  return freezeStudent(result);
}
function sortStudent(student, house) {
  validateStudent(student);
  requireCondition(student.house === null, "ALREADY_SORTED");
  requireCondition(houses.includes(house), "INVALID_HOUSE");
  return freezeStudent({ ...student, house });
}
function completeLesson(student, lessonId, actor, curriculum) {
  teacher(actor);
  validateProgress(student, curriculum);
  const lesson = curriculum.lessons.find((item) => item.id === lessonId);
  requireCondition(lesson, "UNKNOWN_LESSON");
  requireCondition(student.house !== null, "NOT_SORTED");
  requireCondition(!lesson.restricted || actor.capabilities.includes("school.teach.restricted"), "RESTRICTED_LESSON");
  requireCondition(student.year >= lesson.year && lesson.prerequisites.every((item) => student.completedLessons.includes(item)), "PREREQUISITES_NOT_MET");
  if (student.completedLessons.includes(lesson.id)) return freezeStudent(student);
  return freezeStudent({ ...student, completedLessons: [...student.completedLessons, lesson.id], spells: [...student.spells, lesson.spell] });
}
function advanceYear(student, requiredLessons, actor, curriculum) {
  teacher(actor);
  validateProgress(student, curriculum);
  strings(requiredLessons);
  requireCondition(student.house !== null && student.year < 7, "CANNOT_ADVANCE");
  requireCondition(requiredLessons.length > 0 && requiredLessons.every((id) => student.completedLessons.includes(id)), "ADVANCEMENT_REQUIREMENTS_NOT_MET");
  requireCondition(requiredLessons.some((id) => curriculum.lessons.find((lesson) => lesson.id === id)?.year === student.year), "CURRENT_YEAR_LESSON_REQUIRED");
  return freezeStudent({ ...student, year: student.year + 1 });
}
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  advanceYear,
  compileCurriculum,
  completeLesson,
  createStudent,
  houses,
  sortStudent
});
