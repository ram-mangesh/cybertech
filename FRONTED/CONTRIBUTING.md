# Contributing to InstaClone

Thank you for your interest in contributing to InstaClone! We welcome contributions from developers of all skill levels.

## 🎯 How to Contribute

### 1. Report Bugs
If you find a bug, please create an issue with:
- Clear title
- Detailed description
- Steps to reproduce
- Expected vs actual behavior
- Screenshots/videos if applicable
- Environment details (OS, Browser, Node version)

### 2. Suggest Features
We'd love to hear your ideas! Please open an issue with:
- Feature description
- Use case/motivation
- Proposed solution
- Alternative solutions
- Any relevant images or mockups

### 3. Submit Code Changes

#### Setup Development Environment
```bash
# Fork the repository
git clone https://github.com/your-username/instaclone.git
cd instaclone

# Create a feature branch
git checkout -b feature/your-feature-name

# Install dependencies
npm install

# Make your changes
# Test your changes
npm run dev

# Commit with clear message
git commit -m "Add feature: description"

# Push to your fork
git push origin feature/your-feature-name

# Create Pull Request
# Go to GitHub and create PR with detailed description
```

#### Coding Standards

**Frontend (React/JavaScript)**
```javascript
// Use functional components
export default function ComponentName() {
  return (
    <div>
      {/* Component content */}
    </div>
  );
}

// Use hooks for state management
const [state, setState] = useState(initialValue);

// Use destructuring
const { prop1, prop2 } = object;

// Use const/let, avoid var
const variable = 'value';

// Use arrow functions
const handleClick = () => {
  // handler code
};
```

**Backend (Java/Spring Boot)**
```java
// Use meaningful names
@RestController
@RequestMapping("/api/resource")
public class ResourceController {
  
  // Inject dependencies
  @Autowired
  private ResourceService service;
  
  // Document endpoints
  @PostMapping
  @Operation(summary = "Create resource")
  public ResponseEntity<Resource> create(@RequestBody ResourceRequest request) {
    return ResponseEntity.ok(service.create(request));
  }
}
```

**Naming Conventions**
- Classes: PascalCase (`UserController`)
- Methods/Variables: camelCase (`getUserById`)
- Constants: UPPER_SNAKE_CASE (`MAX_SIZE = 100`)
- Database columns: snake_case (`user_id`)

#### Git Commit Messages
```
Format: <type>: <subject>

Types:
- feat: New feature
- fix: Bug fix
- docs: Documentation
- style: Code style (no logic change)
- refactor: Refactoring code
- perf: Performance improvement
- test: Adding tests
- chore: Maintenance

Examples:
feat: Add like functionality to posts
fix: Fix infinite scroll pagination bug
docs: Update API documentation
refactor: Optimize database queries
```

### 4. Improve Documentation

Help improve our documentation by:
- Fixing typos and grammar
- Clarifying explanations
- Adding examples
- Improving structure
- Translating documentation

### 5. Answer Questions

Help other users by:
- Answering GitHub issues
- Helping in discussions
- Sharing knowledge
- Providing examples

## 📋 Pull Request Process

### Before Creating PR
1. **Branch off latest**: `git checkout -b feature/name`
2. **Make changes**: Follow coding standards
3. **Test locally**: Run `npm run dev` and test thoroughly
4. **Update documentation**: If applicable
5. **Add tests**: For new features
6. **Run linter**: `npm run lint` (if available)

### PR Description Template
```markdown
## Description
Brief description of what this PR does

## Type of Change
- [ ] Bug fix
- [ ] New feature
- [ ] Documentation update
- [ ] Performance improvement
- [ ] Refactoring

## Related Issues
Fixes #(issue number)

## Testing Done
- [ ] Tested on desktop
- [ ] Tested on mobile
- [ ] Tested in dark mode
- [ ] All existing tests pass

## Screenshots (if applicable)
Add screenshots for UI changes

## Checklist
- [ ] Code follows style guidelines
- [ ] Documentation is updated
- [ ] No new warnings generated
- [ ] Tests added/updated
- [ ] Works on desktop and mobile
```

### Review Process
1. **Automated Checks**: CI/CD pipeline runs tests
2. **Code Review**: Maintainers review your code
3. **Feedback**: We may request changes
4. **Approval**: Once approved, we merge
5. **Release**: Your contribution goes live!

## 🏗️ Project Structure for Contributors

### Frontend
```
frontend/src/
├── components/      # Reusable components
├── pages/          # Page components (routes)
├── context/        # Context providers
├── services/       # API services
└── styles/         # Global styles
```

When adding new components:
1. Create in `components/` directory
2. Export as default
3. Add PropTypes or TypeScript
4. Add documentation
5. Use consistent styling

### Backend
```
backend/src/main/java/com/chat/
├── config/         # Configuration
├── entity/         # JPA entities
├── repository/     # Data access
├── service/        # Business logic
├── controller/     # REST endpoints
└── request/response/  # DTOs
```

When adding new endpoints:
1. Create entity if needed
2. Create repository interface
3. Create service class
4. Create controller endpoint
5. Add request/response DTOs
6. Document with OpenAPI

## 🐛 Bug Reports

### High Priority Bugs
- Security vulnerabilities
- Data loss
- Crashes
- Major features broken

### How to Report
1. Check if bug is already reported
2. Provide clear reproduction steps
3. Share error messages/logs
4. Include environment info
5. Attach screenshots/videos

## 🎨 Feature Requests

### Good Feature Requests Include
- Clear use case
- Proposed solution
- Alternative approaches
- Impact on users
- Related features

## 📦 Development Environment

### Required Tools
- Node.js 16+
- Java 17+
- MySQL 8.0+
- Git

### IDE Recommendations
- VS Code (Frontend)
- IntelliJ IDEA (Backend)
- DBeaver (Database)

### Useful Extensions (VS Code)
- ES7+ React/Redux/React-Native snippets
- Tailwind CSS IntelliSense
- Prettier
- ESLint
- Thunder Client (API testing)

## 🧪 Testing

### Frontend Testing
```bash
# Run tests
npm run test

# Run tests in watch mode
npm run test:watch

# Generate coverage
npm run test:coverage
```

### Backend Testing
```bash
# Run tests
mvn test

# Run specific test
mvn test -Dtest=TestClassName

# Generate coverage
mvn test jacoco:report
```

## 📖 Documentation Standards

### Code Comments
```javascript
// ✅ Good
// Calculate user engagement score based on likes and comments
const calculateEngagement = (likes, comments) => {
  return (likes * 0.7) + (comments * 0.3);
};

// ❌ Avoid
// calc engagement
const calcEng = (l, c) => l * 0.7 + c * 0.3;
```

### Function Documentation
```javascript
/**
 * Create a new post
 * @param {Object} postData - Post data object
 * @param {string} postData.caption - Post caption
 * @param {File} postData.image - Post image file
 * @param {number} userId - User ID
 * @returns {Promise<Post>} Created post object
 * @throws {Error} If post creation fails
 */
export async function createPost(postData, userId) {
  // Implementation
}
```

## 🚀 Release Process

### Version Numbering (Semantic Versioning)
- MAJOR: Breaking changes
- MINOR: New features
- PATCH: Bug fixes

Example: v1.2.3

### Release Checklist
- [ ] Update version in package.json
- [ ] Update CHANGELOG.md
- [ ] Run all tests
- [ ] Build for production
- [ ] Create git tag
- [ ] Publish release notes
- [ ] Deploy to staging
- [ ] Deploy to production

## 💡 Tips for Contributors

### Before You Start
- Read the existing code
- Check similar implementations
- Ask questions in discussions
- Claim issues to avoid duplicates

### While Developing
- Test frequently
- Keep commits atomic
- Write meaningful messages
- Ask for help if stuck

### Before Submitting PR
- Review your own code first
- Test on different browsers
- Check responsive design
- Run linter
- Update documentation

### Best Practices
- Small, focused PRs (easier to review)
- One feature per PR
- Clear commit messages
- Reference related issues
- Write tests for new code

## 🆘 Getting Help

- **Discussions**: GitHub Discussions for questions
- **Issues**: Use issues for bugs/features
- **Discord**: Join our community server
- **Email**: support@instaclone.com

## 📜 Code of Conduct

Be respectful and professional:
- ✅ Be welcoming
- ✅ Give constructive feedback
- ✅ Assume good intent
- ❌ No harassment
- ❌ No discrimination
- ❌ No offensive language

## 🎁 Recognition

Contributors will be:
- Listed in CONTRIBUTORS.md
- Mentioned in release notes
- Added to Hall of Fame
- Credited in README

## 📝 License

By contributing, you agree that your contributions will be licensed under the MIT License.

---

**Thank you for contributing to InstaClone!** 🙌

Your contributions make this project better for everyone!

Last Updated: 2024
