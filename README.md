# 🎨 Infinite Canvas

A powerful, feature-rich infinite canvas application built with React, TypeScript, and modern web technologies. Create, draw, and organize your ideas on an unlimited digital canvas with professional-grade tools and intuitive controls.

🔗 **Live Repository**: [https://github.com/TagorianPadmesh/infinite-canvas](https://github.com/TagorianPadmesh/infinite-canvas)

## ✨ Features

### 🖌️ Drawing Tools
- **Free Draw/Sketch**: Smooth, pressure-sensitive drawing with mouse or touch
- **Shapes**: Rectangle, circle, and connector tools
- **Text**: Rich text elements with customizable styling
- **Selection**: Multi-select, move, resize, and edit elements

### 🎨 Color System
- **100+ Predefined Colors**: Organized in 10 color categories (basic, reds, oranges, yellows, greens, teals, blues, indigos, purples, pinks)
- **Custom Colors**: HTML5 color picker and hex code input
- **Recent Colors**: Automatic tracking of recently used colors
- **Smart Organization**: Tabbed interface for easy color management

### 🚀 Canvas Features
- **Infinite Zoom & Pan**: Smooth navigation with mouse wheel and drag
- **Grid & Snap**: Optional grid display and snap-to-grid functionality
- **Undo/Redo**: Full command history with unlimited undo/redo
- **Export**: Save your work as PNG images or JSON data

### 🎯 User Interface
- **Dark Theme**: Professional dark interface optimized for long work sessions
- **Floating Toolbar**: Accessible tool palette with intuitive icons
- **Status Bar**: Real-time display of element count, zoom level, and tool status
- **Responsive Design**: Works on desktop, tablet, and mobile devices

### 🔧 Advanced Features
- **Modal Panels**: Knowledge base, templates, and integrations
- **Accessibility**: Keyboard shortcuts and ARIA labels
- **Performance**: Optimized rendering for smooth interaction with hundreds of elements
- **Modern Architecture**: Built with React hooks, TypeScript, and component-based design

## 🛠️ Technology Stack

- **Frontend**: React 18 + TypeScript
- **Build Tool**: Vite
- **Styling**: Tailwind CSS
- **Icons**: Lucide React
- **Canvas Rendering**: HTML5 Canvas API
- **State Management**: React Hooks with custom canvas state management
- **Bundling**: Modern ES modules with hot reload

## 🚀 Getting Started

### Prerequisites
- Node.js (v16 or higher)
- npm or yarn

### Installation

1. **Clone the repository**
   ```bash
   git clone https://github.com/TagorianPadmesh/infinite-canvas.git
   cd infinite-canvas
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Start the development server**
   ```bash
   npm run dev
   ```

4. **Open your browser**
   Navigate to `http://localhost:5173` to see the application

### Build for Production

```bash
npm run build
```

The built files will be in the `dist` directory.

## 🎮 Usage

### Basic Controls
- **Pan**: Click and drag on empty canvas area
- **Zoom**: Mouse wheel or zoom controls in toolbar
- **Select**: Click on elements or drag to select multiple
- **Draw**: Select sketch tool and draw with mouse/touch

### Tools
- **Select (V)**: Default selection and manipulation tool
- **Text (T)**: Click to add text elements
- **Rectangle (R)**: Draw rectangular shapes
- **Circle (C)**: Draw circular shapes
- **Connector (L)**: Connect elements with lines
- **Sketch (S)**: Free-form drawing tool

### Color Picker
- Click the color picker on the right side
- Choose from organized color palettes
- Use custom colors or hex codes
- Recent colors are automatically saved

### Export & Save
- **PNG Export**: Save canvas as high-quality image
- **JSON Export**: Save complete canvas state for later loading
- **Undo/Redo**: Navigate through your edit history

## 🏗️ Project Structure

```
src/
├── components/          # React components
│   ├── Canvas/         # Core canvas functionality
│   ├── Toolbar/        # Tool palette and controls
│   ├── StatusBar/      # Status display
│   └── ...
├── hooks/              # Custom React hooks
├── services/           # External service integrations
├── types/              # TypeScript type definitions
├── utils/              # Utility functions
└── App.tsx            # Main application component
```

## 🤝 Contributing

We welcome contributions! Please feel free to submit a Pull Request. For major changes, please open an issue first to discuss what you would like to change.

### Development Guidelines
- Follow TypeScript best practices
- Use the existing component structure
- Add tests for new features
- Update documentation as needed

## 📝 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🎯 Roadmap

- [ ] Collaborative editing with real-time sync
- [ ] More shape tools (arrow, star, polygon)
- [ ] Layer management system
- [ ] Advanced text formatting
- [ ] Vector export (SVG)
- [ ] Template gallery
- [ ] Plugin system
- [ ] Mobile app versions

## 🙏 Acknowledgments

- Built with modern web technologies
- Inspired by professional design tools
- Icons provided by Lucide
- UI components styled with Tailwind CSS

## 📞 Support

If you have any questions or need help, please open an issue on the [GitHub repository](https://github.com/TagorianPadmesh/infinite-canvas/issues) or contact the maintainers.

## 🌟 Star the Project

If you find this project useful, please consider giving it a star on GitHub! ⭐

---

**Made with ❤️ for creators and designers everywhere**