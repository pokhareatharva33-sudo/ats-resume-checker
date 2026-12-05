# Turn on accounts (Supabase, free tier)

Until you do this, the site works exactly as before and **Sign In** says "coming soon".

1. **Create a project** at supabase.com (New project). Wait until it finishes setting up.
2. **Create the table.** Open *SQL Editor → New query*, paste everything from `schema.sql`, click *Run*.
3. **Allow your site's address.** *Authentication → URL Configuration*:
   - Site URL: `https://YOUR-USERNAME.github.io/YOUR-REPO/`
   - Redirect URLs: add `https://YOUR-USERNAME.github.io/YOUR-REPO/**`
   (Without this, the email link sends people to the wrong place.)
4. **Copy your keys.** *Project Settings → API*: copy the **Project URL** and the **anon public** key into `config.js`.
   Never use the `service_role` key. It would give everyone full access to your database.
5. **Commit** `config.js` (and the other new files) to GitHub. The anon key is meant to be public; the row-level security rules in `schema.sql` make sure each person can only see their own resumes.
6. **Test:** open the builder, click *Save to account*, enter your email, open the link in your inbox, then save again and check *My resumes*.

Good to know
- Supabase's built-in email sender is limited to a few emails per hour. Before real launch, add your own SMTP provider under *Authentication → SMTP Settings*.
- You are now storing people's personal data. Add a short privacy policy, and a way for people to ask you to delete their account (you can delete users in *Authentication → Users*).
