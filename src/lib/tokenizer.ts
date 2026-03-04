import fs from 'fs-extra';
import path from 'path';

/**
 * Replace tokens in files
 */
export async function replaceTokens(
	projectPath: string,
	tokens: Record<string, string>,
	replaceFiles: string[],
	context: Record<string, string>,
): Promise<void> {
	// Map token placeholders to actual values from context
	const tokenMap = new Map<string, string>();

	for (const [placeholder, variableName] of Object.entries(tokens)) {
		if (context[variableName]) {
			tokenMap.set(placeholder, context[variableName]);
		} else {
			console.warn(
				`⚠️  Context variable "${variableName}" not found for token "${placeholder}"`,
			);
		}
	}

	// Process each file
	for (const relativePath of replaceFiles) {
		const filePath = path.join(projectPath, relativePath);

		if (!(await fs.pathExists(filePath))) {
			console.warn(
				`⚠️  File not found for token replacement: ${relativePath}`,
			);
			continue;
		}

		try {
			let content = await fs.readFile(filePath, 'utf-8');
			let replaced = false;

			// Replace each token
			for (const [placeholder, value] of tokenMap.entries()) {
				const regex = new RegExp(
					placeholder.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'),
					'g',
				);
				const newContent = content.replace(regex, value);

				if (newContent !== content) {
					content = newContent;
					replaced = true;
				}
			}

			// Only write back if changes were made
			if (replaced) {
				await fs.writeFile(filePath, content, 'utf-8');
			}
		} catch (error) {
			console.warn(
				`⚠️  Failed to process file ${relativePath}: ${(error as any).message}`,
			);
		}
	}
}