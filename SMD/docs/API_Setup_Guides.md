# Official API Setup Guides — Meta (Instagram & Facebook) and Google (YouTube)

Since you do not have Meta or Google developer accounts yet, follow these steps when you are ready to connect live social accounts.

---

## 1. Meta Developer App (Instagram & Facebook)
1. Go to **https://developers.facebook.com/** and sign in with your Facebook account.
2. Click **My Apps → Create App → Business** and name it `SMD Analytics`.
3. Under **Add Products**, add:
   - **Instagram Graph API**
   - **Facebook Login for Business**
4. Convert your Instagram account to a **Business** or **Creator** account and link it to a **Facebook Page**.
5. In **Graph API Explorer**, select your app and request permissions:
   - `instagram_basic`
   - `instagram_content_publish`
   - `instagram_manage_insights`
   - `pages_show_list`
   - `pages_read_engagement`
6. Generate a **Long-Lived Access Token** and copy your **Instagram Business Account ID** & **Facebook Page ID**.
7. Paste them into **Dashboard → Account Setup → Connect → Test & Connect**.

---

## 2. Google Cloud Project (YouTube Data & Analytics API)
1. Go to **https://console.cloud.google.com/** and create a new project named `SMD-YouTube`.
2. Go to **APIs & Services → Library**, search and **Enable**:
   - **YouTube Data API v3**
   - **YouTube Analytics API**
3. Go to **APIs & Services → OAuth Consent Screen**, choose **External**, add your Gmail as a **Test User**, and add scopes:
   - `https://www.googleapis.com/auth/youtube.readonly`
   - `https://www.googleapis.com/auth/youtube.upload`
   - `https://www.googleapis.com/auth/yt-analytics.readonly`
4. Go to **Credentials → Create Credentials → OAuth Client ID → Web Application**.
5. Add Authorized Redirect URI: `http://localhost:3000/api/auth/callback/google`
6. Copy **Client ID** and **Client Secret** into `SMD/env/.env` and connect via **Account Setup**.
