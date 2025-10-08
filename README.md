# KYC WebView - Aadhaar Verification (React.js)

A React.js application for KYC (Know Your Customer) verification using Aadhaar details, built to match the exact design of the reference mobile app.

## Features

✅ **Complete Aadhaar verification flow** with 5 screens:
- Aadhaar Input (number or image upload)
- Fetching progress screen
- Retrieved data display
- Selfie capture verification
- KYC completion with score

✅ **Exact design match** with provided reference screenshots
✅ **Mock data implementation** ready for API integration
✅ **Mobile-responsive design** optimized for webview
✅ **Smooth animations** using Framer Motion
✅ **Pure JavaScript** (converted from TypeScript)
✅ **Custom CSS styling** (no external UI library dependencies)

## Getting Started

### Prerequisites
- Node.js (v14 or higher)
- npm or yarn

### Installation

1. Navigate to the project directory:
```bash
cd kyc-webview
```

2. Install dependencies:
```bash
npm install
```

3. Start the development server:
```bash
npm start
```

The app will open at `http://localhost:3000` (or next available port).

## Project Structure

```
src/
├── components/          # Reusable UI components
│   ├── Button.js
│   ├── Header.js
│   └── ProgressBar.js
├── screens/             # Main screen components
│   ├── AadharInputScreen.js
│   ├── AadharFetchScreen.js
│   ├── AadharDataScreen.js
│   ├── SelfieScreen.js
│   └── CompletionScreen.js
├── App.js               # Main app component
├── index.css            # Global styles
└── index.js             # App entry point
```

## Mock Data

The application includes realistic mock data:

- **Pre-filled Aadhaar**: `1234 5678 9012`
- **Mock User Data**: John Doe with sample Mumbai address
- **KYC Score**: 75% completion rate
- **Simulated API delays** for realistic UX

## API Integration Points

Ready for integration with real APIs at these points:

1. **Aadhaar Verification**: `AadharInputScreen.handleContinue()`
2. **Data Fetching**: `AadharFetchScreen.useEffect()`
3. **Selfie Processing**: `SelfieScreen.processSelfie()`
4. **Final Submission**: `CompletionScreen.onContinue()`

## Key Features

### Aadhaar Input Options
- Number entry with formatting (XXXX XXXX XXXX)
- Image upload with validation (JPG/PNG, max 5MB)
- Real-time validation and error handling

### Camera Integration
- Front-facing camera for selfie capture
- Graceful fallback for camera access issues
- Option to continue without selfie

### Progress Tracking
- Visual progress bar (33%, 66%, 100%)
- Step indicators throughout the flow
- Smooth transitions between screens

### Security Features
- Mock bank-level encryption messaging
- Privacy guidelines displayed
- Masked Aadhaar number display

## Styling

Uses custom CSS with utility classes for:
- Consistent color scheme (Primary: #7C084B)
- Responsive design
- Smooth animations and transitions
- Mobile-optimized touch targets

## JavaScript Implementation

This version uses:
- **Pure JavaScript** (no TypeScript)
- **React Hooks** (useState, useEffect, useCallback, useRef)
- **Framer Motion** for animations
- **Lucide React** for icons
- **Custom CSS** for styling

## Build for Production

```bash
npm run build
```

Creates optimized production build in the `build/` folder.

## Browser Support

- Modern browsers (Chrome, Firefox, Safari, Edge)
- Mobile browsers (iOS Safari, Chrome Mobile)
- WebView components in mobile apps

## Dependencies

- **react**: ^18.x
- **react-dom**: ^18.x
- **motion**: Latest (Framer Motion)
- **lucide-react**: Latest (for icons)

## Next Steps

1. Replace mock data with real API calls
2. Add proper error handling for network requests
3. Implement real Aadhaar verification APIs
4. Add analytics tracking
5. Set up proper build pipeline for deployment

---

# Original Create React App Documentation

This project was bootstrapped with [Create React App](https://github.com/facebook/create-react-app).

## Available Scripts

### `npm start`
Runs the app in development mode. Open [http://localhost:3000](http://localhost:3000) to view it in the browser.

### `npm test`
Launches the test runner in interactive watch mode.

### `npm run build`
Builds the app for production to the `build` folder.

### `npm run eject`
**Note: this is a one-way operation. Once you `eject`, you can't go back!**