# Contributing to Omarchy Hub

Thank you for your interest in contributing to Omarchy Hub! This community-driven website collects and shares themes, setups, resources, and tools for [Omarchy](https://omarchy.org).

## How to Contribute

### 1. Adding New Content

You can contribute by adding new content to any of these categories:

- **Setups**: Share your Omarchy workstation configurations
- **Themes**: Submit custom color schemes and visual themes  
- **Plugins**: Submit shell plugins for Omarchy 4
- **Resources**: Add helpful documentation, guides, and tutorials
- **Links**: Suggest useful Omarchy-related links

### 2. Contribution Methods

#### Option A: GitHub Issues (Recommended for Beginners)
1. Go to [Issues](https://github.com/deepakness/omarchy-hub/issues)
2. Click "New Issue"
3. Choose the appropriate template:
   - 🖥️ **Setup Submission**
   - 🎨 **Theme Submission** 
   - 🧩 **Plugin Submission**
   - 📚 **Resource Submission**
   - 🔗 **Link Submission**
4. Fill out the template with your content details
5. We'll add it to the website for you!

#### Option B: Direct Pull Request (For Developers)
1. Fork this repository
2. Add your content to the appropriate JSON file in `/data/`
3. Follow the data structure guidelines below
4. Submit a pull request

## Content Guidelines

### Setup Submissions

**Required Information:**
- Setup name
- Brief one-line description
- Device/hardware details
- High-quality screenshot (1920x1080 or higher)
- Link to your post/social media (Twitter, Reddit, etc.)
- Relevant tags

**Screenshot Requirements:**
- Minimum resolution: 1920x1080
- Show your actual Omarchy desktop
- Good lighting and clear visibility
- No personal information visible

**Data Structure:**
```json
{
  "id": "123",
  "name": "Your Setup Name",
  "description": "Brief one-line description of your setup",
  "screenshot": "setups/setup-123.webp",
  "link": "https://your-post-url.com",
  "device": "Hardware details",
  "category": "Desktop | Laptop | Tablet",
  "tags": ["tag1", "tag2", "tag3"]
}
```

### Theme Submissions

**Required Information:**
- Theme name
- Category (Dark Theme or Light Theme)
- Author name
- GitHub repository or download link
- Screenshot/preview image
- Relevant tags

**Screenshot Requirements:**
- Show the theme in action (desktop, terminal, etc.)
- High quality and representative of the theme
- Stored locally in `public/themes/<slug>-1.webp` for direct PRs (for GitHub issues, you can upload an image or provide a URL and we'll download and optimize it)

**Data Structure:**
```json
{
  "id": "123",
  "name": "Theme Name",
  "category": "Dark Theme | Light Theme",
  "description": "Optional one-line description",
  "link": "https://github.com/your-repo/theme",
  "author": "Your Name",
  "screenshot": "themes/theme-name-123.webp",
  "tags": ["unofficial", "popular"]
}
```

### Plugin Submissions

**Required Information:**
- Plugin name
- Brief one-line description
- Kind (Bar Widget, Panel, Overlay, Menu, Service, Bar, Shell Suite)
- Category (Widgets, Productivity, System, Hardware, Appearance, Desktop, Developer Tools)
- Author (GitHub username)
- Link to the public plugin repository
- Install command
- Screenshot (required; stored locally in `public/plugins/<slug>-1.webp` for direct PRs, or uploaded/linked in a GitHub issue)
- Relevant tags

**Requirements:**
- The plugin should be installable with `omarchy plugin add <repo>`, or have clear setup steps in its README
- The plugin repository should include a valid `manifest.json`
- Plugins run unsandboxed inside the Omarchy shell process, so only submit code you are happy for people to run

**Data Structure:**
```json
{
  "id": "unique-id",
  "name": "Plugin Name",
  "description": "Brief one-line description of the plugin",
  "kind": "bar-widget",
  "category": "Widgets",
  "author": "GitHub username",
  "link": "https://github.com/username/omarchy-plugin",
  "install": "omarchy plugin add https://github.com/username/omarchy-plugin.git --enable",
  "screenshot": "plugins/plugin-name-1.webp",
  "tags": ["bar", "productivity"]
}
```

### Resource Submissions

**Required Information:**
- Resource name
- Brief one-line description
- Category (Documentation, Article, Discussion, Development, Application, or Tool)
- Author name
- Link to the resource
- Relevant tags

**Data Structure:**
```json
{
  "id": "unique-id",
  "name": "Resource Name",
  "description": "Brief one-line description of the resource",
  "category": "Documentation",
  "link": "https://resource-url.com",
  "author": "Author Name",
  "tags": ["guide", "tutorial", "official"]
}
```

### Link Submissions

**Required Information:**
- Link name
- URL
- Should be Omarchy-related

**Data Structure:**
```json
{
  "name": "Link Name",
  "url": "https://link-url.com"
}
```

## Image Guidelines

### For Setup Screenshots
1. **File Format**: JPG, PNG or WebP (the pipeline stores WebP)
2. **Resolution**: Minimum 1920x1080 source; stored at 1080px max width
3. **File Size**: Under 2MB
4. **Naming**: Copy it into `public/setups/setup-<next-id>.<ext>`
5. **Upload**: Include it in your issue or PR with the image file

### For Theme Screenshots
1. **File Format**: PNG, JPG or WebP (the pipeline stores WebP)
2. **Resolution**: Minimum 1920x1080 source; stored at 1080px max width
3. **Content**: Show the theme in action (desktop, terminal, applications)
4. **Naming**: Copy it into `public/themes/<slug>-1.<ext>`

### For Plugin Screenshots
1. **File Format**: PNG, JPG or WebP
2. **Resolution**: 1600x900 or higher source; stored at 1080px max width
3. **Content**: Show the plugin running on an Omarchy desktop
4. **Naming**: Copy it into `public/plugins/<slug>-1.<ext>`

Run `npm run optimize-images` after adding any screenshot. It converts each file to WebP (1080px max width), removes the original, updates the content hashes, and makes the `.webp` filename the one to reference in `data/*.json`.

## Review Process

1. **Issues**: We review all issues within 48 hours
2. **Pull Requests**: We review PRs within 24 hours
3. **Content Quality**: We ensure all submissions meet our guidelines
4. **Approval**: Approved content is added to the website within 24 hours

## Before Opening a Pull Request

```bash
npm run optimize-images   # convert new screenshots to WebP
npm run generate-docs     # refresh SETUPS/THEMES/PLUGINS/RESOURCES and README stats
npm run validate          # ids, fields, categories, tags, links, images, hashes
npm run build             # validate + production build
```

CI repeats lint, typecheck, validation, the generated-docs check, and the build.

## Code of Conduct

- Be respectful and constructive
- Provide accurate information
- Follow the content guidelines
- No spam or promotional content unrelated to Omarchy
- Respect others' intellectual property

## Getting Help

- **Questions**: Open a [Discussion](https://github.com/deepakness/omarchy-hub/discussions)
- **Issues**: Use [Issues](https://github.com/deepakness/omarchy-hub/issues)
- **Contact**: Reach out to [@deepakness](https://github.com/deepakness)

## Recognition

Contributors are recognized in:
- The website's contributor section
- GitHub contributor list
- Special mentions for exceptional contributions

Thank you for helping build the Omarchy community! 🚀
