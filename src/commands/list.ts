import { Command } from 'commander';
import chalk from 'chalk';
import { getAllTemplates } from '../lib/templateConfig.js';

export const listCommand = new Command()
	.name('list')
	.description('List all available templates')
	.action(async () => {
		try {
			const { builtin, user } = await getAllTemplates();

			console.log(chalk.blue('\n📚 Available Templates:\n'));

			if (builtin.length > 0) {
				console.log(chalk.green('Built-in Templates:'));
				builtin.forEach((template) => {
					console.log(
						chalk.green(
							`  ${template.name.padEnd(20)} - ${template.description}`,
						),
					);
				});
			}

			if (user.length > 0) {
				console.log(chalk.cyan('\nUser Templates:'));
				user.forEach((template) => {
					console.log(
						chalk.cyan(
							`  ${template.name.padEnd(20)} - ${template.description}`,
						),
					);
				});
			}

			if (builtin.length === 0 && user.length === 0) {
				console.log(chalk.yellow('No templates found.'));
			}

			console.log(
				chalk.gray(
					'\nUse `templifycli create <projectName> --template <template>` to create a project.',
				),
			);
			console.log();
		} catch (error) {
			console.error(
				chalk.red(`Error listing templates: ${(error as any).message}`),
			);
			process.exit(1);
		}
	});
