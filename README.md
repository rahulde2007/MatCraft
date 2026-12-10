<div align="center">

# MatCraft

### MatCraft is a precision cutting mat design application for creating customizable SVG backgrounds. It includes grids, rulers, guides, backgrounds, image overlays, and SVG/PNG exports.

</div>

## Key Features

- **Advanced Grid Customization**: Fine-tune your cutting mat's dimensions, padding, grid density, sub-grids, and visual thickness.
- **Unit Flexibility**: Seamlessly toggle between Millimeters (mm), Centimeters (cm), and Inches (in) with mathematically precise scaling.
- **Image Import & Manipulation**: Upload overlay images directly onto the mat. Precisely scale, rotate, adjust opacity, and modify border radius through dedicated controls.
- **Robust History System**: Make mistakes fearlessly. Features a fully-integrated, debounced global Undo/Redo engine that tracks both mat settings and image manipulations.
- **Dark & Light Themes**: Beautiful, hand-crafted color palettes with system-sync and seamless dark mode toggling, ensuring the app looks gorgeous in any lighting.
- **Precision Exporting**:
  - **Export to SVG**: Download a pristine, infinitely scalable vector graphic of your mat.
  - **Export to PNG**: Download a high-resolution, background-free transparent PNG of your current workspace.
- **Mobile Responsive**: Carefully crafted slide-up drawer controls for mobile users, keeping the workspace unhindered on smaller devices.

## Technology Stack

This project is built with modern, performant web technologies:

- **Framework**: [Next.js](https://nextjs.org/) (App Router)
- **Language**: [TypeScript](https://www.typescriptlang.org/)
- **State Management**: [Zustand](https://zustand-demo.pmnd.rs/) (Fast, scalable state & history management)
- **Styling**: [Tailwind CSS](https://tailwindcss.com/)
- **UI Components**: [Shadcn UI](https://ui.shadcn.com/) & Radix UI
- **Icons**: [Lucide React](https://lucide.dev/)
- **Theme Management**: `next-themes`
- **Code Quality & CI**: ESLint, Prettier, Husky (Git hooks), and GitHub Actions

## Getting Started

To run this project locally, follow these steps:

### Installation

1. **Enter the project directory:**

   ```bash
   cd MatCraft
   ```

2. **Install dependencies:**

   ```bash
   npm install
   ```

3. **Start the development server:**

   ```bash
   npm run dev
   ```

4. **Open your browser:**
   Navigate to [http://localhost:3000](http://localhost:3000) to see the application running.

## Code Quality & CI/CD

This project enforces strict code quality and formatting standard.

- **Linting & Formatting**: Run `npm run lint` and `npm run format` locally to check for issues.
- **Pre-commit Hooks**: [Husky](https://typicode.github.io/husky/) ensures that all commits automatically run ESLint and Prettier checks before pushing code.
- **Continuous Integration**: A GitHub Actions workflow automatically builds the project and tests for linting/formatting errors on every `push` and `pull_request` to the `main` branch.

<div align="center">

<h2 align="center">Author</h2>

<p align="center"><strong>RAHUL DE</strong></p>

<p align="center"><strong>Created with ❤️ by RAHUL DE</strong></p>

</div>
