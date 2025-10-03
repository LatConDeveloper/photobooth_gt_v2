# DNP Printer Hotfolder Setup Guide

## Overview

This guide explains how to set up and use the DNP printer hotfolder mode for automatic photo printing in the PhotoBooth application.

## What is Hotfolder Mode?

Hotfolder mode is a printing method where:
1. A specific directory (folder) is monitored by the printer software
2. When image files are placed in this folder, they are automatically printed
3. The printer uses configuration files to determine print settings
4. Files are automatically deleted after successful printing

## Prerequisites

### Hardware Requirements
- Compatible DNP printer (DS40, DS80, DS620A, DS820A, etc.)
- USB or network connection to the printer
- Sufficient paper and ink/ribbon

### Software Requirements
- DNP Photo Printer Driver (latest version)
- DNP Hotfolder Service (included with driver)
- Admin access to configure hotfolder settings

## Configuration Steps

### 1. Install DNP Driver and Software

```bash
# Download from DNP website
# Install driver package which includes:
# - Printer driver
# - DNP Print Station
# - Hotfolder monitoring service
```

### 2. Configure Hotfolder Directory

The app automatically creates these directories:
- `Documents/hotfolder/` - Where images are placed for printing
- `Documents/print_settings/` - Where configuration files are stored

### 3. Hotfolder Settings File

The app creates a `hotfolder.ini` file with these settings:

```ini
[PRINT_SETTINGS]
Quality=high              # draft, normal, high
PaperSize=4x6            # 4x6, 5x7, 6x8, 6x9
Copies=1                 # Number of copies
CutType=full             # full, partial, none
AutoPrint=1              # Automatically print new files
DeleteAfterPrint=1       # Delete files after printing

[HOTFOLDER]
WatchDirectory=/path/to/hotfolder
ProcessSubfolders=0      # Only watch main directory
FileTypes=jpg,jpeg,png,bmp
```

## Usage in PhotoBooth App

### Basic Printing

```typescript
const { addToPrintQueue, printerStatus } = usePrinter()

// Print a photo
const printPhoto = async () => {
  if (printerStatus.hotfolderEnabled) {
    const jobId = await addToPrintQueue(
      photoUri,      // Path to the photo
      'layout-4x6',  // Layout identifier
      2              // Number of copies
    )
    
    console.log('Print job queued:', jobId)
  }
}
```

### Checking Printer Status

```typescript
const {
  printerStatus: {
    connected,
    hotfolderEnabled,
    status,
    paperLevel,
    inkLevel
  }
} = usePrinter()

// Display status to user
if (!connected) {
  showMessage('Printer not connected')
} else if (!hotfolderEnabled) {
  showMessage('Hotfolder not available')
} else if (paperLevel === 'empty') {
  showMessage('Paper is empty')
}
```

### Configuring Print Settings

```typescript
const { updateHotfolderConfig } = usePrinter()

// Update print quality
await updateHotfolderConfig({
  printQuality: 'high',
  paperSize: '4x6',
  copies: 1
})
```

## File Processing Flow

1. **Image Preparation**: Photo is processed and optimized for printing
2. **File Copy**: Image is copied to hotfolder with unique filename
3. **Settings Creation**: Individual .ini file created for job-specific settings
4. **Printer Detection**: DNP software detects new file in hotfolder
5. **Automatic Printing**: Printer processes the job according to settings
6. **Cleanup**: Files are automatically deleted after printing

## Troubleshooting

### Common Issues

1. **Printer Not Detected**
   - Check USB/network connection
   - Verify DNP driver installation
   - Restart DNP Hotfolder Service

2. **Files Not Printing**
   - Check hotfolder directory permissions
   - Verify DNP software is monitoring correct directory
   - Check printer status (paper, ink, errors)

3. **Multiple Copies Not Working**
   - Ensure job-specific .ini file is created
   - Check Copies setting in configuration

### Debug Commands

```typescript
// Test hotfolder access
const { testHotfolderConnection } = usePrinter()
const canAccess = await testHotfolderConnection()

// Manual printer detection
const { detectPrinter } = usePrinter()
const isConnected = await detectPrinter()

// Initialize hotfolder if needed
const { initializeHotfolder } = usePrinter()
await initializeHotfolder()
```

## Advanced Configuration

### Custom Paper Sizes

Modify the hotfolder.ini to support custom paper sizes:

```ini
[PRINT_SETTINGS]
PaperSize=CUSTOM
CustomWidth=152    # Width in mm
CustomHeight=102   # Height in mm
```

### Network Printer Setup

For network-connected printers:

```ini
[NETWORK]
PrinterIP=192.168.1.100
Port=9100
Timeout=30
```

### Batch Processing

For high-volume printing:

```ini
[PERFORMANCE]
BatchSize=10       # Process files in batches
BatchDelay=2       # Seconds between batches
MaxConcurrent=3    # Maximum simultaneous jobs
```

## Integration Notes

- The hotfolder system is designed to work alongside the PhotoBooth UI
- Print jobs are queued and processed asynchronously
- Status updates are provided through the React hook
- Error handling includes retry logic and user notifications
- The system gracefully falls back to direct printing if hotfolder is unavailable

## Security Considerations

- Hotfolder directory should have restricted access
- Temporary files are automatically cleaned up
- No sensitive data is stored in configuration files
- Print jobs are logged for audit purposes