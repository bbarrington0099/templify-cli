import fs from 'fs-extra';
import path from 'path';

/**
 * Copy template files to destination
 */
export async function copyTemplate(
	sourcePath: string,
	destPath: string,
): Promise<void> {
	try {
		// Ensure destination directory exists
		await fs.ensureDir(destPath);

		// Copy all files and directories
		await fs.copy(sourcePath, destPath, {
			overwrite: true,
			errorOnExist: false,
			dereference: true,
			preserveTimestamps: true,
		});
	} catch (error) {
		throw new Error(`Failed to copy template: ${(error as any).message}`);
	}
}