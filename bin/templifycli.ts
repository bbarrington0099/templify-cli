#!/usr/bin/env node

import { Command } from 'commander';
import { createCommand } from '../src/commands/create.js';
import { listCommand } from '../src/commands/list.js';
import { templatesCommand } from '../src/commands/templates.js';

const program = new Command();

program
	.name('templifycli')
	.description('A custom CLI tool for scaffolding projects from templates')
	.version('1.0.0', '-v, --version', 'Display the current version');

program
	.helpOption('-h, --help', 'Display help for command')
	.addHelpCommand('help [command]', 'Display help for specific command');

program.addCommand(createCommand);
program.addCommand(listCommand);
program.addCommand(templatesCommand);

program.parse(process.argv);