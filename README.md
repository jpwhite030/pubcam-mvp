# PubCam - Live Public Camera Streams

A modern Next.js web application for discovering and watching live public camera streams from around the world. Built with TypeScript, Tailwind CSS, and Firebase.

![PubCam Screenshot](https://via.placeholder.com/800x400/7c3aed/ffffff?text=PubCam+Screenshot)

## 🌟 Features

### Core Features
- **Live Stream Discovery**: Browse thousands of public camera feeds worldwide
- **Real-time Chat**: Interactive chat for each stream with live messaging
- **Event Calendar**: Discover upcoming live events and celebrations
- **Search & Filters**: Advanced filtering by location, category, and more
- **Responsive Design**: Mobile-first design that works on all devices
- **User Authentication**: Secure login/signup with Firebase Auth

### Stream Features
- **HD Quality Streaming**: Support for multiple video qualities
- **Live Indicators**: Real-time status updates for all streams
- **Viewer Counts**: Live viewer statistics
- **Categories**: Organized by City Cams, Nature, Traffic, Events, etc.
- **Stream Information**: Detailed metadata for each feed

### User Experience
- **Dark/Light Mode**: Adaptive theme support
- **Offline Support**: Progressive Web App capabilities
- **Fast Loading**: Optimized for performance with Next.js 15
- **SEO Optimized**: Server-side rendering for better discoverability

## 🚀 Quick Start

### Prerequisites
- Node.js 18+ 
- npm or yarn
- Firebase account (for authentication and database)

### Installation

1. Clone the repository:
```bash
git clone https://github.com/your-username/pubcam-nextjs.git
cd pubcam-nextjs
```

2. Install dependencies:
```bash
npm install
# or
yarn install
```

3. Set up environment variables:
```bash
cp .env.local.example .env.local
```

Edit `.env.local` and add your Firebase configuration:
```env
NEXT_PUBLIC_FIREBASE_API_KEY=your_api_key_here
NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=your_project.firebaseapp.com
NEXT_PUBLIC_FIREBASE_PROJECT_ID=your_project_id
NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET=your_project.appspot.com
NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=your_sender_id
NEXT_PUBLIC_FIREBASE_APP_ID=your_app_id
```

4. Run the development server:
```bash
npm run dev
# or
yarn dev
```

5. Open [http://localhost:3000](http://localhost:3000) in your browser.

## 🏗️ Project Structure

```
pubcam-nextjs/
├── src/
│   ├── app/                    # Next.js 15 App Router
│   │   ├── api/               # API routes
│   │   ├── events/            # Events pages
│   │   ├── explore/           # Stream discovery
│   │   ├── live/              # Live streaming interface
│   │   ├── login/             # Authentication
│   │   ├── globals.css        # Global styles
│   │   ├── layout.tsx         # Root layout
│   │   └── page.tsx           # Homepage
│   ├── components/            # Reusable UI components
│   │   ├── Header.tsx         # Navigation header
│   │   ├── Sidebar.tsx        # Main sidebar
│   │   ├── StreamCard.tsx     # Stream preview cards
│   │   ├── ChatBox.tsx        # Live chat component
│   │   └── ...
│   ├── lib/                   # Utilities and configurations
│   │   ├── firebase.ts        # Firebase configuration
│   │   ├── auth.tsx           # Authentication context
│   │   └── utils.ts           # Helper functions
│   └── types/                 # TypeScript type definitions
├── public/                    # Static assets
├── tailwind.config.ts         # Tailwind CSS configuration
├── next.config.js             # Next.js configuration
└── package.json
```

## 🛠️ Tech Stack

### Frontend
- **Next.js 15**: React framework with App Router
- **TypeScript**: Type-safe development
- **Tailwind CSS**: Utility-first CSS framework
- **Heroicons**: Beautiful SVG icons

### Backend & Database
- **Firebase Auth**: User authentication
- **Firebase Firestore**: NoSQL database
- **Firebase Storage**: File storage
- **Next.js API Routes**: Server-side API endpoints

### Development Tools
- **ESLint**: Code linting
- **Autoprefixer**: CSS vendor prefixes
- **PostCSS**: CSS processing

## 📱 Pages & Features

### Homepage (`/`)
- Featured live streams grid
- Statistics dashboard
- Category browsing
- Recent events showcase

### Explore (`/explore`)
- Advanced stream filtering
- Search functionality
- Grid/List view toggle
- Live viewer statistics

### Events (`/events`)
- Upcoming events calendar
- Event details and schedules
- Multi-stream event coverage
- RSVP functionality

### Live Stream (`/live/[id]`)
- Full-screen video player
- Real-time chat
- Stream information
- Related streams
- Social sharing

### Authentication (`/login`)
- Email/password login
- User registration
- Social login options
- Password recovery

## 🔧 Configuration

### Firebase Setup
1. Create a new Firebase project
2. Enable Authentication with Email/Password
3. Create a Firestore database
4. Add your web app configuration to `.env.local`

### Customization
- **Colors**: Edit `tailwind.config.ts` for custom color schemes
- **Fonts**: Modify font imports in `layout.tsx`
- **Logo**: Replace logo assets in `public/` directory
- **Metadata**: Update SEO information in `layout.tsx`

## 🚀 Deployment

### Vercel (Recommended)
1. Push your code to GitHub
2. Connect your repository to Vercel
3. Add environment variables in Vercel dashboard
4. Deploy automatically on push

### Other Platforms
The app can be deployed on any platform that supports Next.js:
- Netlify
- Railway
- AWS Amplify
- Google Cloud Run

### Build Commands
```bash
# Development
npm run dev

# Production build
npm run build

# Start production server
npm run start

# Linting
npm run lint
```

## 🤝 Contributing

We welcome contributions! Please see our [Contributing Guide](CONTRIBUTING.md) for details.

### Development Workflow
1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🆘 Support

- **Documentation**: Check our [Wiki](https://github.com/your-username/pubcam-nextjs/wiki)
- **Issues**: Report bugs on our [Issues page](https://github.com/your-username/pubcam-nextjs/issues)
- **Discussions**: Join community discussions
- **Email**: support@pubcam.app

## 🎯 Roadmap

### Upcoming Features
- [ ] Mobile app (React Native)
- [ ] Stream recording and playback
- [ ] Premium subscriptions
- [ ] Advanced analytics dashboard
- [ ] API for third-party integrations
- [ ] Multi-language support
- [ ] Push notifications
- [ ] Stream embedding widgets

### Version History
- **v1.0.0** - Initial release with core features
- **v1.1.0** - Enhanced mobile experience
- **v1.2.0** - Real-time chat improvements
- **v2.0.0** - Premium features and API

## 🌟 Acknowledgments

- [Next.js](https://nextjs.org/) team for the amazing framework
- [Tailwind CSS](https://tailwindcss.com/) for the utility-first approach
- [Firebase](https://firebase.google.com/) for backend services
- [Heroicons](https://heroicons.com/) for beautiful icons
- All contributors and community members

---

Made with ❤️ by the PubCam team
