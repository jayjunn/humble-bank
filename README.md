<!-- Heading -->

# Humble Bank 💰

<img src='https://user-images.githubusercontent.com/62832553/138558574-1cfa4497-140f-49bd-8207-f379fcab9773.png' width='900'>

Humble Bank is a mobile (iOS) app aimed at helping us track and categorize your transactions to save the their wallet from unexpected or unrecognized expenses.
<br>
<br>

# Getting Started

You need:

- [Node.js](https://nodejs.org/) 20 or newer (npm comes with it)
- [MongoDB](https://www.mongodb.com/try/download/community) running locally, or a MongoDB Atlas connection string
- The [Expo Go](https://expo.dev/go) app on your phone, or Xcode / Android Studio for a simulator

No global Expo CLI is needed anymore; `npx expo` uses the version in the project.

<br>

# Installation

1. Clone the repo

```
git clone https://github.com/jayjunn/humble-bank
cd humble-bank
```

2. Start the API server (port 3001)

```
cd server
npm install
npm start
```

The server connects to `mongodb://127.0.0.1:27017/budget` by default. Set `MONGODB_URI` (and optionally `PORT`) to use another database.

3. Start the app

```
cd client
npm install
npx expo start
```

The app calls `http://localhost:3001` by default, which works in the iOS simulator. On a physical phone, create `client/.env` with your computer's LAN address:

```
EXPO_PUBLIC_API_URL=http://192.168.0.10:3001
```

<br>

# Tech Stack used for this project

- React Native 0.88 / Expo SDK 58 / React 19
- React Navigation 7
- Express 5
- MongoDB / Mongoose 9
- Node.js
