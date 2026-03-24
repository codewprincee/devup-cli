#!/usr/bin/env node
import { createCLI } from '../src/cli.js';

const program = createCLI();
program.parseAsync(process.argv).catch((err) => {
  console.error(err);
  process.exit(1);
});
