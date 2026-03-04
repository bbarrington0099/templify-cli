import fs from 'fs-extra';
import path from 'path';
import chalk from 'chalk';

/**
 * Ask user if they want to delete template.config.json
 */
export async function askToDeleteConfig(projectPath: string): Promise<void> {
	const configPath = path.join(projectPath, 'template.config.json');

	if (!(await fs.pathExists(configPath))) {
		return;
	}

	const readline = await import('readline');
	const rl = readline.createInterface({
		input: process.stdin,
		output: process.stdout,
	});

	const answer = await new Promise<string>((resolve) => {
		rl.question(
			chalk.blue(
				'\n🗑️  Delete template.config.json from the new project? [Y/n] ',
			),
			resolve,
		);
	});
	rl.close();

	if (answer.toLowerCase() !== 'n') {
		await fs.remove(configPath);
		console.log(
			chalk.green('✅ Removed template.config.json from project'),
		);
	} else {
		console.log(
			chalk.yellow('⚠️  Keeping template.config.json in project'),
		);
		console.log(
			chalk.yellow(
				'   Note: This file is typically used for template management',
			),
		);
		console.log(
			chalk.yellow('   and may not be needed in the generated project.'),
		);
	}
}