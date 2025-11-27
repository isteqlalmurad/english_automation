# Conda Environment Setup

This project uses a conda environment called `english_automation` with both Node.js and Python.

## Activating the Environment

```bash
conda activate english_automation
```

## Environment Contents

- **Node.js**: v23.11.0
- **npm**: v10.9.2
- **Python**: 3.11.14

## Running the Project

After activating the environment:

```bash
# Development server
npm run dev

# Build for production
npm run build

# Start production server
npm start
```

## Deactivating the Environment

```bash
conda deactivate
```

## Recreating the Environment

If you need to recreate the environment:

```bash
conda create -n english_automation nodejs=20 python=3.11 -c conda-forge -y
conda activate english_automation
npm install
```
