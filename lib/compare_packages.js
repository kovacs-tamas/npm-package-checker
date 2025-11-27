const fs = require('fs');

// Get file paths from command line arguments
const args = process.argv.slice(2);
const packageAnalysisFile = args[0] || './package_analysis.json';
const infectedPackagesFile = args[1] || './infected-packages.txt';
const securityAnalysisFile = args[2] || './security_analysis.json';
const infectedFoundFile = args[3] || './infected_packages_found.txt';

// Check if input files exist
if (!fs.existsSync(packageAnalysisFile)) {
  console.error(
    `Error: Package analysis file '${packageAnalysisFile}' not found.`
  );
  console.log(
    '\nUsage: node compare_packages.js <package-analysis-file> <infected-packages-file> [security-analysis-file] [infected-found-file]'
  );
  console.log(
    '  package-analysis-file: Path to package_analysis.json (default: ./package_analysis.json)'
  );
  console.log(
    '  infected-packages-file: Path to infected-packages.txt (default: ./infected-packages.txt)'
  );
  console.log(
    '  security-analysis-file: Path to output security analysis JSON (default: ./security_analysis.json)'
  );
  console.log(
    '  infected-found-file: Path to output infected packages list (default: ./infected_packages_found.txt)'
  );
  process.exit(1);
}

if (!fs.existsSync(infectedPackagesFile)) {
  console.error(
    `Error: Infected packages file '${infectedPackagesFile}' not found.`
  );
  console.log(
    '\nUsage: node compare_packages.js <package-analysis-file> <infected-packages-file> [security-analysis-file] [infected-found-file]'
  );
  console.log(
    '  package-analysis-file: Path to package_analysis.json (default: ./package_analysis.json)'
  );
  console.log(
    '  infected-packages-file: Path to infected-packages.txt (default: ./infected-packages.txt)'
  );
  console.log(
    '  security-analysis-file: Path to output security analysis JSON (default: ./security_analysis.json)'
  );
  console.log(
    '  infected-found-file: Path to output infected packages list (default: ./infected_packages_found.txt)'
  );
  process.exit(1);
}

// Read the package analysis
const packageAnalysis = JSON.parse(
  fs.readFileSync(packageAnalysisFile, 'utf8')
);

// Read the infected packages list
const infectedPackagesText = fs.readFileSync(infectedPackagesFile, 'utf8');

// Parse infected packages - extract package names (without versions)
const infectedPackages = new Set();
const infectedLines = infectedPackagesText
  .split('\n')
  .filter((line) => line.trim());

infectedLines.forEach((line) => {
  const trimmed = line.trim();
  if (trimmed) {
    // Extract package name (remove version part after @)
    const lastAtIndex = trimmed.lastIndexOf('@');
    if (lastAtIndex > 0) {
      const packageName = trimmed.substring(0, lastAtIndex);
      infectedPackages.add(packageName);
    }
  }
});

console.log(`Total infected packages in list: ${infectedPackages.size}`);
console.log(`Total packages in project: ${packageAnalysis.totalPackageCount}`);

// Check all packages in the project against infected list
const foundInfectedPackages = [];
const allProjectPackages = Object.keys(packageAnalysis.allPackages);

allProjectPackages.forEach((packageName) => {
  if (infectedPackages.has(packageName)) {
    foundInfectedPackages.push({
      name: packageName,
      version: packageAnalysis.allPackages[packageName],
      isDirect:
        packageAnalysis.directDependencies.hasOwnProperty(packageName) ||
        packageAnalysis.devDependencies.hasOwnProperty(packageName),
    });
  }
});

console.log('\n=== INFECTED PACKAGES FOUND IN PROJECT ===');
if (foundInfectedPackages.length === 0) {
  console.log('✅ GOOD NEWS: No infected packages found in your project!');
} else {
  console.log(
    `⚠️  WARNING: Found ${foundInfectedPackages.length} infected package(s) in your project:`
  );
  console.log('');

  foundInfectedPackages.forEach((pkg, index) => {
    const dependencyType = pkg.isDirect
      ? '(DIRECT DEPENDENCY)'
      : '(TRANSITIVE DEPENDENCY)';
    console.log(`${index + 1}. ${pkg.name}: ${pkg.version} ${dependencyType}`);
  });

  console.log('\n=== RECOMMENDATIONS ===');
  console.log('1. Immediately audit these packages');
  console.log('2. Check for available security updates');
  console.log('3. Consider removing or replacing infected packages');
  console.log('4. Run npm audit or yarn audit for additional security checks');
  console.log('5. Update your package-lock.json after any changes');
}

// Save results to file
const results = {
  totalInfectedInList: infectedPackages.size,
  totalProjectPackages: packageAnalysis.totalPackageCount,
  foundInfectedPackages: foundInfectedPackages,
  isProjectSafe: foundInfectedPackages.length === 0,
};

fs.writeFileSync(securityAnalysisFile, JSON.stringify(results, null, 2));
console.log(`\nSecurity analysis saved to ${securityAnalysisFile}`);

// Also create a simple list for easy reference
if (foundInfectedPackages.length > 0) {
  const simpleList = foundInfectedPackages
    .map((pkg) => `${pkg.name}: ${pkg.version}`)
    .join('\n');
  fs.writeFileSync(infectedFoundFile, simpleList);
  console.log(`Infected packages list saved to ${infectedFoundFile}`);
}
