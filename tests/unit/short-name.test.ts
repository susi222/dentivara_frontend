import { expect, it } from "vitest";
import { shortSchoolName } from "@/lib/schools/short-name";

it.each([
  ["University of Michigan School of Dentistry", "U. of Michigan"],
  [
    "University of California, Los Angeles School of Dentistry",
    "U. of California, Los Angeles",
  ],
  [
    "The University of Iowa College of Dentistry & Dental Clinics",
    "U. of Iowa",
  ],
  [
    "University of Missouri Kansas City - School of Dentistry",
    "U. of Missouri Kansas City",
  ],
  [
    "A.T. Still Missouri School of Dentistry and Oral Health",
    "A.T. Still Missouri",
  ],
  ["Harvard School of Dental Medicine", "Harvard"],
  ["Ponce Health Sciences University", "Ponce Health Sciences University"],
  ["School of Dentistry", "School of Dentistry"],
])("shortens %s", (name, short) => {
  expect(shortSchoolName(name)).toBe(short);
});
