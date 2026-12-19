<!-- Heading -->

# Humble Bank 💰

<img src='https://user-images.githubusercontent.com/62832553/138558574-1cfa4497-140f-49bd-8207-f379fcab9773.png' width='900'>

Humble Bank is a mobile (iOS) app aimed at helping us track and categorize your transactions to save the their wallet from unexpected or unrecognized expenses.
<br>
<br>

# Getting Started

You would need git, Node, npm, to work on the Humble Bank app
also Follow the instructions supplied below them or on their links to get them up and running before you continue with Installation.

- Xcode - Install from App Store.
- [Cocoapods](https://cocoapods.org/) - a dependency manager for Swift and Objective-C Cocoa projects. sudo gem install cocoapods
- [Expo XDE](https://expo.dev/) - the Expo development environment. npm install -g exp

<br>

# Installation

1. Clone the repo

```
git clone https://github.com/jayjunn/humble-bank
cd humble-bank
```

2. Install dependencies

```
npm install
cd ios
pod install
```

3. Start the API server (needs MongoDB on `localhost:27017`, or set `MONGO_URL`)

```
cd server
npm install
npm start
```

4. Start the client

```
cd client
npm install
expo start
```

<br>

# Tech Stack used for this project

- React Native (Expo) + TypeScript
- Tailwind CSS ([twrnc](https://github.com/jaredh159/tailwind-react-native-classnames))
- TanStack React Query + axios
- Jotai
- Express
- Mongo DB
- Node.js
