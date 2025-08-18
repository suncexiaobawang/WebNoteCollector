# WebNoteCollector

A powerful browser extension for collecting, organizing, and managing web content with AI-powered tagging and smart organization features.

## Features

### Core Features
- **One-Click Bookmarking**: Save web pages instantly with floating collection button
- **Smart AI Tagging**: Automatic content analysis and intelligent tag generation
- **Advanced Search**: Full-text search across all saved content
- **Tag Management**: Organize bookmarks with customizable tags and colors
- **Content Preview**: View page content without leaving the extension
- **Notes & Annotations**: Add personal notes to any bookmark

### Premium Features
- **Deep Content Analysis**: AI-powered content understanding and categorization
- **Smart Recommendations**: Intelligent tag suggestions based on content
- **Advanced Export Options**: Multiple export formats and scheduling
- **Bulk Operations**: Batch editing and management tools

## Installation

### Development Setup

1. **Clone the repository**
   ```bash
   git clone https://github.com/your-username/web-note-collector.git
   cd web-note-collector
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Build the extension**
   ```bash
   npm run build
   ```

4. **Load in Chrome**
   - Open Chrome and navigate to `chrome://extensions/`
   - Enable "Developer mode" in the top right
   - Click "Load unpacked" and select the `dist` folder

### Production Build

```bash
npm run build:extension
```

## Development

### Project Structure

```
src/
├── extension/
│   ├── background/          # Service worker scripts
│   │   └── background.ts
│   ├── content/             # Content scripts
│   │   ├── content.ts
│   │   └── floating-button.ts
│   ├── popup/               # Extension popup UI
│   │   ├── components/
│   │   ├── PopupApp.tsx
│   │   └── popup.tsx
│   ├── options/             # Settings page
│   │   ├── components/
│   │   ├── OptionsApp.tsx
│   │   └── options.tsx
│   └── shared/              # Shared utilities
│       ├── storage.ts
│       ├── ai-service.ts
│       ├── message-handler.ts
│       └── page-extractor.ts
├── components/              # Reusable React components
├── hooks/                   # Custom React hooks
├── lib/                     # Utility libraries
└── pages/                   # Additional pages
```

### Available Scripts

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run build:extension` - Build extension for distribution
- `npm run preview` - Preview production build
- `npm run lint` - Run ESLint
- `npm run type-check` - Run TypeScript type checking

### Technology Stack

- **Frontend**: React 18 + TypeScript
- **Styling**: Tailwind CSS
- **Build Tool**: Vite
- **Extension API**: Manifest V3
- **Storage**: IndexedDB + Chrome Storage API
- **AI Integration**: OpenAI API (Premium)
- **State Management**: Zustand
- **Routing**: React Router

## Usage

### Basic Usage

1. **Save a Page**: Click the floating bookmark button or use the popup
2. **View Bookmarks**: Open the extension popup to browse saved pages
3. **Search Content**: Use the search bar to find specific bookmarks
4. **Organize with Tags**: Add tags to categorize your bookmarks
5. **Add Notes**: Click on any bookmark to add personal notes

### Advanced Features

1. **AI Tagging**: Enable AI analysis in settings for automatic tag generation
2. **Bulk Management**: Use the options page for bulk operations
3. **Data Export**: Export your data in JSON format from settings
4. **Custom Tags**: Create and manage custom tag categories

## Configuration

### User Settings

Access settings through the extension popup or options page:

- **General**: Basic preferences and display options
- **AI Settings**: Configure AI tagging and analysis (Premium)
- **Tags**: Manage tag categories and colors
- **Data**: Import/export and backup options

### AI Configuration (Premium)

1. Add your OpenAI API key in settings
2. Choose analysis depth (title-based vs content-based)
3. Configure tag generation preferences
4. Set up automatic categorization rules

## API Integration

### OpenAI Integration (Premium)

The extension integrates with OpenAI's API for advanced content analysis:

- **Content Analysis**: Extracts key topics and themes
- **Smart Tagging**: Generates relevant tags based on content
- **Categorization**: Automatically organizes content by type
- **Summarization**: Creates concise summaries of long articles

## Privacy & Security

- **Local Storage**: All data stored locally in your browser
- **No Tracking**: No user analytics or tracking
- **Secure API**: All API calls use secure HTTPS
- **Data Control**: Full control over your data with export/import

## Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

### Development Guidelines

- Follow TypeScript best practices
- Use Tailwind CSS for styling
- Write meaningful commit messages
- Add tests for new features
- Update documentation as needed

## License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## Support

- **Issues**: Report bugs on [GitHub Issues](https://github.com/your-username/web-note-collector/issues)
- **Discussions**: Join discussions on [GitHub Discussions](https://github.com/your-username/web-note-collector/discussions)
- **Email**: Contact us at support@webnote-collector.com

## Roadmap

### Upcoming Features

- [ ] Mobile companion app
- [ ] Team collaboration features
- [ ] Advanced search filters
- [ ] Integration with note-taking apps
- [ ] Offline reading mode
- [ ] Custom themes and layouts

### Version History

- **v1.0.0** - Initial release with core features
- **v1.1.0** - AI tagging and advanced search (Planned)
- **v1.2.0** - Team features and collaboration (Planned)

## Acknowledgments

- Built with [Vite](https://vitejs.dev/)
- UI components inspired by [Tailwind UI](https://tailwindui.com/)
- Icons from [Heroicons](https://heroicons.com/)
- AI powered by [OpenAI](https://openai.com/)

---

**WebNoteCollector** - Collect, Organize, Discover 🚀
