# YAML Formatter Browser Extension

A Chrome/Chromium browser extension that automatically formats and beautifies YAML files when viewed in the browser, making them easy to read with syntax highlighting, collapsible sections, and theme support.

## Features

- **Automatic YAML Detection**: Automatically detects and formats YAML content when viewing `.yaml` or `.yml` files in the browser
- **Syntax Highlighting**: Clean, readable formatting with proper indentation and color coding
- **Collapsible Sections**: Click to expand/collapse objects and arrays for better navigation
- **Theme Support**: 
  - Auto-detection of system dark/light mode
  - Manual theme override options (force light/dark)
- **Toggle View**: Switch between formatted and raw YAML views
- **Performance Optimized**: Handles files up to 3MB efficiently
- **Zero Dependencies**: Custom YAML parser implementation

## Technology Stack

- **TypeScript**: Main development language
- **Deno**: Build system and task runner
- **esbuild**: Fast bundling and compilation
- **Manifest V3**: Modern Chrome extension architecture
- **Custom CSS**: Theming and styling system

## Project Structure

```
yaml-formatter/
├── src/
│   ├── content.entry.ts      # Main content script entry point
│   ├── manifest.json         # Chrome extension manifest
│   ├── style.css            # Light theme styles
│   ├── styleDark.css        # Dark theme styles
│   ├── icons/               # Extension icons (32px, 128px)
│   ├── lib/
│   │   ├── assert.ts        # Assertion utilities
│   │   ├── beforeAll.ts     # Initialization code
│   │   ├── buildDom.ts      # DOM tree builder for YAML
│   │   ├── constants.ts     # Type constants
│   │   ├── getValueType.ts  # YAML value type detection
│   │   ├── templates.ts     # DOM templates
│   │   └── types.ts         # TypeScript type definitions
│   └── options/             # Extension options (future use)
├── tasks/
│   └── build.ts             # Build script
├── deno.json                # Deno configuration
├── package.json             # Node.js dependencies (for types)
├── tsconfig.json            # TypeScript configuration
└── test.yaml                # Test file for development
```

## Core Components

### YAML Parser (`content.entry.ts`)
- Custom lightweight YAML parser for basic structures
- Handles objects, arrays, strings, numbers, booleans, and null values
- Supports nested structures and proper type detection
- Performance optimized for browser environment

### DOM Builder (`lib/buildDom.ts`)
- Recursively builds interactive DOM tree from parsed YAML
- Creates collapsible/expandable elements for objects and arrays
- Applies proper CSS classes for syntax highlighting

### Theme System
- CSS-based theming with light and dark modes
- Uses Chrome storage API for theme preferences
- Automatic system theme detection via `prefers-color-scheme`

## Development
### Prerequisites
- [Deno](https://deno.land/) (latest version)
- Chrome/Chromium browser for testing

### Build Commands
```bash
# Build the extension
deno task build
# Development build (if dev task exists)
deno task dev
```

### Build Process
1. Compiles TypeScript using esbuild
2. Bundles CSS files as text imports
3. Copies static assets (manifest, icons)
4. Outputs to `./dist` folder

### Loading in Browser
1. Open Chrome and navigate to `chrome://extensions/`
2. Enable "Developer mode"
3. Click "Load unpacked"
4. Select the `./dist` folder

## Configuration

### Manifest Permissions
- `storage`: For theme preferences
- `host_permissions`: To access all URLs for YAML detection
- `content_scripts`: Runs on all pages to detect YAML content

### Performance Limits
- Maximum file size: 3MB (configurable in code)
- Optimized for typical YAML configuration files

## Usage
1. Install the extension in Chrome
2. Navigate to any YAML file URL (e.g., GitHub raw YAML files)
3. The extension automatically detects and formats the content
4. Use toggle buttons to switch between "Raw" and "Parsed" views
5. Click expand/collapse buttons (⊕/⊖) to navigate large structures
6. Use Cmd/Ctrl+click for bulk expand/collapse operations

## File Type Support
The extension detects YAML content by:
- URL patterns ending in `.yaml` or `.yml`
- Content pattern matching (key:value pairs, arrays with `-`)
- Validation through parsing

## License
Open source project

## Contributing
1. Fork the repository
2. Create a feature branch
3. Make changes and test with `deno task build`
4. Submit a pull request
