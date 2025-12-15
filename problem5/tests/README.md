# Test Suite

This directory contains comprehensive happy case tests for the promotion code API.

## Test Structure

```
tests/
├── setup.ts                          # Test environment setup
├── domain/
│   └── value-objects/
│       ├── Email.test.ts            # Email Value Object tests
│       ├── Money.test.ts            # Money Value Object tests
│       └── PromotionCodeStatus.test.ts # Status Value Object tests
└── application/
    └── use-cases/
        ├── AuthUseCase.test.ts      # Authentication use case tests
        └── PromotionCodeUseCase.test.ts # Promotion code CRUD tests
```

## Running Tests

```bash
# Run all tests
npm test

# Run tests in watch mode
npm run test:watch

# Run tests with coverage
npm run test:coverage
```

## Test Coverage

### ✅ Value Objects (Domain Layer)

#### Email Value Object
- ✅ Valid email creation
- ✅ Email normalization (lowercase)
- ✅ Email equality comparison
- ✅ Invalid email rejection

#### Money Value Object
- ✅ Valid money creation
- ✅ Custom currency support
- ✅ Decimal rounding
- ✅ Money operations (add, subtract, multiply, percentage, min)
- ✅ Money comparison

#### PromotionCodeStatus Value Object
- ✅ Status creation (ACTIVE, INACTIVE, EXPIRED)
- ✅ Status transitions (activate, deactivate, expire)
- ✅ Status equality
- ✅ Transition validation

### ✅ Use Cases (Application Layer)

#### AuthUseCase
- ✅ User registration
- ✅ User login with correct credentials

#### PromotionCodeUseCase
- ✅ Create promotion code
- ✅ Find promotion code by ID
- ✅ Find all promotion codes
- ✅ Find promotion codes with filters
- ✅ Update promotion code
- ✅ Delete promotion code

## Test Statistics

- **Total Test Suites**: 5
- **Total Tests**: 39
- **All Passing**: ✅

## Test Philosophy

These tests focus on **happy cases** (successful scenarios) to ensure:
1. Core functionality works as expected
2. Value Objects enforce domain rules correctly
3. Use Cases orchestrate business logic properly
4. DTOs are correctly transformed

## Future Enhancements

- Integration tests with real database
- API endpoint tests with Supertest
- Error case tests (validation errors, not found, etc.)
- Cache functionality tests
- Performance tests


