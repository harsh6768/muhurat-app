# Onboarding a new customer

Everything needed to get a new business posting with Muhurat. It has three parts:

- **Part A** is for the customer. It is written so we can send it to them as it is.
- **Part B** is for us: what we do for each new customer today, and what has to be done before anyone can sign up alone.
- **Part C** is a support table: the messages customers can see and what to tell them.

The screens and API behind each step are in [flows.md](flows.md), flows 1 and 2.

---

## Part A: Getting started with Muhurat (for the customer)

> **The friendlier version with a screenshot of every screen is [getting-started.md](getting-started.md). Send customers that one.** This part is the short text version.

### What you need (5 minutes)

| You need | Why | How to check or fix |
| --- | --- | --- |
| A Google account | You sign in to Muhurat with it | Any Gmail works |
| An Instagram **Business** or **Creator** account | Instagram only lets apps post to these, not to personal accounts | Instagram app › your profile › ☰ › **Settings and activity › Account type and tools**. If it offers "Switch to professional account", tap it, pick Creator or Business, and follow the steps. It's free and your posts and followers stay. |
| A **Facebook Page** for your business | Instagram posting goes through Facebook, which owns Instagram | facebook.com › Pages › **Create new Page** if you don't have one |
| Your Instagram **linked to that Page** | So one sign-in gives Muhurat both | Instagram › **Edit profile › Page › Connect or create**, then pick your Page |
| You are an **admin** of the Page | Only admins can let an app post | Facebook › your Page › **Settings › Page setup › Page access**: you should be listed with full control |

These checks also appear in the app on step 2, with the same steps.

### 1. Sign up

1. Open the Muhurat website and tap **Start free** (or **Sign in**).
2. Pick your Google account. You come back to Muhurat signed in.

### 2. Name your business (Step 1 of 2)

Type your business name, as you want it on your calendar, and tap **Continue**.

### 3. Connect Instagram and Facebook (Step 2 of 2)

1. Check the three items under **Before you start** (see the table above).
2. Tap **Continue with Facebook**. Facebook opens.
3. Sign in to Facebook if it asks. Use the Facebook account that is admin of your business Page.
4. Facebook asks which **Pages** and **Instagram accounts** Muhurat can use. Tick your business Page and its Instagram account.
5. Facebook asks what Muhurat may do. Keep everything ticked. Muhurat needs to see your Pages and post to them and to Instagram. It can't read your messages, and it never sees your password.
6. Back in Muhurat, pick your business Page. The Instagram account linked to it shows underneath. Tap **Connect this Page**.
7. Your calendar opens. Settings now shows the Page and Instagram account Muhurat posts to.

If you're not ready, tap **Skip for now**. You can connect later from **Settings › Connect Instagram and Facebook**.

### 4. Plan your first post

1. Tap **New post** (the **+** button on a phone).
2. Choose **Photo**, **Carousel** (2 to 10 photos) or **Reel** (one upright video, 9:16 works best).
3. Add the photos or video. JPG or PNG photos up to 8 MB, MP4 or MOV videos up to 100 MB.
4. Write the caption. Muhurat counts characters (up to 2,200) and hashtags (up to 30), which are Instagram's limits.
5. Pick the date and time. All times are in Indian time (IST).
6. Choose **Instagram**, **Facebook Page** or both.
7. Tap **See preview** to check how it will look.
8. Tap **Approve and schedule** to schedule it, or **Save draft** to finish it later.

### 5. Approve and let it post

- A post goes out only when it is **Approved**. Drafts never post.
- Changed your mind? Open the post and tap **Back to draft**. Any edit also moves it back to draft, so you approve it again as it now is.
- At the time you picked, Muhurat posts it to Instagram and then to your Facebook Page. Your phone and laptop can be off.
- If Instagram has a problem, Muhurat tries again twice more (after 2 minutes, then 10). If it still can't post, the post shows **Failed** with the reason. Fix it and tap **Try again**.
- Every post has a **History** showing when it was made, approved and posted.

### 6. See your plan in your phone's calendar (optional)

**Settings › Calendar on your phone › Copy**, then:

- **Google Calendar** (on a computer): Other calendars › **+** › From URL › paste.
- **iPhone**: Settings › Calendar › Accounts › Add Account › Other › **Add Subscribed Calendar** › paste.

Scheduled posts then show up next to your meetings. Keep the link private: anyone with it can see your posting plan.

### 7. Post a whole trip or event at once (optional)

**Trips › Plan a trip**. Add all the photos and videos, pick when to start and how often to post, check the captions, and tap **Save drafts**. Then tap **Approve all** on the trip page. More in [trip-mode.md](trip-mode.md).

### 8. Change the Page, or remove Muhurat

- **Post to a different Page**: Settings › **Change Page**, then connect again and pick the other Page.
- **Remove Muhurat's access**: Facebook › Settings & privacy › Settings › **Business integrations** › Muhurat › Remove. Approved posts will then fail at their time, so move them back to draft first.

---

## Part B: For us, the Muhurat team

### Where we are today

"Continue with Facebook" goes through our Meta app. **Until Meta has approved the app (business verification and App Review), only people who have a role on the app can connect.** Anyone can sign in with Google and plan posts, but they can't connect Instagram yet. So for now, every early customer is let in by hand.

### Before the first customer (one time)

| # | Task | Done when |
| --- | --- | --- |
| 1 | Deploy the API and worker on the EC2 server, and the app on Netlify ([scheduler.md](scheduler.md), [setup.md](setup.md)) | `GET /api/health` shows `workerLastRun` within the last 2 minutes |
| 2 | Run `backend/schema.sql` on the production database | the `trips` table exists |
| 3 | Set up "Continue with Facebook" in the Meta app ([setup.md](setup.md#set-up-continue-with-facebook-one-time-in-the-meta-app)), with the live address in the redirect URIs | connecting our own Padharoji Page works on the live site |
| 4 | Supabase Auth › URL configuration: add the live site to Site URL and Redirect URLs | Google sign-in on the live site comes back signed in |
| 5 | Google Cloud › OAuth consent screen: app name Muhurat, logo, support email, privacy policy link. Publish it ("In production") | people outside our test list can sign in with Google |
| 6 | Alert on the worker heartbeat (Grafana: `workerLastRun` more than 5 minutes old) | a stopped worker sends us a message |

### For each new customer (until Meta approves the app)

1. **Send them Part A** of this page, and ask them to do "What you need" first.
2. **Get their Facebook name or profile link**, the one that is admin of their Page.
3. **Add them to the Meta app.** developers.facebook.com › the app › **App roles › Roles › Add people** › role **Tester** › their name.
4. **They accept**, while signed in to Facebook, at developers.facebook.com › Requests (Facebook also notifies them). They may need to register as a Meta developer first. That's free and takes a minute.
5. **They sign up** in Muhurat and **Continue with Facebook** (Part A, steps 1 to 3).
6. **Check it worked.** In Settings they should see their Page and @handle. In the database, `channels` should have 2 rows for their workspace.
7. **Watch their first post.** Ask them to schedule a test post about 10 minutes ahead, and check it shows **Posted**, and that it is live on their Instagram and Facebook Page.
8. Note the customer, their workspace id and the date in our customer list.

A Meta app in development mode allows a limited number of role holders, so this only works for a small group of early customers.

**Support shortcut (our own accounts only).** If we already hold a long-lived token for an account, for example Padharoji's system-user token, connect it without Facebook Login:

```
WORKSPACE_ID=... IG_USER_ID=... FB_PAGE_ID=... META_TOKEN=... npm run add-channel
```

Never ask a customer to send us a token or password.

### Opening sign-up to everyone (Meta review)

Once these are done, anyone can sign up and connect alone, and the tester step above goes away.

| # | What Meta asks for | Our status |
| --- | --- | --- |
| 1 | **Business verification** of our business portfolio: legal business name, address and phone, plus a document such as the GST certificate, Udyam registration, shop licence or a utility bill in the business name. A website on our own domain with matching details helps. | To do. Needs Harsh's documents. |
| 2 | **Privacy policy** page on our site: what we store (name, email, Page and Instagram ids, encrypted tokens, uploaded media), why, and how to delete it | To do. Muhurat has no policy page yet. |
| 3 | **Data deletion instructions** page (or a deletion callback): how a customer gets their data removed | To do. A page that says "email us, or delete your business in Settings" is the simplest start. |
| 4 | **Terms of service** page | To do |
| 5 | App icon, category, contact email, and the live app address in the app's basic settings | To do |
| 6 | **App Review** for each permission we use (`pages_show_list`, `pages_read_engagement`, `pages_manage_posts`, `instagram_basic`, `instagram_content_publish`, `business_management`). For each one, a short note on why we need it and a **screen recording** of a test user: sign in, Continue with Facebook, pick a Page, schedule a post, and the post appearing on Instagram and Facebook | To do, after 1 to 5. Give the reviewers a test login. |

Review usually takes a few days to a few weeks. If something is rejected, fix that one item and send it again.

### When a customer leaves

1. Remove their Page and Instagram: delete their rows in `channels`. A "Disconnect" button in Settings is still to be built.
2. If they ask for all their data to go: delete their workspace. This also deletes its channels, posts, history and trips. Then delete their folder (the workspace id) in the Storage bucket `muhurat`.
3. Remove them from the Meta app's roles if they were a tester.

---

## Part C: Messages customers can see, and what to tell them

| They see | What it means | Tell them |
| --- | --- | --- |
| "Facebook sign-in was cancelled" | They closed Facebook or tapped Cancel | Try again and keep everything ticked |
| "No Facebook Pages came back" | They are not a Page admin, or didn't tick the Page on Facebook | Check Page access (What you need), then connect again and tick the Page |
| A Page shows "No Instagram Business account linked" | Instagram is personal, or not linked to that Page | Switch to Business or Creator and link it to the Page (What you need), then connect again |
| "That took a while. Please connect with Facebook again." | More than 30 minutes passed between Facebook and picking the Page | Connect again |
| "This sign-in didn't start here" | They opened the Facebook return link in another tab or browser | Start again from Muhurat, in one tab |
| "Facebook connect isn't set up yet" | Our Meta keys are missing on the server | Ours to fix (Part B, task 3) |
| An error from Facebook that mentions permissions or the app | Before Meta's approval, they are not a tester on our app | Do Part B, steps 3 and 4 |
| "This post's time has passed. Pick a new time first." | They approved a post whose time is over | Edit the time, then approve |
| A post is **Failed** | Instagram refused it 3 times. The reason is on the post | Fix what the reason says (often the file), then **Try again** |
| "Use a JPG or PNG photo, or an MP4 or MOV video" / "That file is too big" | Unsupported file (iPhone HEIC photos, for example) or too large | iPhone: Settings › Camera › Formats › Most Compatible. Or export the photo as JPG |
