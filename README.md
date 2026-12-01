# Omarchy Hub

A community-driven website for collecting and sharing themes, setups, plugins, resources, and links for [Omarchy](https://omarchy.org) - the beautiful, fun & agentic Linux distribution by DHH, built on Arch + Hyprland. <!--STATS:START-->
Currently, omarchy-hub showcases **114 workstation setups**, **124 beautiful themes**, **19 useful resources**, **31 shell plugins** and more from the community.
<!--STATS:END-->

🌐 **Live website**: [omarchy.deepakness.com](https://omarchy.deepakness.com)  
📸 **Workstation setup gallery**: [SETUPS.md](SETUPS.md)  
🎨 **Theme collection**: [THEMES.md](THEMES.md)  
🧩 **Plugin collection**: [PLUGINS.md](PLUGINS.md)

<!-- Badges -->

[![Netlify Status](https://api.netlify.com/api/v1/badges/e4bf623c-783c-4a5e-af63-f655043ace6b/deploy-status)](https://app.netlify.com/projects/omarchy-hub/deploys)
[![License](https://img.shields.io/github/license/deepakness/omarchy-hub?color=64748b)](LICENSE)


## Project structure

```
├── app/                    # Next.js App Router pages
│   ├── layout.tsx          # Root layout component
│   ├── manifest.ts         # Web app manifest
│   ├── not-found.tsx       # Custom 404 page
│   ├── page.tsx            # Homepage with featured content
│   ├── themes/             # Themes section
│   │   ├── layout.tsx      # Themes layout
│   │   └── page.tsx        # Themes listing page
│   ├── setups/             # Setups section
│   │   ├── layout.tsx      # Setups layout
│   │   └── page.tsx        # Setups listing page
│   ├── plugins/            # Plugins section
│   │   ├── layout.tsx      # Plugins layout
│   │   └── page.tsx        # Plugins listing page
│   └── resources/          # Resources section
│       ├── layout.tsx      # Resources layout
│       └── page.tsx        # Resources listing page
├── data/                   # JSON data files
│   ├── themes.json         # Themes data
│   ├── setups.json         # Setups data
│   ├── resources.json      # Resources data
│   ├── plugins.json        # Plugins data
│   ├── releases.json       # Omarchy releases, refreshed by fetch-releases
│   └── links.json          # Links data
├── scripts/                # Automation scripts
│   ├── fetch-releases.js   # Fetch latest Omarchy releases
│   ├── generate-docs.js    # Generate documentation from JSON data
│   ├── optimize-images.js  # Optimize setup, theme and plugin images
│   └── validate-data.js    # Validate data, images, hashes, and README stats
├── public/                 # Static assets
│   ├── setups/             # Setup screenshots
│   ├── themes/             # Theme screenshots
│   └── plugins/            # Plugin screenshots
├── SETUPS.md               # Setup gallery
├── THEMES.md               # Theme collection
├── PLUGINS.md              # Plugin collection
├── RESOURCES.md            # Resources collection
└── CONTRIBUTING.md         # Contribution guidelines
```


## Contributing content

We welcome contributions from the community! There are several ways to contribute:

### 🚀 Quick contribution (recommended)

**For Beginners**: Use our GitHub issue templates for easy submission:

- 🖥️ **[Submit a Setup](https://github.com/deepakness/omarchy-hub/issues/new?template=setup-submission.yml)** - Share your Omarchy workstation
- 🎨 **[Submit a Theme](https://github.com/deepakness/omarchy-hub/issues/new?template=theme-submission.yml)** - Share custom color schemes
- 🧩 **[Submit a Plugin](https://github.com/deepakness/omarchy-hub/issues/new?template=plugin-submission.yml)** - Share shell plugins for Omarchy 4
- 📚 **[Submit a Resource](https://github.com/deepakness/omarchy-hub/issues/new?template=resource-submission.yml)** - Share guides and tutorials
- 🔗 **[Submit a Link](https://github.com/deepakness/omarchy-hub/issues/new?template=link-submission.yml)** - Suggest useful links

### 🔧 Developer contribution

**For Developers**: Submit pull requests directly:

1. Fork the repository
2. Add your content to the appropriate JSON file in `/data/`
3. Follow the data structure guidelines below
4. Submit a pull request

### 📋 Data structure examples

**Setups** (`data/setups.json`):
```json
{
  "id": "123",
  "name": "Setup Name",
  "description": "Brief one-line description of your setup",
  "screenshot": "setups/setup-123.webp",
  "link": "https://social-post-url.com",
  "device": "Hardware details",
  "category": "Desktop | Laptop | Tablet",
  "tags": ["tag1", "tag2"]
}
```

Setups whose source post is gone keep the URL for provenance and set `"deadLink": true`; the card then renders without a link.

**Themes** (`data/themes.json`):
```json
{
  "id": "123",
  "name": "Theme Name",
  "category": "Dark Theme | Light Theme",
  "description": "Optional one-line description",
  "link": "https://github.com/username/theme",
  "author": "Author Name",
  "screenshot": "themes/theme-name-1.webp",
  "tags": ["unofficial", "popular"]
}
```

`"featured": true` pins an entry to the top of the homepage strip; the `#featured` badge is derived from that field, so do not add a `featured` tag. If a theme's upstream repository is gone, omit `link` rather than adding a dead URL.

**Plugins** (`data/plugins.json`):
```json
{
  "id": "123",
  "name": "Plugin Name",
  "description": "Brief one-line description of the plugin",
  "kind": "bar-widget | panel | overlay | menu | service | bar | suite",
  "category": "Widgets | Productivity | System | Hardware | Appearance | Desktop | Developer Tools",
  "author": "GitHub username",
  "link": "https://github.com/username/omarchy-plugin",
  "install": "omarchy plugin add https://github.com/username/omarchy-plugin.git --enable",
  "screenshot": "plugins/plugin-name-1.webp",
  "tags": ["bar", "productivity"]
}
```

**Resources** (`data/resources.json`):
```json
{
  "id": "123",
  "name": "Resource Name",
  "description": "Brief one-line description of the resource",
  "category": "Documentation | Article | Discussion | Development | Application | Tool",
  "link": "https://resource-url.com",
  "author": "Author Name",
  "tags": ["guide", "tutorial"]
}
```

**Links** (`data/links.json`):
```json
{
  "name": "Link Name",
  "url": "https://link-url.com"
}
```

`links.json` is reserved for Omarchy's own destinations (site, repository, marketplace, community, merchandise, security, meetups, hardware). Third-party apps, tools, articles, and guides belong in `resources.json`.

### ✅ Checks before submitting

```bash
npm run validate       # ids, fields, categories, tags, links, images, hashes
npm run generate-docs  # refresh SETUPS/THEMES/PLUGINS/RESOURCES and README stats
npm run build          # runs validate, then production build
```

CI runs the same checks and fails if generated docs are out of date.

### 📖 Detailed guidelines

For complete contribution guidelines, see [CONTRIBUTING.md](CONTRIBUTING.md).


## Community

- 💬 **Discussions**: [GitHub Discussions](https://github.com/deepakness/omarchy-hub/discussions)
- 🐛 **Issues**: [GitHub Issues](https://github.com/deepakness/omarchy-hub/issues)
- 📧 **Contact**: [@deepakness](https://github.com/deepakness)

## Acknowledgments

- [DHH](https://dhh.dk) for creating Omarchy
- The [Arch Linux](https://archlinux.org/) and [Hyprland](https://github.com/hyprwm/Hyprland) communities for their amazing work
- All contributors who share their setups, themes, and resources

## License

This project is open source and available under the [MIT License](LICENSE).