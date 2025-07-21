# Code Review

Please perform a comprehensive code review of the current changes or specified files.

## Review Scope
$ARGUMENTS

## Review Process

1. **Understand Changes**
   - If reviewing staged changes: `git diff --staged`
   - If reviewing specific files: Read the specified files
   - If reviewing a PR: `gh pr view $ARGUMENTS --json files,additions,deletions`
   - If reviewing a local directory: `git diff $ARGUMENTS`
   - If reviewing the entire codebase: `git diff origin/main`

## Review Focus Areas

1. **Code Quality**
   - TypeScript types on all functions and variables
   - Proper React component patterns
   - No console.log() statements in production code
   - Proper error handling with try/catch or error boundaries
   - Following ESLint/Prettier rules
   - JSDoc comments for complex functions

2. **Next.js Best Practices**
   - Proper use of App Router vs Pages Router
   - Server Components vs Client Components usage
   - Correct data fetching patterns (fetch, use client hooks)
   - Proper use of Next.js built-ins (Image, Link, Head, etc.)
   - Route handlers follow RESTful conventions

3. **Security**
   - Input validation on all API routes
   - No XSS vulnerabilities
   - Proper authentication/authorization
   - No hardcoded secrets (use environment variables)
   - Secure cookie handling

4. **Structure**
   - Components organized in logical folders
   - Shared components in components/ or ui/ directories
   - Utils and helpers properly organized
   - API routes follow RESTful structure
   - Tests co-located with components or in __tests__ folders

5. **Linting & Type Checking**
   - npm run lint or yarn lint
   - npm run type-check or tsc --noEmit

6. **Testing**
   - New components have tests
   - API routes have integration tests
   - Edge cases covered
   - Proper mocking of external dependencies

7. **Performance**
   - No unnecessary re-renders
   - Proper use of React.memo, useMemo, useCallback
   - Image optimization with Next.js Image component
   - Bundle size considerations
   - Proper loading states

8. **Documentation**
   - Clear README with setup instructions
   - CLAUDE.md is up to date with any new important utils, dependencies etc for future claude code instances

## Review Output

Create a concise review report with:

```markdown
# Code Review #[number]

## Summary
[2-3 sentence overview]

## Issues Found

### 🔴 Critical (Must Fix)
- [Issue with file:line and suggested fix]

### 🟡 Important (Should Fix)
- [Issue with file:line and suggested fix]

### 🟢 Minor (Consider)
- [Improvement suggestions]

## Good Practices
- [What was done well]

## Test Coverage
Current: X% | Required: 80%
Missing tests: [list]

## Bundle Size Impact
- [Any significant bundle size changes]
- [Performance implications]
```

Save report to PRPs/code_reviews/review[#].md (check existing files first)