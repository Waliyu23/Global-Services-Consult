-- =============================================================================
-- Restrict opportunity types and blog categories to fixed lists.
--   Opportunity types: Scholarship, Course, Internship, Fellowship, Conference,
--                      Exchange, Job
--   Blog categories:   Visa Tips, Scholarship Updates, Study Abroad, Travel Advice
-- Keep in sync with src/types/content.ts. Safe to run more than once.
-- If it fails, some existing row uses another value: change that row first.
-- =============================================================================

alter table public.opportunities drop constraint if exists opportunities_type_check;
alter table public.opportunities
  add constraint opportunities_type_check
  check (type in ('Scholarship', 'Course', 'Internship', 'Fellowship', 'Conference', 'Exchange', 'Job'));

alter table public.blog_posts drop constraint if exists blog_posts_category_allowed;
alter table public.blog_posts
  add constraint blog_posts_category_allowed
  check (category in ('Visa Tips', 'Scholarship Updates', 'Study Abroad', 'Travel Advice'));
