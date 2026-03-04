# Templify CLI - Custom Project Scaffolder

A powerful, TypeScript-based CLI tool to instantly generate new projects from
your predefined templates. Supports token replacement, dependency checks,
automated setup commands, and full template management.

---

## 🚀 Quick Start

### Prerequisites

- **Node.js**: Version 18 or higher.
- **npm**: Typically installed with Node.js.
- **Git**: (Optional) Required if you want to manage templates from a repository.

---

## 📥 Installation

### 1. Install Node.js (if you haven't)

- **macOS/Linux**: Using [Homebrew](https://brew.sh/):  
  ```bash
  brew install node
  ```
- **Windows**: Download the installer from [nodejs.org](https://nodejs.org/)
- **Verify**:
  ```bash
  node --version
  npm --version
  ```

### 2. Clone and Setup `templify-cli`

```bash
# Clone the repository
git clone <your-repo-url>
cd templify-cli

# Install dependencies
npm install

# Build the TypeScript project
npm run build

# Link the CLI for global use
npm link
```

**Success Output:**  
You should now be able to run:

```bash
templifycli --help
```

from any directory.

---

## 🛠️ Basic Usage

```bash
# Display help
templifycli --help

# List all available templates (built-in and user-added)
templifycli list

# Create a new project using the 'example' template
templifycli create my-awesome-project --template example

# Create with a different template (e.g., 'web')
templifycli create my-api --template web

# Skip all prompts (use defaults)
templifycli create my-project --template example --yes
```

---

## 📁 Template Management

```bash
# Add a new template from a local folder
templifycli templates add ./my-local-template-folder my-template-name

# Delete a user-added template
templifycli templates delete my-template-name

# Update an existing template
templifycli templates update my-template-name ./updated-folder
```

---

## ⚙️ Template Configuration (`template.config.json`)

Each template requires a `template.config.json` file.

### Full Specification

```json
{
  "description": "A description of your template",
  "replaceTokens": [
    "package.json",
    "README.md",
    "docker-compose.yml"
  ],
  "tokens": {
    "<projectName>": "projectName",
    "<authorName>": "author",
    "<currentYear>": "year"
  },
  "dependencies": {
    "node": ">=18.0.0",
    "docker": ">=20.10.0",
    "git": ">=2.0.0"
  },
  "postCommands": [
    "npm install",
    "npx prisma generate",
    "echo 'Project ready!'"
  ],
  "postMessage": "Run `npm run dev` to start development."
}
```

---

### Configuration Fields

| Field           | Type       | Required | Description |
|----------------|------------|----------|-------------|
| description     | string     | Yes      | Short description of the template |
| replaceTokens   | string[]   | No       | Array of file paths where token replacement should occur |
| tokens          | object     | No       | Map of placeholders to context variable names |
| dependencies    | object     | No       | Required tools and their minimum versions |
| postCommands    | string[]   | No       | Commands to run after project creation |
| postMessage     | string     | No       | Final message shown to user |

---

## 🔁 Token Replacement

Tokens in your template files (e.g., `<projectName>`) are replaced with actual values.

**In template files:**
```
<projectName>
<authorName>
```

**In config:**
```json
"<projectName>": "projectName"
```

**During creation:**
```bash
templifycli create <projectName>
```

---

## 🔍 Dependency Checking

The CLI checks for required tools and versions:

```json
"dependencies": {
  "node": ">=18.0.0",
  "docker": ">=20.10.0"
}
```

If dependencies are missing or outdated, warnings are shown with installation instructions.

---

## 🧩 Example Workflow

### Explore built-in templates

```bash
templifycli list
```

### Create a demo project

```bash
templifycli create demo --template example
```

### What Happens

- Creates `./demo` folder
- Copies template files
- Replaces `<projectName>` with `"demo"`
- Checks for Node.js and Git
- Asks to run post-commands
- Asks to delete `template.config.json`
- Shows final instructions

### View the Result

```bash
cd demo
open index.html   # macOS

# or

start index.html  # Windows
```

---

## 🏗️ Creating Your Own Templates

### Basic Template Structure

```
my-template/
├── template.config.json
├── package.json
├── src/
│   └── index.js
└── README.md
```

---

### Step-by-Step Creation

#### 1. Create Template Folder

```bash
mkdir my-webapp-template
cd my-webapp-template
```

#### 2. Add `template.config.json`

```json
{
  "description": "My Next.js + Prisma starter",
  "replaceTokens": ["package.json", "README.md"],
  "tokens": {
    "<projectName>": "projectName"
  },
  "dependencies": {
    "node": ">=18.0.0",
    "docker": ">=20.0.0"
  },
  "postCommands": [
    "npm install",
    "npx prisma generate",
    "echo '🚀 Project setup complete!'"
  ],
  "postMessage": "Run `npm run dev` to start the development server."
}
```

#### 3. Add Project Files with Tokens

**Example `package.json`:**

```json
{
  "name": "<projectName>",
  "version": "1.0.0"
}
```

#### 4. Add Template to CLI

```bash
templifycli templates add ./my-webapp-template webapp
```

#### 5. Use Your Template

```bash
templifycli create my-project --template webapp
```

---

## 🔧 Advanced Features

### Security Prompts

When templates include `postCommands`, the CLI asks for confirmation before running them.

Skip prompts with:

```bash
--yes
```

---

### Template Storage

- **Built-in templates**: Stored in `src/templates/`
- **User templates**: Stored in `~/.templifycli/templates/`
- User templates override built-in templates with the same name

---

### Error Handling

- Failed post-commands stop execution
- Skipped commands are listed
- Dependency warnings do not stop project creation

---

## 🤝 Development

### Project Structure

```
templify-cli/
├── bin/                 # CLI entry point
├── src/commands/        # CLI commands
├── src/lib/             # Core utilities
└── src/templates/       # Built-in templates
```

---

### Development Commands

```bash
# Development mode (with ts-node)
npm run dev -- create test-project --template example

# Build project
npm run build

# Run compiled version
npm start -- create test-project --template example
```

---

## 📝 Future Enhancements (Planned)

- Remote Templates: Fetch templates from Git repositories or URLs
- Template Registry: Central repository of verified templates
- Plugin System: Extend CLI functionality with plugins
- Template Variables: Support for more dynamic content in templates
- Interactive Mode: Guided project creation with prompts

---

## 🐛 Troubleshooting

### "Command not found: templifycli"

- Ensure `npm link` completed successfully
- Try reinstalling:
  ```bash
  npm unlink
  npm link
  ```

---

### "Template not found"

- Check spelling:
  ```bash
  templifycli list
  ```
- User templates are in:
  ```
  ~/.templifycli/templates/
  ```

---

### Permission Errors

- On Linux/macOS:
  ```bash
  sudo npm link
  ```
- Or fix npm permissions
- Alternative:
  ```bash
  npm install -g ./
  ```

---

### Post-Commands Failing

- Check if required tools are installed
- Run commands manually in the project directory

---

## 📄 License

MIT License – see `LICENSE` file for details.

---

## 🙏 Acknowledgments

Built with:

- Commander.js – CLI framework  
- Chalk – Terminal styling  
- fs-extra – Enhanced file system  
- semver – Version comparison  

---

## 🎯 Installation & Usage Summary

To get started immediately:

```bash
# 1. Clone and setup
git clone <your-repo>
cd templify-cli
npm install
npm run build
npm link

# 2. Test with example template
templifycli list
templifycli create my-test-project --template example

# 3. Create your own template
mkdir ~/my-templates/webapp
# Add your files and template.config.json
templifycli templates add ~/my-templates/webapp

# 4. Use your template
templifycli create my-real-project --template webapp
```