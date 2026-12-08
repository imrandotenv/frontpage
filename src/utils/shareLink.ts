import { DEFAULT_FORM_DATA, StudentFormData, TemplateId } from "@/types";
import { SITE_URL } from "@/constants/site";

const VALID_TEMPLATES: readonly TemplateId[] = [
  "classic",
  "modern",
  "lab",
  "minimal",
  "technical",
  "executive",
];

/**
 * Builds a privacy-safe classmate setup link containing only non-personal
 * template, institution, coursework, and subject fields.
 * Strictly excludes studentName and universityRollNo.
 */
export function buildSubjectShareUrl(
  data: StudentFormData,
  baseUrl = SITE_URL
): string {
  const params = new URLSearchParams();

  if (data.templateId) {
    params.set("tpl", data.templateId);
  }
  if (
    data.collegeName?.trim() &&
    data.collegeName.trim() !== DEFAULT_FORM_DATA.collegeName
  ) {
    params.set("college", data.collegeName.trim());
  }
  if (
    data.affiliation?.trim() &&
    data.affiliation.trim() !== DEFAULT_FORM_DATA.affiliation
  ) {
    params.set("aff", data.affiliation.trim());
  }
  if (data.course?.trim()) {
    params.set("course", data.course.trim());
  }
  if (data.stream?.trim()) {
    params.set("stream", data.stream.trim());
  }
  if (data.semester?.trim()) {
    params.set("sem", data.semester.trim());
  }
  if (data.year?.trim()) {
    params.set("year", data.year.trim());
  }
  if (data.session?.trim()) {
    params.set("session", data.session.trim());
  }
  if (data.paperName?.trim()) {
    params.set("paper", data.paperName.trim());
  }
  if (data.paperCode?.trim()) {
    params.set("code", data.paperCode.trim());
  }

  const query = params.toString();
  const cleanBase = baseUrl.replace(/\/$/, "");
  return query ? `${cleanBase}/?${query}` : cleanBase;
}

/**
 * Parses URL search parameters shared by a CR into non-personal StudentFormData overrides.
 */
export function parseSubjectShareParams(search: string): {
  updates: Partial<StudentFormData>;
  hasSubjectParams: boolean;
} {
  if (!search) {
    return { updates: {}, hasSubjectParams: false };
  }

  const params = new URLSearchParams(search);
  const updates: Partial<StudentFormData> = {};

  const tpl = params.get("tpl")?.trim() as TemplateId | undefined;
  if (tpl && VALID_TEMPLATES.includes(tpl)) {
    updates.templateId = tpl;
  }

  const college = params.get("college")?.trim();
  if (college) updates.collegeName = college;

  const aff = params.get("aff")?.trim();
  if (aff) updates.affiliation = aff;

  const course = params.get("course")?.trim();
  if (course) updates.course = course;

  const stream = params.get("stream")?.trim();
  if (stream) updates.stream = stream;

  const sem = params.get("sem")?.trim();
  if (sem) updates.semester = sem;

  const year = params.get("year")?.trim();
  if (year) updates.year = year;

  const session = params.get("session")?.trim();
  if (session) updates.session = session;

  const paper = params.get("paper")?.trim();
  if (paper) updates.paperName = paper;

  const code = params.get("code")?.trim();
  if (code) updates.paperCode = code;

  return {
    updates,
    hasSubjectParams: Object.keys(updates).length > 0,
  };
}
