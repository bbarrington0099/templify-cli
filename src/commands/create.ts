import { Command } from 'commander';
import path from 'path';
import fs from 'fs-extra';
import chalk from 'chalk';
import { execSync } from 'child_process';
import { loadTemplateConfig, findTemplatePath } from '../lib/templateConfig.js';
import { copyTemplate } from '../lib/copier.js';
import { replaceTokens } from '../lib/tokenizer.js';
import {
	checkDependencies,
	DependencyWarning,
} from '../lib/dependencyCheck.js';
import { askToDeleteConfig } from '../lib/fsUtils.js';

export const createCommand = new Command()
	.name('create')
	.description('Create a new project from a template')
	.argument('<projectName>', 'Name of the new project')
	.option(
		'-t, --template <templateName>',
		'Template to use (default: "example")',
		'example',
	)
	.option('-y, --yes', 'Skip all prompts and use defaults', false)
	.action(async (projectName, options) => {
		console.log(chalk.blue(`\n🚀 Creating project: ${projectName}`));

		const templateName = options.template;
		const skipPrompts = options.yes;
		const projectPath = path.resolve(process.cwd(), projectName);

		try {
			// 1. Find the template
			const templatePath = await findTemplatePath(templateName);
			if (!templatePath) {
				console.error(
					chalk.red(`❌ Template "${templateName}" not found.`),
				);
				console.log(
					chalk.yellow(
						'Use `templifycli list` to see available templates.',
					),
				);
				process.exit(1);
			}

			// 2. Check if project directory already exists
			if (await fs.pathExists(projectPath)) {
				console.error(
					chalk.red(`❌ Directory "${projectName}" already exists.`),
				);
				process.exit(1);
			}

			// 3. Load template configuration
			const config = await loadTemplateConfig(templatePath);
			if (!config) {
				console.error(
					chalk.red(
						`❌ Invalid template configuration in ${templateName}.`,
					),
				);
				process.exit(1);
			}

			console.log(
				chalk.blue(
					`📁 Using template: ${templateName} - ${config.description}`,
				),
			);

			// 4. Copy template files
			await copyTemplate(templatePath, projectPath);
			console.log(chalk.green('✅ Template files copied'));

			// 5. Replace tokens
			if (config.replaceTokens && config.replaceTokens.length > 0) {
				await replaceTokens(
					projectPath,
					config.tokens || {},
					config.replaceTokens,
					{ projectName },
				);
				console.log(chalk.green('✅ Tokens replaced'));
			}

			// 6. Check dependencies
			const dependencyWarnings: DependencyWarning[] =
				await checkDependencies(config.dependencies || {});
			if (dependencyWarnings.length > 0) {
				console.log(chalk.yellow('\n⚠️  Dependency warnings:'));
				dependencyWarnings.forEach((warning) => {
					if (warning.installed) {
						console.log(
							chalk.yellow(
								`  - ${warning.name}: ${warning.message}`,
							),
						);
					} else {
						console.log(
							chalk.yellow(
								`  - ${warning.name}: Not installed - ${warning.message}`,
							),
						);
					}
				});
			}

			// 7. Run post-commands (with security prompt)
			if (config.postCommands && config.postCommands.length > 0) {
				let runCommands = skipPrompts;

				if (!skipPrompts) {
					console.log(
						chalk.blue('\n🔧 The following commands will be run:'),
					);
					config.postCommands.forEach((cmd, index) => {
						console.log(chalk.blue(`  ${index + 1}. ${cmd}`));
					});

					const readline = await import('readline');
					const rl = readline.createInterface({
						input: process.stdin,
						output: process.stdout,
					});

					const answer = await new Promise<string>((resolve) => {
						rl.question(
							chalk.blue(
								'\nProceed with running these commands? [y/N] ',
							),
							resolve,
						);
					});
					rl.close();

					runCommands = answer.toLowerCase() === 'y';
				}

				if (runCommands) {
					console.log(chalk.blue('\n▶ Running post-commands...'));
					for (let i = 0; i < config.postCommands.length; i++) {
						const cmd = config.postCommands[i];
						try {
							console.log(chalk.blue(`  ${i + 1}. ${cmd}`));
							execSync(cmd, {
								stdio: 'inherit',
								cwd: projectPath,
							});
						} catch (error) {
							console.error(
								chalk.red(`\n❌ Command failed: ${cmd}`),
							);
							console.error(
								chalk.red(`Error: ${(error as any).message}`),
							);
							console.log(
								chalk.red('\n⚠️  Aborting further commands.'),
							);

							// Show skipped commands
							const skipped = config.postCommands.slice(i + 1);
							if (skipped.length > 0) {
								console.log(
									chalk.yellow(
										'\nThe following commands were skipped:',
									),
								);
								skipped.forEach((skippedCmd) => {
									console.log(
										chalk.yellow(`  - ${skippedCmd}`),
									);
								});
							}
							break;
						}
					}
				} else {
					console.log(chalk.yellow('\n⚠️  Skipping post-commands.'));
					console.log(
						chalk.yellow(
							'You may need to run the following commands manually:',
						),
					);
					config.postCommands.forEach((cmd, index) => {
						console.log(chalk.yellow(`  ${index + 1}. ${cmd}`));
					});
				}
			}

			// 8. Ask to delete template.config.json
			if (!skipPrompts) {
				await askToDeleteConfig(projectPath);
			} else {
				// Auto-delete in yes mode
				const configPath = path.join(
					projectPath,
					'template.config.json',
				);
				if (await fs.pathExists(configPath)) {
					await fs.remove(configPath);
					console.log(
						chalk.green(
							'✅ Removed template.config.json from project',
						),
					);
				}
			}

			// 9. Final message
			console.log(
				chalk.green(
					`\n🎉 Project "${projectName}" created successfully!`,
				),
			);
			if (config.postMessage) {
				console.log(chalk.blue('\n' + config.postMessage));
			}

			if (dependencyWarnings.length > 0) {
				console.log(chalk.yellow('\n📋 Dependency Summary:'));
				dependencyWarnings.forEach((warning) => {
					console.log(
						chalk.yellow(`  - ${warning.installInstruction}`),
					);
				});
			}
		} catch (error) {
			console.error(
				chalk.red(
					`\n❌ Error creating project: ${(error as any).message}`,
				),
			);
			process.exit(1);
		}
	});
