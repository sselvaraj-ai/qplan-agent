#!/usr/bin/env node

// Main entry point for the qplan tool
// This file serves as a simple wrapper that loads and runs the CLI

const QPlanCLI = require('./cli');

// Export the CLI class for programmatic use
module.exports = QPlanCLI;