# Project rules

- Keep original revision-note content and library filtering in the browser-safe study-materials module, separate from the portal screen, so the same materials serve browsing, reading and downloads.
- Keep the study library as a focused bookshelf component; bundled notes are read-only content and must not imply persistent user uploads.
- Store imported originals and page previews as asset pointers; keep full extracted slide/page text separate from their catalog metadata so reading never truncates long presentations.
- Render imported documents with the dedicated paginated reader, preserving PDF page images and original-file downloads rather than treating presentations as generated notes.
- Keep student identity in the root student-session provider and scope query keys to the authenticated UUID; this prevents records leaking across sign-in changes.
- Store per-material progress and notes in student_materials, profiles in profiles, and submitted scores in quiz_attempts with owner-only RLS; browser storage is not durable student data.
- Grade the fixed fundamentals quiz through an authenticated server function and matching database score policy; clients cannot persist fabricated scores.
- Keep reading position controlled by StudentMaterial and serialize partial saved-record writes; page changes must not erase notes or completion state.

- Generate manual practice sets only through an authenticated AI Gateway server function using bundled source pages; validate exact source quotes before saving owner-scoped sets.
- Persist generation IDs and active status before inference, consume the SDK stream once, and never automatically replay uncertain AI outcomes; duplicate requests must read the saved job.
- Share practice-set bounds between the generation form and server validation, and keep short originals readable but ineligible for oversized generation; this prevents mismatched limits and fabricated source pages.
- Use one language catalog for generation validation and selectors, preserve source quotes in their original language, and reuse saved manual generation for test creation; this prevents fake translations and unsourced test papers.
- Translate only allowlisted portal labels, bundled catalog metadata and fixed quiz displays on explicit language application; never send student identity or notes for translation, and retain canonical answer values for scoring.
- Start browser speech recognition and read-aloud only from student actions, keep text and manual submission available, and stop speech on unmount; this preserves accessible alternatives without involuntary microphone access.

- Use the robotics-materials catalog for portal browsing and classify uploaded applications within the three robotics domains; retain all original files while excluding unrelated starter notes.
- Centralize sign-out in the student-session provider, cancel identity-scoped reads before clearing their cache, and replace navigation history; student changes must never retain prior private screens.
- Keep password recovery on a public dedicated route, allow password updates only after a recovery session, and preserve email confirmation and managed provider sign-in.
