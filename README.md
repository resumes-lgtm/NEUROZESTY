# NeuroZesty site + NeuroZesTea private forum

Files
- index.html  The whole NeuroZesty site (static).
- forum.html  The private NeuroZesTea forum (needs Supabase).
- supabase/schema.sql  Database, privacy rules and starter rooms.

Setup
1. Supabase: New project. SQL Editor > New query > paste supabase/schema.sql > Run.
2. Project Settings > API: copy the Project URL and the anon public key into the top of the script in forum.html.
3. Authentication > URL Configuration: set Site URL to your GitHub Pages address (and add it under Redirect URLs).
4. Open forum.html > Request to join using hello@theorbitsuite.com and confirm the email. That account becomes admin automatically.
5. GitHub: put these files in the repo root, then Settings > Pages > deploy from the main branch.
6. Members request to join on forum.html, you approve them under Approvals.

Notes
- The anon key is public by design. Privacy is enforced by the row level security rules in schema.sql.
- Keep forum.html out of search results (already set to noindex).
