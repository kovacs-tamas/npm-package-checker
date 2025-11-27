const fs = require('fs');
const path = require('path');

// Get input and output file paths from command line arguments
const args = process.argv.slice(2);
const inputFile = args[0] || './package-lock.json';
const outputFile = args[1] || './package_analysis.json';

// Check if input file exists
if (!fs.existsSync(inputFile)) {
  console.error(`Error: Input file '${inputFile}' not found.`);
  console.log('\nUsage: node extract_packages.js <input-file> [output-file]');
  console.log(
    '  input-file: Path to package-lock.json (default: ./package-lock.json)'
  );
  console.log(
    '  output-file: Path to output JSON file (default: ./package_analysis.json)'
  );
  process.exit(1);
}

// Read the package-lock.json file
const packageLock = JSON.parse(fs.readFileSync(inputFile, 'utf8'));

console.log('=== ROOT PROJECT ===');
console.log(`Name: ${packageLock.name}`);
console.log(`Version: ${packageLock.version}`);

console.log('\n=== DIRECT DEPENDENCIES ===');
if (packageLock.packages && packageLock.packages['']) {
  const rootPackage = packageLock.packages[''];

  if (rootPackage.dependencies) {
    console.log('\nProduction Dependencies:');
    Object.entries(rootPackage.dependencies).forEach(([name, version]) => {
      console.log(`${name}: ${version}`);
    });
  }

  if (rootPackage.devDependencies) {
    console.log('\nDevelopment Dependencies:');
    Object.entries(rootPackage.devDependencies).forEach(([name, version]) => {
      console.log(`${name}: ${version}`);
    });
  }
}

console.log(
  '\n=== ALL INSTALLED PACKAGES (INCLUDING TRANSITIVE DEPENDENCIES) ==='
);
const allPackages = [];

if (packageLock.packages) {
  Object.entries(packageLock.packages).forEach(([path, info]) => {
    if (path === '') return; // Skip root package

    // Extract package name from path
    let packageName;
    if (path.startsWith('node_modules/')) {
      packageName = path.replace('node_modules/', '');
      // Handle scoped packages like @babel/core
      if (packageName.startsWith('@')) {
        const parts = packageName.split('/');
        if (parts.length >= 2) {
          packageName = `${parts[0]}/${parts[1]}`;
        }
      } else {
        // Handle nested dependencies
        packageName = packageName.split('/')[0];
      }
    } else {
      packageName = path;
    }

    if (info.version) {
      allPackages.push({
        name: packageName,
        version: info.version,
        path: path,
      });
    }
  });
}

// Remove duplicates and sort
const uniquePackages = allPackages.reduce((acc, pkg) => {
  const existing = acc.find((p) => p.name === pkg.name);
  if (!existing) {
    acc.push(pkg);
  }
  return acc;
}, []);

uniquePackages.sort((a, b) => a.name.localeCompare(b.name));

console.log(`\nTotal unique packages: ${uniquePackages.length}\n`);

uniquePackages.forEach((pkg) => {
  console.log(`${pkg.name}: ${pkg.version}`);
});

// Write to file for easy reference
const output = {
  projectInfo: {
    name: packageLock.name,
    version: packageLock.version,
  },
  directDependencies: packageLock.packages?.['']?.dependencies || {},
  devDependencies: packageLock.packages?.['']?.devDependencies || {},
  allPackages: uniquePackages.reduce((acc, pkg) => {
    acc[pkg.name] = pkg.version;
    return acc;
  }, {}),
  totalPackageCount: uniquePackages.length,
};

fs.writeFileSync(outputFile, JSON.stringify(output, null, 2));
console.log(`\nAnalysis saved to ${outputFile}`);
