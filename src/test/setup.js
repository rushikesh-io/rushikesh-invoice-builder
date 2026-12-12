// src/test/setup.js
// Runs before every test file (see "test.setupFiles" in vite.config.js).
// Adds extra checks like expect(element).toBeInTheDocument().
import '@testing-library/jest-dom/vitest'
import { cleanup } from '@testing-library/react'
import { afterEach } from 'vitest'

// jsdom has no scrollIntoView - App.jsx uses it to jump to errors
Element.prototype.scrollIntoView = () => {}

// remove the rendered app after each test
afterEach(() => cleanup())
