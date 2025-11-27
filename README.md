# NPM Package Security Scanner

A tool to analyze your npm dependencies and check them against a list of known infected packages.

## Quick Start

The easiest way to run the scanner is using the provided bash script:

```bash
./scan.sh <folder-name>
```

This will create a folder with all analysis results.

**Example:**
```bash
./scan.sh results
```

This will:
1. Extract all packages from your `package-lock.json`
2. Compare them against the infected packages list
3. Save all results to the `results/` folder

## Output Files

The scan creates the following files in your specified folder:

- **`package_analysis.json`** - Complete analysis of all packages in your project (direct and transitive dependencies)
- **`security_analysis.json`** - Security scan results with details about any infected packages found
- **`infected_packages_found.txt`** - Simple list of infected packages (only created if infections are found)

## Manual Usage

If you prefer to run the scripts manually with custom parameters:

### 1. Extract Packages

```bash
node lib/extract_packages.js <input-file> [output-file]
```

**Parameters:**
- `input-file`: Path to package-lock.json (default: `./package-lock.json`)
- `output-file`: Path to output JSON file (default: `./package_analysis.json`)

**Example:**
```bash
node lib/extract_packages.js ./package-lock.json ./data/analysis.json
```

### 2. Compare Against Infected List

```bash
node lib/compare_packages.js <package-analysis-file> <infected-packages-file> [security-analysis-file] [infected-found-file]
```

**Parameters:**
- `package-analysis-file`: Path to package_analysis.json (default: `./package_analysis.json`)
- `infected-packages-file`: Path to infected-packages.txt (default: `./infected-packages.txt`)
- `security-analysis-file`: Path to output security analysis JSON (default: `./security_analysis.json`)
- `infected-found-file`: Path to output infected packages list (default: `./infected_packages_found.txt`)

**Example:**
```bash
node lib/compare_packages.js ./data/analysis.json ./infected-packages.txt ./data/security.json ./data/infected.txt
```

## Setup

Make sure the scan script is executable:

```bash
chmod +x scan.sh
```

## Requirements

- Node.js
- A `package-lock.json` file in the root directory
- The `infected-packages.txt` file with the list of known infected packages