#!/bin/bash

# Check if folder name is provided
if [ -z "$1" ]; then
  echo "Error: No folder name provided."
  echo ""
  echo "Usage: ./scan.sh <folder-name>"
  echo "  folder-name: Directory where results will be stored"
  exit 1
fi

FOLDER="$1"

# Create the folder if it doesn't exist
if [ ! -d "$FOLDER" ]; then
  echo "Creating folder: $FOLDER"
  mkdir -p "$FOLDER"
fi

echo "=== Starting Package Security Scan ==="
echo "Results will be stored in: $FOLDER"
echo ""

# Step 1: Extract packages from package-lock.json
echo "Step 1: Extracting packages from package-lock.json..."
node lib/extract_packages.js "$FOLDER/package-lock.json" "$FOLDER/package_analysis.json"

if [ $? -ne 0 ]; then
  echo "Error: Failed to extract packages."
  exit 1
fi

echo ""

# Step 2: Compare packages against infected list
echo "Step 2: Comparing packages against infected list..."
node lib/compare_packages.js "$FOLDER/package_analysis.json" ./lib/infected-packages.txt "$FOLDER/security_analysis.json" "$FOLDER/infected_packages_found.txt"

if [ $? -ne 0 ]; then
  echo "Error: Failed to compare packages."
  exit 1
fi

echo ""
echo "=== Scan Complete ==="
echo "Results saved to $FOLDER/"
