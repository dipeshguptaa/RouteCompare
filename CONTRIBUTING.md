# Contributing to Rails Routes Comparator

Thank you for your interest in contributing to the Rails Routes Comparator! This document provides guidelines and information for contributors.

## Getting Started

1. Fork the repository on GitHub
2. Clone your fork locally:
   ```bash
   git clone https://github.com/yourusername/rails-routes-comparator.git
   cd rails-routes-comparator
   ```
3. Install dependencies:
   ```bash
   npm install
   ```
4. Start the development server:
   ```bash
   npm run dev
   ```

## Development Guidelines

### Code Style

- **TypeScript**: Use strict TypeScript with proper type definitions
- **React**: Use functional components with hooks
- **File Organization**: Keep related files close together
- **Naming**: Use descriptive names for variables, functions, and components

### Testing

Before submitting changes:
1. Test the application thoroughly
2. Ensure both frontend and backend work correctly
3. Test with various Rails routes.rb file formats
4. Verify CSV export functionality

### Architecture

The application follows a clean separation of concerns:

- **Frontend** (`client/`): React application with TypeScript
- **Backend** (`server/`): Express.js API with TypeScript
- **Shared** (`shared/`): Common types and schemas
- **Services** (`server/services/`): Business logic and route parsing

## Submitting Changes

### Pull Request Process

1. Create a new branch for your feature:
   ```bash
   git checkout -b feature/your-feature-name
   ```

2. Make your changes and commit them:
   ```bash
   git add .
   git commit -m "Add: your feature description"
   ```

3. Push to your fork:
   ```bash
   git push origin feature/your-feature-name
   ```

4. Create a Pull Request on GitHub

### Commit Messages

Use clear, descriptive commit messages:
- `Add: new feature description`
- `Fix: bug description`
- `Update: enhancement description`
- `Refactor: code improvement description`

## Areas for Contribution

### High Priority
- **Route Parser Improvements**: Support for more complex Rails routing patterns
- **Performance Optimization**: Handling larger route files efficiently
- **UI/UX Enhancements**: Better visualization of route differences
- **Error Handling**: More robust error messages and validation

### Medium Priority
- **Export Formats**: Additional export formats (JSON, XML)
- **Route Visualization**: Graphical representation of route structures
- **Diff View**: Side-by-side highlighting of differences
- **Search Enhancement**: Advanced search and filtering options

### Low Priority
- **Documentation**: Additional examples and guides
- **Testing**: Unit and integration test coverage
- **Accessibility**: WCAG compliance improvements
- **Mobile**: Responsive design enhancements

## Code Review Guidelines

All contributions will be reviewed for:

1. **Functionality**: Does the code work as intended?
2. **Code Quality**: Is the code clean, readable, and maintainable?
3. **Performance**: Are there any performance implications?
4. **Security**: Are there any security concerns?
5. **Documentation**: Is the code properly documented?

## Bug Reports

When reporting bugs, please include:

1. **Description**: Clear description of the issue
2. **Steps to Reproduce**: Detailed steps to reproduce the bug
3. **Expected Behavior**: What you expected to happen
4. **Actual Behavior**: What actually happened
5. **Environment**: Browser, OS, Node.js version
6. **Sample Files**: If possible, include sample routes.rb files that cause the issue

## Feature Requests

For new features, please:

1. Check if the feature already exists or is planned
2. Describe the use case and benefit
3. Provide mockups or examples if applicable
4. Be open to discussion and feedback

## Development Setup

### Requirements

- Node.js 20 or higher
- npm or yarn
- Modern web browser

### Environment Variables

For database functionality (optional):
```env
DATABASE_URL=postgresql://user:password@host:port/database
```

### Database Setup (Optional)

If using PostgreSQL:
```bash
npm run db:push
```

## Questions?

If you have questions about contributing:

1. Check existing issues and discussions
2. Create a new issue with the "question" label
3. Join our community discussions

Thank you for contributing to Rails Routes Comparator!