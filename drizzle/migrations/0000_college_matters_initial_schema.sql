-- Roles
create type public.app_role as enum ('admin');

create table public.user_roles (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete cascade not null,
  role public.app_role not null,
  unique (user_id, role)
);
grant select on public.user_roles to authenticated;
grant all on public.user_roles to service_role;
alter table public.user_roles enable row level security;
create policy "Users can read their own roles" on public.user_roles
  for select to authenticated using (user_id = (select auth.uid()));

create or replace function public.has_role(_user_id uuid, _role public.app_role)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (select 1 from public.user_roles where user_id = _user_id and role = _role)
$$;
revoke execute on function public.has_role(uuid, public.app_role) from public, anon;
grant execute on function public.has_role(uuid, public.app_role) to authenticated, service_role;

-- Approved admin emails (server-only)
create table public.admin_emails (
  email text primary key,
  created_at timestamptz not null default now()
);
grant all on public.admin_emails to service_role;
alter table public.admin_emails enable row level security;

create or replace function public.assign_admin_role_on_signup()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if new.email is not null and exists (select 1 from public.admin_emails where email = lower(new.email)) then
    insert into public.user_roles (user_id, role) values (new.id, 'admin')
    on conflict (user_id, role) do nothing;
  end if;
  return new;
end;
$$;
revoke execute on function public.assign_admin_role_on_signup() from public, anon, authenticated;

create trigger on_auth_user_created_assign_admin
  after insert on auth.users
  for each row execute function public.assign_admin_role_on_signup();

-- Guest applications
create table public.guest_applications (
  id uuid primary key default gen_random_uuid(),
  full_name text not null check (char_length(full_name) between 1 and 120),
  whatsapp_number text not null check (whatsapp_number ~ '^\+[1-9][0-9]{6,14}$'),
  country_code text,
  profession text check (profession is null or char_length(profession) <= 200),
  whatsapp_consent boolean not null,
  application_status text not null default 'New'
    check (application_status in ('New','Contacted','Interested','Confirmed','Not Interested','Archived')),
  source text default 'direct' check (source is null or char_length(source) <= 60),
  created_at timestamptz not null default now()
);
create index guest_applications_created_at_idx on public.guest_applications (created_at desc);
create index guest_applications_whatsapp_number_idx on public.guest_applications (whatsapp_number);
grant select, update, delete on public.guest_applications to authenticated;
grant all on public.guest_applications to service_role;
alter table public.guest_applications enable row level security;
create policy "Admins can read applications" on public.guest_applications
  for select to authenticated using ((select public.has_role((select auth.uid()), 'admin')));
create policy "Admins can update applications" on public.guest_applications
  for update to authenticated
  using ((select public.has_role((select auth.uid()), 'admin')))
  with check ((select public.has_role((select auth.uid()), 'admin')));
create policy "Admins can delete applications" on public.guest_applications
  for delete to authenticated using ((select public.has_role((select auth.uid()), 'admin')));

-- Website settings (single row)
create table public.website_settings (
  id boolean primary key default true check (id),
  podcast_name text not null default '',
  tagline text not null default '',
  hero_heading text not null default '',
  hero_description text not null default '',
  podcast_about text not null default '',
  mission text not null default '',
  vision text not null default '',
  founder_story text not null default '',
  youtube_playlist_url text not null default '',
  instagram_url text not null default '',
  contact_information text not null default '',
  logo_url text not null default '',
  updated_at timestamptz not null default now()
);
grant select on public.website_settings to anon, authenticated;
grant update on public.website_settings to authenticated;
grant all on public.website_settings to service_role;
alter table public.website_settings enable row level security;
create policy "Anyone can read website settings" on public.website_settings
  for select to anon, authenticated using (true);
create policy "Admins can update website settings" on public.website_settings
  for update to authenticated
  using ((select public.has_role((select auth.uid()), 'admin')))
  with check ((select public.has_role((select auth.uid()), 'admin')));

-- Website content (lists)
create table public.website_content (
  id uuid primary key default gen_random_uuid(),
  section text not null check (section in ('topic','guest_category','benefit','faq')),
  title text not null,
  body text not null default '',
  items jsonb not null default '[]'::jsonb,
  sort_order integer not null default 0,
  created_at timestamptz not null default now()
);
create index website_content_section_sort_idx on public.website_content (section, sort_order);
grant select on public.website_content to anon, authenticated;
grant insert, update, delete on public.website_content to authenticated;
grant all on public.website_content to service_role;
alter table public.website_content enable row level security;
create policy "Anyone can read website content" on public.website_content
  for select to anon, authenticated using (true);
create policy "Admins can add website content" on public.website_content
  for insert to authenticated with check ((select public.has_role((select auth.uid()), 'admin')));
create policy "Admins can update website content" on public.website_content
  for update to authenticated
  using ((select public.has_role((select auth.uid()), 'admin')))
  with check ((select public.has_role((select auth.uid()), 'admin')));
create policy "Admins can delete website content" on public.website_content
  for delete to authenticated using ((select public.has_role((select auth.uid()), 'admin')));

-- Logo uploads: admins only
create policy "Admins can upload site assets" on storage.objects
  for insert to authenticated
  with check (bucket_id = 'site-assets' and (select public.has_role((select auth.uid()), 'admin')));
create policy "Admins can update site assets" on storage.objects
  for update to authenticated
  using (bucket_id = 'site-assets' and (select public.has_role((select auth.uid()), 'admin')))
  with check (bucket_id = 'site-assets' and (select public.has_role((select auth.uid()), 'admin')));
create policy "Admins can delete site assets" on storage.objects
  for delete to authenticated
  using (bucket_id = 'site-assets' and (select public.has_role((select auth.uid()), 'admin')));

-- Seed: settings
insert into public.website_settings (
  id, podcast_name, tagline, hero_heading, hero_description, podcast_about, mission, vision, founder_story, youtube_playlist_url
) values (
  true,
  'College Matters',
  'The conversations we wish we had before choosing our future.',
  'COLLEGE MATTERS.',
  $t$Real experiences. Honest conversations. Practical guidance.

We're bringing together people who can help students make better decisions about colleges, branches, careers and everything that comes after graduation.$t$,
  $t$College Matters is a student-focused podcast by College Fixers.

We bring together entrepreneurs, industry professionals, educators, college alumni, creators and people with unique experiences to have meaningful conversations about education, colleges, careers, opportunities and life.

Our mission is simple: to help students make informed decisions about their colleges, branches and future careers through real experiences and practical insights.

Every year, thousands of students make important decisions about their education without fully understanding the opportunities, challenges and possibilities ahead of them.

Which college should I choose?
Which branch is right for me?
What opportunities will I get after graduation?
What skills should I develop?
What does the industry actually expect?

These are questions that deserve better answers.

We believe students shouldn't have to figure everything out alone.

Through College Matters, we want to make real experiences and valuable perspectives accessible to students so they can make better-informed decisions about their future.$t$,
  $t$To help students choose the right college, the right branch and make informed decisions before starting their university journey.$t$,
  $t$To create a platform where students can access real-world experiences, practical knowledge and guidance from people who have already experienced different educational, professional and entrepreneurial journeys.

We want to reduce the information gap between students and the people who can guide them.

We want students to make decisions based on better understanding rather than confusion, incomplete information or social pressure.$t$,
  $t$When I was searching for a college back in 2023, I had so many questions.

Which college should I choose?
Which branch would be right for me?
What opportunities would I get after graduation?
Would I get the exposure I was looking for?

I had big ambitions. I wanted to build things of my own, explore opportunities and do something different.

But there was one problem.

I didn't have someone who could properly guide me.

I eventually chose Electrical Engineering at a state government engineering college in a Tier 3 city.

But the kind of exposure, opportunities and environment I had imagined were very different from what I experienced.

I often wished someone could have held my hand, answered my questions and helped me make better-informed decisions.

That's where College Fixers started.

I started it for my younger self — the student who had ambitions but didn't know whom to ask for guidance.

And now, through College Matters, we want to bring people into conversations who can help the next generation make better decisions.

People who have already experienced the journey.

People who can share what they wish they had known earlier.

Because sometimes, one conversation can change the way a student sees their future.$t$,
  'https://youtube.com/playlist?list=PLijfVSMiiSpLlTpQLzOtNU9OkZRcbyToB'
);

-- Seed: topics
insert into public.website_content (section, title, items, sort_order) values
  ('topic', 'College & Education', '["College selection","Engineering branches","University experiences","Campus life","Higher education","Academic decisions"]', 1),
  ('topic', 'Career & Placements', '["Career opportunities","Campus placements","Off-campus opportunities","Corporate experiences","Skills required for different careers","Career planning"]', 2),
  ('topic', 'Entrepreneurship & Startups', '["Starting a business","Building products","Startup journeys","Business failures","Funding and growth","Lessons from founders"]', 3),
  ('topic', 'Industry & Technology', '["Industry expectations","Emerging technologies","Artificial intelligence","Engineering careers","Technical skills","Future opportunities"]', 4),
  ('topic', 'Personal Journeys', '["Success stories","Failures and setbacks","Unconventional career paths","Life lessons","Personal growth","Experiences worth sharing"]', 5),
  ('topic', 'Skills & Opportunities', '["Communication","Leadership","Networking","Personal branding","Financial awareness","Learning beyond academics"]', 6);

-- Seed: guest categories
insert into public.website_content (section, title, sort_order) values
  ('guest_category', 'Entrepreneurs and Founders', 1),
  ('guest_category', 'IITians and College Alumni', 2),
  ('guest_category', 'Industry Professionals', 3),
  ('guest_category', 'Educators and Mentors', 4),
  ('guest_category', 'Content Creators and Influencers', 5),
  ('guest_category', 'Researchers and Technology Experts', 6),
  ('guest_category', 'Students with Unique Journeys', 7),
  ('guest_category', 'Career and Business Experts', 8),
  ('guest_category', 'People with Unconventional Experiences', 9);

-- Seed: benefits
insert into public.website_content (section, title, body, sort_order) values
  ('benefit', 'Help Students', 'Share experiences and knowledge that could help students make better-informed decisions.', 1),
  ('benefit', 'Share Your Journey', 'Talk about your failures, achievements, challenges and learnings.', 2),
  ('benefit', 'Reach a Student Audience', 'Introduce your work, ideas and perspectives to students.', 3),
  ('benefit', 'Be Part of Something Meaningful', 'Contribute to conversations focused on learning, awareness and better decision-making.', 4);

-- Seed: FAQ
insert into public.website_content (section, title, body, sort_order) values
  ('faq', 'What is College Matters?', 'College Matters is a student-focused podcast by College Fixers where we bring together people from different backgrounds to share experiences and insights that can help students make better decisions about education, careers and opportunities.', 1),
  ('faq', 'Who can become a guest?', 'Anyone with valuable knowledge, experience, expertise or a unique story that could help students.', 2),
  ('faq', 'Is there any fee for becoming a guest?', 'No. Guest participation is completely free.', 3),
  ('faq', 'Is the podcast recorded online or offline?', 'All our podcast recordings are conducted online.', 4),
  ('faq', 'Do I need to be famous to become a guest?', 'Absolutely not. We value meaningful experiences and insights over popularity.', 5),
  ('faq', 'What topics can we discuss?', 'College selection, engineering branches, careers, placements, entrepreneurship, technology, personal journeys, education and many other relevant subjects.', 6),
  ('faq', 'How will your team contact me?', 'Our team will contact you on the WhatsApp number submitted through the application form.', 7),
  ('faq', 'How long will the recording take?', 'The recording schedule and expected duration will be discussed with guests individually.', 8),
  ('faq', 'Will the podcast be available on YouTube?', 'Our previous episodes are available through our YouTube playlist. Publication arrangements for individual conversations will be discussed with guests.', 9);
