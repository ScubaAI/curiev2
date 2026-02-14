# Public Assets Directory

This directory is for storing static assets that need to be publicly accessible in the CurieV2 application.

## Purpose

Files placed in this directory will be served at the root path (`/assets/`) and can be referenced directly in your application.

## Recommended Organization

```
public/assets/
├── images/
│   ├── hero/           # Hero section images
│   ├── backgrounds/    # Background images
│   └── content/        # General content images
├── icons/
│   ├── features/       # Feature-specific icons
│   ├── social/         # Social media icons
│   └── ui/             # UI-related icons
└── illustrations/      # SVG illustrations and graphics
```

## Usage Examples

### In Next.js Components

```jsx
// Using the Image component (recommended)
import Image from 'next/image';

<Image 
  src="/assets/images/hero/hero-image.png"
  alt="Hero image"
  width={800}
  height={600}
/>

// Direct reference in CSS/inline styles
<div style={{ backgroundImage: 'url(/assets/images/backgrounds/pattern.svg)' }}>
```

### In CSS Files

```css
.hero-section {
  background-image: url('/assets/images/hero/background.jpg');
}
```

## Asset Types

### Hero Images
- High-quality images for landing page hero sections
- Recommended formats: WebP, AVIF, or optimized PNG/JPG
- Consider multiple sizes for responsive design

### Public Icons
- Custom icons not available in icon libraries
- SVG format preferred for scalability
- Keep file sizes minimal

### Other Static Assets
- PDFs for download
- Static JSON files
- Fonts (if not using web font services)

## Best Practices

1. **Optimize Images**: Use tools like ImageOptim, TinyPNG, or Next.js Image Optimization
2. **Use Modern Formats**: Prefer WebP or AVIF over PNG/JPG when possible
3. **Naming Convention**: Use lowercase, hyphens for spaces (e.g., `hero-background.jpg`)
4. **Keep It Minimal**: Only store truly static assets here; use the `public/` root for favicon, logo, etc.

## Notes

- This directory is tracked by Git via the `.gitkeep` file
- Large binary files should be considered for Git LFS or external storage (CDN, cloud storage)
- Remember to update this README when adding new asset categories
