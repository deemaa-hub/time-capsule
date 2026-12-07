# Time Capsule

Write a message, attach a photo, pick a date. The capsule stays closed until that day.

Live site: https://time-capsule-b1425.web.app

![Time Capsule](public/og-image.png)

Time Capsule is a small full-stack web app for sealing a letter, to yourself or to someone else. You choose the exact day and hour it opens, then share it with a link or a QR code. Before that moment, anyone who visits sees a countdown and nothing more.

I built this as a portfolio project. It's deployed and people can use it, so it isn't a demo that only runs on my laptop.

## What it does

- Seal a capsule with a message, an optional photo, and an opening date and time.
- Start from an occasion if you like: birthday, graduation, new year, anniversary, a letter to future you, or "read when you need it". The cards only change the hint inside the message box. They don't write anything for you.
- Edit or delete a capsule during the first 24 hours after sealing. Once that window closes, it's final.
- Share a capsule with a link or a QR code. The QR code opens it on any phone, and visitors don't need an account.
- On the opening day the lid opens with a short animation. The photo shows at a reasonable size, goes full screen when you click it, and can be downloaded.
- The home page shows the next capsule to open, with a live countdown. A banner appears when a capsule is ready or about to open.
- Search your capsules by recipient, or by message text once a capsule has opened. Sealed messages can't be searched.
- Sign in with email and password or with Google. Password reset is included.
- Switch between two themes, dusk (dark) and daylight (light).
- On tablets and phones the navigation becomes a slide-in menu. The date picker is a set of dropdowns, so it looks the same on every device.

## Built with

| Area | Tools |
| --- | --- |
| Front end | React, Vite, React Router |
| Motion | Framer Motion |
| Backend | Firebase Authentication, Cloud Firestore |
| Hosting | Firebase Hosting |
| Utilities | date-fns, qrcode.react |
| Type and style | Fraunces, Literata and JetBrains Mono, plain CSS with custom properties |

## Design decisions

### One capsule, one moment

Each capsule holds one message and at most one photo. That's on purpose. It also keeps capsules well under Firestore's 1 MB document limit, since the photo is stored in the document as a data URL.

### The look

Amber and wax-seal colors, three typefaces (a serif for headings, a book serif for message text, a mono for labels), a grain overlay, and slow motion. A capsule should feel like an object rather than a form.

### "Locked" is an interface rule

The limitations section below explains what that does and doesn't guarantee.

## Run it locally

You need Node.js 18 or newer and a Firebase project.

```bash
git clone https://github.com/deemaa-hub/time-capsule.gitس
cd time-capsule
npm install
```

Create a `.env` file in the project root, using `.env.example` as the template:

```env
VITE_FIREBASE_API_KEY=
VITE_FIREBASE_AUTH_DOMAIN=
VITE_FIREBASE_PROJECT_ID=
VITE_FIREBASE_STORAGE_BUCKET=
VITE_FIREBASE_MESSAGING_SENDER_ID=
VITE_FIREBASE_APP_ID=
```

The values are in the Firebase console, under Project settings, in the web app config. Then start the dev server:

```bash
npm run dev
```

Vite reads `.env` only at startup, so restart the server after you change it.

### Firebase setup

1. Create a project in the [Firebase console](https://console.firebase.google.com) and add a web app.
2. Under **Authentication**, turn on the **Email/Password** and **Google** sign-in providers.
3. Create a **Firestore** database.
4. Publish the security rules below.

### Security rules

```
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /capsules/{capsuleId} {
      allow get: if true;
      allow list: if request.auth != null && resource.data.userId == request.auth.uid;
      allow create: if request.auth != null && request.resource.data.userId == request.auth.uid;
      allow update, delete: if request.auth != null && resource.data.userId == request.auth.uid;
    }
  }
}
```

Anyone with a capsule's link can read that one capsule, which is what makes sharing work. Only the owner can list capsules, so nobody can browse other people's.

## Deploy

```bash
npm run build
firebase deploy --only hosting
```

The `.env` file has to exist on your machine when you run `npm run build`, since Vite bakes the values into the build.

## Project structure

```
src/
├── components/
│   ├── pages/      Landing, Home, Create, Edit, MyCapsules,
│   │               CapsuleDetail, SharedView, Settings, Login, Signup, NotFound
│   └── shared/     CapsuleCard, CircularProgress, DateSelect, OccasionPicker,
│                   QRModal, ZoomableImage, Skeleton, EmptyState, ...
├── context/        Auth, Theme and Toast providers
├── data/           Occasion prompts
├── utils/          Firebase services, date and time helpers, share links
└── firebase.js     Firebase initialisation (reads from .env)
```

## Known limitations

- The seal is enforced by the interface, not by the server. The text of a sealed capsule sits in its Firestore document, so someone who can read network responses could see it before the opening date. For a personal project that's an acceptable trade-off, but it isn't real secrecy. A proper fix keeps the content on the server and releases it only after the open time, for example through a Cloud Function.
- Firebase web keys aren't secrets. Every Firebase web app ships them in the built site. Putting them in `.env` only keeps them out of the repository. The Firestore rules above are the real protection.
- Photos live inside the document, which limits their size. Bigger files would need Firebase Storage.

## Roadmap

- Enforce the seal on the server.
- Email reminders when a capsule opens. This needs Cloud Functions, the Blaze plan and an email service.
- Share a capsule directly with another account, by email.
- Audio messages, once media has moved to Firebase Storage.
- An installable app with offline support (PWA).
- Arabic language support and a right-to-left layout.

## Author

Built by Dima (Deema Abed Alhameed), a frontend developer based in Gaza.
