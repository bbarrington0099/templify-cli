import { execSync } from 'child_process';
import semver from 'semver';

export interface DependencyWarning {
	name: string;
	required: string;
	installed: string | null;
	message: string;
	installInstruction: string;
}

/**
 * Check if a command exists
 */
function commandExists(command: string): boolean {
	try {
		// Use 'which' on Unix, 'where' on Windows
		const checkCommand = process.platform === 'win32' ? 'where' : 'which';
		execSync(`${checkCommand} ${command}`, { stdio: 'ignore' });
		return true;
	} catch {
		return false;
	}
}

/**
 * Get version of a command
 */
function getCommandVersion(command: string): string | null {
	try {
		// Special handling for node
		if (command === 'node') {
			return process.version.replace('v', '');
		}

		// Try common version flags
		const versionFlags = ['--version', '-v', '-V', 'version'];

		for (const flag of versionFlags) {
			try {
				const output = execSync(`${command} ${flag}`, {
					encoding: 'utf-8',
					stdio: ['pipe', 'pipe', 'ignore'],
				}).trim();

				// Extract version number (handle various output formats)
				const versionMatch =
					output.match(/(\d+\.\d+\.\d+)/) ||
					output.match(/(\d+\.\d+)/) ||
					output.match(/(\d+)/);

				if (versionMatch) {
					return versionMatch[0];
				}
			} catch {
				// Try next flag
				continue;
			}
		}

		return null;
	} catch {
		return null;
	}
}

/**
 * Check dependencies against requirements
 */
export async function checkDependencies(
	dependencies: Record<string, string>,
): Promise<DependencyWarning[]> {
	const warnings: DependencyWarning[] = [];

	for (const [name, requiredVersion] of Object.entries(dependencies)) {
		const exists = commandExists(name);
		let installedVersion: string | null = null;
		let meetsRequirement = false;
		let message = '';
		let installInstruction = '';

		if (exists) {
			installedVersion = getCommandVersion(name);

			if (installedVersion) {
				try {
					meetsRequirement = semver.satisfies(
						installedVersion,
						requiredVersion,
					);
					if (!meetsRequirement) {
						message = `Installed: ${installedVersion}, Required: ${requiredVersion}`;
						installInstruction = `Please install ${name} version ${requiredVersion} or higher. Current: ${installedVersion}`;
					}
				} catch (error) {
					// If semver parsing fails, just compare strings
					meetsRequirement = installedVersion >= requiredVersion;
					if (!meetsRequirement) {
						message = `Version check failed. Installed: ${installedVersion}, Required: ${requiredVersion}`;
						installInstruction = `Please install ${name} version ${requiredVersion} or higher.`;
					}
				}
			} else {
				message = 'Version could not be determined';
				installInstruction = `Please verify ${name} is installed correctly.`;
			}
		} else {
			message = `Not installed. Required: ${requiredVersion}`;
			installInstruction = `Please install ${name} version ${requiredVersion}`;
		}

		if (!exists || !meetsRequirement) {
			warnings.push({
				name,
				required: requiredVersion,
				installed: installedVersion,
				message,
				installInstruction,
			});
		}
	}

	return warnings;
}