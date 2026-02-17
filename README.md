# Chess Platform 🏆

A modern, full-featured chess platform with AI engine integration, multiplayer gameplay, tournaments, and comprehensive analysis tools.

## 🚀 Features

### 🎮 Game Modes
- **Play vs AI** - Challenge Stockfish engine with adjustable difficulty
- **Play vs Friend** - Local multiplayer on the same device
- **Online Matchmaking** - Rated games with ELO-based pairing
- **Challenge by Code** - Private games with custom room codes
- **Tournament Mode** - Swiss and knockout tournaments
- **Challenge Legends** - Play against historical chess masters' AI personalities

### 🧠 Chess Engine
- **Stockfish Integration** - World-class chess engine via WASM
- **Real-time Analysis** - Live position evaluation and best moves
- **Move Classification** - Brilliant, Best, Good, Inaccuracy, Mistake, Blunder
- **FEN Analyzer** - Paste any position for instant analysis
- **Hint System** - Get suggestions when you're stuck

### 👥 Multiplayer
- **Real-time Gameplay** - Socket.io powered live games
- **Spectator Mode** - Watch ongoing games
- **Reconnection Handling** - Resume games after disconnection
- **Clock Synchronization** - Precise timing across clients

### 🏆 Tournament System
- **Create Tournaments** - Host your own competitions
- **Join with Code** - Easy tournament participation
- **Multiple Formats** - Swiss System and Knockout brackets
- **Auto Pairing** - Intelligent player matching
- **Live Leaderboards** - Track standings in real-time

### ⭐ ELO Rating System
- **Accurate Ratings** - Proper ELO algorithm implementation
- **Provisional Ratings** - New player rating establishment
- **Rating History** - Track your progress over time
- **Skill-based Matching** - Fair opponent pairing

### 🎨 Themes & Customization
- **Multiple Board Themes** - Classic, Dark, Neon, Wooden, Glass
- **Piece Sets** - Various piece designs
- **Animations** - Smooth piece movements and transitions
- **Responsive Design** - Perfect on desktop and mobile

### 📊 Analysis Tools
- **Game Review** - Post-game analysis with engine insights
- **Accuracy Tracking** - Measure your playing strength
- **Opening Explorer** - Learn popular opening lines
- **Endgame Trainer** - Practice crucial endgame positions

## 🛠 Tech Stack

### Frontend
- **React 18** - Modern UI library
- **Vite** - Fast build tool
- **TailwindCSS** - Utility-first styling
- **Zustand** - Lightweight state management
- **Framer Motion** - Smooth animations
- **react-chessboard** - Interactive chess board
- **Socket.io Client** - Real-time communication

### Backend
- **Node.js** - JavaScript runtime
- **Express** - Web framework
- **MongoDB** - NoSQL database
- **Mongoose** - ODM for MongoDB
- **Socket.io** - WebSocket server
- **Redis** - Caching and session storage
- **JWT** - Authentication tokens
- **bcrypt** - Password hashing

### Chess Engine
- **Stockfish WASM** - Chess engine in browser
- **UCI Protocol** - Standard chess engine interface
- **Web Workers** - Background computation

### DevOps
- **Docker** - Containerization
- **Nginx** - Reverse proxy and static files
- **Redis** - Caching and queues
- **MongoDB** - Persistent data storage

## 🚀 Quick Start

### Prerequisites
- Node.js 18+ 
- MongoDB
- Redis
- Docker (optional)

### Installation

1. **Clone the repository**
```bash
git clone https://github.com/your-username/chess-platform.git
cd chess-platform
```

2. **Install dependencies**
```bash
npm run install:all
```

3. **Set up environment variables**
```bash
cp .env.example .env
# Edit .env with your configuration
```

4. **Start development servers**
```bash
npm run dev
```

5. **Open your browser**
```
http://localhost:3000
```

### Docker Setup

1. **Build and start with Docker**
```bash
docker-compose up --build
```

2. **Access the application**
```
http://localhost
```

## 📋 Environment Variables

Create a `.env` file in the root directory:

```env
# Database
MONGODB_URI=mongodb://localhost:27017/chess-platform
REDIS_URL=redis://localhost:6379

# Authentication
JWT_SECRET=your-super-secret-jwt-key
JWT_EXPIRE=7d

# Server
PORT=5000
NODE_ENV=development

# Client
REACT_APP_API_URL=http://localhost:5000
REACT_APP_SOCKET_URL=http://localhost:5000

# Chess Engine
STOCKFISH_DEPTH=15
STOCKFISH_THREADS=4
```

## 🏗 Project Structure

```
chess-platform/
├── client/                     # React frontend
│   ├── src/
│   │   ├── components/        # Reusable UI components
│   │   ├── pages/            # Page components
│   │   ├── hooks/            # Custom React hooks
│   │   ├── store/            # Zustand state management
│   │   ├── services/         # API and socket services
│   │   ├── utils/            # Utility functions
│   │   └── styles/           # CSS and theme files
│   └── public/               # Static assets
├── server/                    # Node.js backend
│   ├── src/
│   │   ├── routes/           # Express routes
│   │   ├── controllers/      # Route handlers
│   │   ├── models/           # Database models
│   │   ├── services/         # Business logic
│   │   ├── middleware/       # Express middleware
│   │   ├── utils/            # Helper functions
│   │   └── socket/           # Socket.io handlers
│   └── tests/                # Backend tests
├── engine/                   # Chess engine service
├── docker/                   # Docker configurations
├── nginx/                    # Nginx configuration
└── docs/                     # Documentation
```

## 🎯 API Endpoints

### Authentication
- `POST /api/auth/register` - User registration
- `POST /api/auth/login` - User login
- `POST /api/auth/logout` - User logout
- `GET /api/auth/me` - Get current user

### Games
- `POST /api/games` - Create new game
- `GET /api/games/:id` - Get game details
- `POST /api/games/:id/moves` - Make a move
- `GET /api/games/user/:userId` - Get user's games

### Engine
- `POST /api/engine/bestmove` - Get best move
- `POST /api/engine/analyze` - Analyze position
- `POST /api/engine/eval` - Evaluate position

### Tournaments
- `POST /api/tournaments` - Create tournament
- `GET /api/tournaments` - List tournaments
- `POST /api/tournaments/:id/join` - Join tournament
- `GET /api/tournaments/:id/standings` - Get standings

## 🧪 Testing

### Run all tests
```bash
npm test
```

### Run specific tests
```bash
npm run test:client    # Frontend tests
npm run test:server    # Backend tests
```

## 🚀 Deployment

### Production Build
```bash
npm run build
```

### Docker Production
```bash
npm run start:prod
```

### Manual Deployment
1. Build the client: `cd client && npm run build`
2. Copy build files to server
3. Start server: `cd server && npm start`
4. Configure Nginx reverse proxy

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch: `git checkout -b feature/amazing-feature`
3. Commit changes: `git commit -m 'Add amazing feature'`
4. Push to branch: `git push origin feature/amazing-feature`
5. Open a Pull Request

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🙏 Acknowledgments

- [Stockfish](https://stockfishchess.org/) - The world's strongest chess engine
- [Chess.js](https://github.com/jhlywa/chess.js) - Chess move validation
- [react-chessboard](https://github.com/Clariity/react-chessboard) - React chess board component

## 📞 Support

If you have any questions or need help:
- Create an [Issue](https://github.com/your-username/chess-platform/issues)
- Join our [Discord](https://discord.gg/chess-platform)
- Email: support@chessplatform.com

---

**Enjoy playing chess! 🏆♔♛**