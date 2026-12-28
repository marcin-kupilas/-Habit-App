# Habit calendar

A shared habit and weight tracker. The site is hosted on GitHub Pages and the data is kept in Firebase. Setting it up takes one person, once, on a computer. After that, everyone else just opens the link.

## 1. Create the database

1. Go to https://console.firebase.google.com, sign in with Google and create a project. You can turn Analytics off. Stay on the free Spark plan.
2. Open **Authentication**, press **Get started**, and under **Sign-in method** switch on **Google** and **Email/Password**.
3. Open **Firestore Database** and create a database in **production mode**, in a location near you, such as London (europe-west2).
4. On the database's **Rules** tab, replace everything with the contents of `firestore.rules`. Put your real email addresses in place of the two examples, then press **Publish**.

Do this in the Firebase console only. Don't put your real email addresses in the copy on GitHub, because that copy is public.

## 2. Connect the app

1. In Firebase, open **Project settings**, and under **Your apps** add a web app (the `</>` button). You don't need Firebase Hosting.
2. Copy `apiKey`, `authDomain`, `projectId` and `appId` into `config.js`. These are safe to be public: the rules protect the data.

## 3. Put it online

1. Create a public GitHub repository, for example `habit-calendar`, and upload everything in this folder, including the `vendor` folder.
2. In the repository, open **Settings > Pages**, choose **Deploy from a branch**, then `main` and `/ (root)`. Your address will be `https://YOUR-USERNAME.github.io/habit-calendar/`.
3. In Firebase, open **Authentication > Settings > Authorised domains** and add `YOUR-USERNAME.github.io`.

## 4. On each phone

Open the address in Chrome, sign in, then choose **Add to Home screen** from the Chrome menu. With an email and password, you first confirm the address through a link that is emailed to you.

To add someone later, add their email to the list in the Firebase rules and publish them again.
