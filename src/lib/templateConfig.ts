import fs from 'fs-extra';
import path from 'path';
import os from 'os';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

// Template configuration interface
export interface TemplateConfig {
	description: string;
	replaceTokens?: string[];
	tokens?: Record<string, string>;
	dependencies?: Record<string, string>;
	postCommands?: string[];
	postMessage?: string;
}

// Template information
export interface TemplateInfo {
	name: string;
	description: string;
	path: string;
	type: 'builtin' | 'user';
}

// Paths
const builtinTemplatesDir = path.join(__dirname, '..', 'templates');
const userTemplatesDir = path.join(os.homedir(), '.templifycli', 'templates');

/**
 * Load template configuration from a directory
 */
export async function loadTemplateConfig(
	templatePath: string,
): Promise<TemplateConfig | null> {
	const configPath = path.join(templatePath, 'template.config.json');

	if (!(await fs.pathExists(configPath))) {
		return null;
	}

	try {
		const config = await fs.readJson(configPath);

		// Validate required fields
		if (!config.description) {
			throw new Error('Template config must include a description');
		}

		// Set defaults for optional fields
		return {
			description: config.description,
			replaceTokens: config.replaceTokens || [],
			tokens: config.tokens || {},
			dependencies: config.dependencies || {},
			postCommands: config.postCommands || [],
			postMessage: config.postMessage || '',
		};
	} catch (error) {
		throw new Error(
			`Failed to parse template.config.json: ${(error as any).message}`,
		);
	}
}

/**
 * Create a default template configuration
 */
export function createDefaultConfig(templateName: string): TemplateConfig {
	return {
		description: `User-added template: ${templateName}`,
		replaceTokens: [],
		tokens: {},
		dependencies: {},
		postCommands: [],
		postMessage: '',
	};
}

/**
 * Find a template by name (checks user templates first, then built-in)
 */
export async function findTemplatePath(
	templateName: string,
): Promise<string | null> {
	// Check user templates first
	const userPath = path.join(userTemplatesDir, templateName);
	if (await fs.pathExists(userPath)) {
		return userPath;
	}

	// Check built-in templates
	const builtinPath = path.join(builtinTemplatesDir, templateName);
	if (await fs.pathExists(builtinPath)) {
		return builtinPath;
	}

	return null;
}

/**
 * Get all available templates
 */
export async function getAllTemplates(): Promise<{
	builtin: TemplateInfo[];
	user: TemplateInfo[];
}> {
	const builtin: TemplateInfo[] = [];
	const user: TemplateInfo[] = [];

	// Load built-in templates
	if (await fs.pathExists(builtinTemplatesDir)) {
		const items = await fs.readdir(builtinTemplatesDir);
		for (const item of items) {
			const itemPath = path.join(builtinTemplatesDir, item);
			const stat = await fs.stat(itemPath);
			if (stat.isDirectory()) {
				const config = await loadTemplateConfig(itemPath);
				if (config) {
					builtin.push({
						name: item,
						description: config.description,
						path: itemPath,
						type: 'builtin',
					});
				}
			}
		}
	}

	// Load user templates
	if (await fs.pathExists(userTemplatesDir)) {
		const items = await fs.readdir(userTemplatesDir);
		for (const item of items) {
			const itemPath = path.join(userTemplatesDir, item);
			const stat = await fs.stat(itemPath);
			if (stat.isDirectory()) {
				const config = await loadTemplateConfig(itemPath);
				if (config) {
					user.push({
						name: item,
						description: config.description,
						path: itemPath,
						type: 'user',
					});
				}
			}
		}
	}

	return { builtin, user };
}

/**
 * Add a new template
 */
export async function addTemplate(
	sourcePath: string,
	templateName: string,
): Promise<void> {
	await fs.ensureDir(userTemplatesDir);
	const targetPath = path.join(userTemplatesDir, templateName);

	// Check if template already exists
	if (await fs.pathExists(targetPath)) {
		throw new Error(`Template "${templateName}" already exists`);
	}

	// Copy template files
	await fs.copy(sourcePath, targetPath);

	// Ensure template.config.json exists
	const configPath = path.join(targetPath, 'template.config.json');
	if (!(await fs.pathExists(configPath))) {
		await fs.writeJson(configPath, createDefaultConfig(templateName), {
			spaces: 2,
		});
	}
}

/**
 * Delete a template
 */
export async function deleteTemplate(templateName: string): Promise<void> {
	const templatePath = path.join(userTemplatesDir, templateName);

	if (!(await fs.pathExists(templatePath))) {
		throw new Error(
			`Template "${templateName}" not found in user templates`,
		);
	}

	await fs.remove(templatePath);
}

/**
 * Update an existing template
 */
export async function updateTemplate(
	templateName: string,
	sourcePath: string,
): Promise<void> {
	const targetPath = path.join(userTemplatesDir, templateName);

	if (!(await fs.pathExists(targetPath))) {
		throw new Error(`Template "${templateName}" not found`);
	}

	// Remove existing and copy new
	await fs.remove(targetPath);
	await fs.copy(sourcePath, targetPath);
}

/**
 * Get user templates directory
 */
export function getUserTemplatesDir(): string {
	return userTemplatesDir;
}
