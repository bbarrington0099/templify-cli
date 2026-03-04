import { Command } from 'commander';
import path from 'path';
import fs from 'fs-extra';
import chalk from 'chalk';
import {
	addTemplate,
	deleteTemplate,
	updateTemplate,
} from '../lib/templateConfig.js';

const templates = new Command()
	.name('templates')
	.description('Manage user templates')
	.addHelpCommand('help', 'Display help for template management');

// Add template command
templates
	.command('add')
	.description('Add a new template from a local folder')
	.argument('<sourceFolder>', 'Path to the template folder')
	.argument('[name]', 'Name for the template (defaults to folder name)')
	.action(async (sourceFolder, name) => {
		try {
			const sourcePath = path.resolve(sourceFolder);
			if (!(await fs.pathExists(sourcePath))) {
				throw new Error(
					`Source folder "${sourceFolder}" does not exist`,
				);
			}

			const templateName = name || path.basename(sourcePath);
			await addTemplate(sourcePath, templateName);
			console.log(
				chalk.green(
					`✅ Template "${templateName}" added successfully!`,
				),
			);
			console.log(
				chalk.blue(
					`Use it with: templifycli create <projectName> --template ${templateName}`,
				),
			);
		} catch (error) {
			console.error(
				chalk.red(
					`❌ Error adding template: ${(error as any).message}`,
				),
			);
			process.exit(1);
		}
	});

// Delete template command
templates
	.command('delete')
	.description('Delete a user template')
	.argument('<name>', 'Name of the template to delete')
	.action(async (name) => {
		try {
			await deleteTemplate(name);
			console.log(
				chalk.green(`✅ Template "${name}" deleted successfully!`),
			);
		} catch (error) {
			console.error(
				chalk.red(
					`❌ Error deleting template: ${(error as any).message}`,
				),
			);
			process.exit(1);
		}
	});

// Update template command
templates
	.command('update')
	.description('Update an existing user template')
	.argument('<name>', 'Name of the template to update')
	.argument('<sourceFolder>', 'Path to the updated template folder')
	.action(async (name, sourceFolder) => {
		try {
			const sourcePath = path.resolve(sourceFolder);
			if (!(await fs.pathExists(sourcePath))) {
				throw new Error(
					`Source folder "${sourceFolder}" does not exist`,
				);
			}

			await updateTemplate(name, sourcePath);
			console.log(
				chalk.green(`✅ Template "${name}" updated successfully!`),
			);
		} catch (error) {
			console.error(
				chalk.red(
					`❌ Error updating template: ${(error as any).message}`,
				),
			);
			process.exit(1);
		}
	});

export const templatesCommand = templates;
