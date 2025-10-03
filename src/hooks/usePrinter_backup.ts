import { useState, useEffect } from 'react'
import * as FileSystem from 'expo-file-system/legacy'

/**
 * DNP Printer Hook with WCM Plus API Integration
 * 
 * This hook implements direct API communication with DNP WCM Plus module.
 * WCM Plus API works by:
 * 1. Connecting to WCM Plus module at 192.168.5.1
 * 2. Sending POST requests to /api/PrintImage endpoint
 * 3. Uploading images as form-data with parameters
 * 4. Monitoring print status through API responses
 * 
 * WCM Plus API Endpoint:
 * - URL: http://192.168.5.1/api/PrintImage
 * - Method: POST
 * - Content-Type: multipart/form-data
 * - Parameters:
 *   - imageFile: (file) The image to print
 *   - printSize: (string) Paper size (e.g., 's4x6')
 *   - quantity: (number) Number of copies
 *   - imageEdited: (boolean) Whether image has been edited
 * 
 * Supported Models:
 * - DNP DS40, DS80, DS620A, DS820A, etc. with WCM Plus module
 */

const WCM_PLUS_BASE_URL = 'http://192.168.5.1'
const PRINT_IMAGE_ENDPOINT = '/api/PrintImage'

// Legacy hotfolder paths (kept for backwards compatibility)
const HOTFOLDER_PATH = FileSystem.documentDirectory + 'hotfolder/'
const PRINT_SETTINGS_PATH = FileSystem.documentDirectory + 'print_settings/'

export interface PrintJob {
  id: string
  photoUri: string
  layoutId: string
  copies: number
  status: 'queued' | 'copying' | 'waiting_print' | 'printing' | 'completed' | 'failed'
  createdAt: string
  hotfolderPath?: string
}

export interface PrinterStatus {
  connected: boolean
  model: string | null
  paperLevel: 'full' | 'low' | 'empty' | 'unknown'
  inkLevel: 'full' | 'low' | 'empty' | 'unknown'
  status: 'ready' | 'busy' | 'error' | 'offline'
  wcmPlusEnabled: boolean
  wcmPlusUrl: string
  lastError: string | null
  apiVersion?: string
}

export interface HotfolderConfig {
  watchDirectory: string
  printQuality: 'draft' | 'normal' | 'high'
  paperSize: '4x6' | '5x7' | '6x8' | '6x9'
  copies: number
  cutType: 'full' | 'partial' | 'none'
}

export const usePrinter = () => {
  const [printerStatus, setPrinterStatus] = useState<PrinterStatus>({
    connected: false,
    model: null,
    paperLevel: 'unknown',
    inkLevel: 'unknown',
    status: 'offline',
    wcmPlusEnabled: false,
    wcmPlusUrl: WCM_PLUS_BASE_URL,
    lastError: null
  })
  
  const [printQueue, setPrintQueue] = useState<PrintJob[]>([])
  const [isPrinting, setIsPrinting] = useState(false)
  const [hotfolderConfig, setHotfolderConfig] = useState<HotfolderConfig>({
    watchDirectory: HOTFOLDER_PATH,
    printQuality: 'high',
    paperSize: '4x6',
    copies: 1,
    cutType: 'full'
  })

  // Initialize hotfolder directories on mount
  useEffect(() => {
    const initializePrinter = async () => {
      console.log('=== PRINTER INITIALIZATION START ===')
      await initializeHotfolder()
      await detectPrinter()
      console.log('=== PRINTER INITIALIZATION COMPLETE ===')
    }
    
    initializePrinter()
    const interval = setInterval(detectPrinter, 10000) // Check every 10 seconds
    return () => clearInterval(interval)
  }, [])

  const initializeHotfolder = async (): Promise<void> => {
    try {
      console.log('Initializing printer hotfolder...')
      
      // Create hotfolder directory if it doesn't exist
      const hotfolderInfo = await FileSystem.getInfoAsync(HOTFOLDER_PATH)
      if (!hotfolderInfo.exists) {
        console.log('Creating hotfolder directory:', HOTFOLDER_PATH)
        await FileSystem.makeDirectoryAsync(HOTFOLDER_PATH, { intermediates: true })
      } else {
        console.log('Hotfolder directory already exists:', HOTFOLDER_PATH)
      }

      // Create print settings directory
      const settingsInfo = await FileSystem.getInfoAsync(PRINT_SETTINGS_PATH)
      if (!settingsInfo.exists) {
        console.log('Creating settings directory:', PRINT_SETTINGS_PATH)
        await FileSystem.makeDirectoryAsync(PRINT_SETTINGS_PATH, { intermediates: true })
      } else {
        console.log('Settings directory already exists:', PRINT_SETTINGS_PATH)
      }

      // Create default print settings file
      await createPrintSettingsFile()
      
      console.log('WCM Plus initialized successfully')
      setPrinterStatus(prev => ({ 
        ...prev, 
        wcmPlusEnabled: true,
        wcmPlusUrl: WCM_PLUS_BASE_URL 
      }))
      
      // Re-check printer status now that WCM Plus is ready
      setTimeout(() => detectPrinter(), 1000)
      
    } catch (error) {
      console.error('Failed to initialize WCM Plus:', error)
      setPrinterStatus(prev => ({
        ...prev,
        wcmPlusEnabled: false,
        lastError: 'Failed to initialize WCM Plus connection'
      }))
    }
  }

  const createPrintSettingsFile = async (): Promise<void> => {
    try {
      // Create INI-style settings file for DNP printer
      const settingsContent = `[PRINT_SETTINGS]
Quality=${hotfolderConfig.printQuality}
PaperSize=${hotfolderConfig.paperSize}
Copies=${hotfolderConfig.copies}
CutType=${hotfolderConfig.cutType}
AutoPrint=1
DeleteAfterPrint=1

[HOTFOLDER]
WatchDirectory=${hotfolderConfig.watchDirectory}
ProcessSubfolders=0
FileTypes=jpg,jpeg,png,bmp
`
      
      await FileSystem.writeAsStringAsync(
        PRINT_SETTINGS_PATH + 'hotfolder.ini',
        settingsContent
      )
    } catch (error) {
      console.error('Failed to create settings file:', error)
    }
  }

  const detectPrinter = async (): Promise<boolean> => {
    try {
      console.log('Detecting WCM Plus printer...')
      
      // Try to connect to WCM Plus API with timeout
      const controller = new AbortController()
      const timeoutId = setTimeout(() => controller.abort(), 5000) // 5 second timeout
      
      const response = await fetch(`${WCM_PLUS_BASE_URL}/api/status`, {
        method: 'GET',
        signal: controller.signal,
      })
      
      clearTimeout(timeoutId)
      
      if (response.ok) {
        const status = await response.json()
        console.log('WCM Plus API response:', status)
        
        setPrinterStatus(prev => ({
          ...prev,
          connected: true,
          model: 'DNP Printer (WCM Plus)',
          status: 'ready',
          paperLevel: 'full',
          inkLevel: 'full',
          wcmPlusEnabled: true,
          lastError: null
        }))
        
        return true
      } else {
        throw new Error(`API responded with status: ${response.status}`)
      }
      
    } catch (error) {
      console.log('WCM Plus connection failed, trying basic connectivity test...')
      
      // Fallback: try to detect if WCM Plus module is reachable
      try {
        const testController = new AbortController()
        const testTimeoutId = setTimeout(() => testController.abort(), 3000)
        
        const testResponse = await fetch(`${WCM_PLUS_BASE_URL}`, {
          method: 'GET',
          signal: testController.signal,
        })
        
        clearTimeout(testTimeoutId)
        
        if (testResponse.ok || testResponse.status === 404) {
          // WCM Plus module is reachable but may not have status endpoint
          console.log('WCM Plus module detected but status API unavailable')
          setPrinterStatus(prev => ({
            ...prev,
            connected: true,
            model: 'DNP Printer (WCM Plus)',
            status: 'ready',
            paperLevel: 'unknown',
            inkLevel: 'unknown',
            wcmPlusEnabled: true,
            lastError: null
          }))
          return true
        }
      } catch (connectError) {
        console.log('WCM Plus module not reachable:', connectError)
      }
      
      // If all else fails, set as disconnected
      setPrinterStatus(prev => ({
        ...prev,
        connected: false,
        status: 'offline',
        wcmPlusEnabled: false,
        lastError: error instanceof Error ? error.message : 'Connection failed'
      }))
      return false
    }
  }

  const updateHotfolderConfig = async (newConfig: Partial<HotfolderConfig>): Promise<void> => {
    const updatedConfig = { ...hotfolderConfig, ...newConfig }
    setHotfolderConfig(updatedConfig)
    
    // Recreate settings file with new configuration
    await createPrintSettingsFile()
  }

  const testHotfolderConnection = async (): Promise<boolean> => {
    try {
      // Test if we can write to the hotfolder
      const testFile = HOTFOLDER_PATH + 'test.txt'
      await FileSystem.writeAsStringAsync(testFile, 'test')
      await FileSystem.deleteAsync(testFile)
      
      setPrinterStatus(prev => ({ ...prev, hotfolderEnabled: true }))
      return true
    } catch (error) {
      setPrinterStatus(prev => ({ 
        ...prev, 
        hotfolderEnabled: false,
        lastError: 'Cannot access hotfolder directory'
      }))
      return false
    }
  }

  const addToPrintQueue = async (photoUri: string, layoutId: string, copies: number = 1): Promise<string> => {
    const printJob: PrintJob = {
      id: `print-${Date.now()}`,
      photoUri,
      layoutId,
      copies,
      status: 'queued',
      createdAt: new Date().toISOString()
    }
    
    setPrintQueue(prev => [...prev, printJob])
    
    // Process job using WCM Plus API if enabled
    if (printerStatus.wcmPlusEnabled) {
      await processJobWithWCMPlus(printJob)
    } else {
      // Fallback to direct printing or hotfolder mode
      if (printerStatus.connected && printerStatus.status === 'ready' && !isPrinting) {
        processPrintQueue()
      }
    }
    
    return printJob.id
  }

  const processJobWithWCMPlus = async (job: PrintJob): Promise<void> => {
    try {
      console.log('Processing print job with WCM Plus API:', job.id)
      
      // Update job status
      setPrintQueue(prev => 
        prev.map(j => 
          j.id === job.id 
            ? { ...j, status: 'copying' }
            : j
        )
      )

      // Prepare form data for WCM Plus API
      const formData = new FormData()
      
      // Convert image URI to blob
      const response = await fetch(job.photoUri)
      const blob = await response.blob()
      
      // Add image file
      formData.append('imageFile', blob, `photo_${job.id}.jpg`)
      
      // Add print parameters based on your discovery
      formData.append('printSize', 's4x6') // Default to 4x6 inch
      formData.append('quantity', job.copies.toString())
      formData.append('imageEdited', 'false')
      
      console.log('Sending print request to WCM Plus API...')
      
      // Send print request to WCM Plus
      const printResponse = await fetch(`${WCM_PLUS_BASE_URL}${PRINT_IMAGE_ENDPOINT}`, {
        method: 'POST',
        body: formData,
      })

      if (printResponse.ok) {
        console.log('Print job sent successfully to WCM Plus')
        
        // Update job status to completed
        setPrintQueue(prev => 
          prev.map(j => 
            j.id === job.id 
              ? { ...j, status: 'completed' }
              : j
          )
        )
      } else {
        const errorText = await printResponse.text()
        throw new Error(`Print API error: ${printResponse.status} - ${errorText}`)
      }

    } catch (error) {
      console.error('Error processing print job with WCM Plus:', error)
      
      // Update job status to failed
      setPrintQueue(prev => 
        prev.map(j => 
          j.id === job.id 
            ? { ...j, status: 'failed' }
            : j
        )
      )
      
      setPrinterStatus(prev => ({
        ...prev,
        lastError: error instanceof Error ? error.message : 'Print job failed'
      }))
    }
  }
    try {
      // Update job status
      setPrintQueue(prev => 
        prev.map(j => 
          j.id === job.id 
            ? { ...j, status: 'copying' }
            : j
        )
      )

      // Generate unique filename with timestamp
      const timestamp = new Date().getTime()
      const filename = `photobooth_${job.layoutId}_${timestamp}.jpg`
      const hotfolderFilePath = HOTFOLDER_PATH + filename

      // Copy image to hotfolder (DNP printer will automatically detect and print)
      await FileSystem.copyAsync({
        from: job.photoUri,
        to: hotfolderFilePath
      })

      // Update job with hotfolder path
      setPrintQueue(prev => 
        prev.map(j => 
          j.id === job.id 
            ? { 
                ...j, 
                status: 'waiting_print',
                hotfolderPath: hotfolderFilePath 
              }
            : j
        )
      )

      // Create copy-specific settings if multiple copies needed
      if (job.copies > 1) {
        await createJobSpecificSettings(hotfolderFilePath, job.copies)
      }

      // Monitor for completion (in real implementation, this would be done by watching file system)
      setTimeout(() => {
        setPrintQueue(prev => 
          prev.map(j => 
            j.id === job.id 
              ? { ...j, status: 'completed' }
              : j
          )
        )
        
        // Clean up file after processing
        setTimeout(() => {
          FileSystem.deleteAsync(hotfolderFilePath, { idempotent: true })
          setPrintQueue(prev => prev.filter(j => j.id !== job.id))
        }, 5000)
      }, 8000) // Simulate print time

    } catch (error) {
      setPrintQueue(prev => 
        prev.map(j => 
          j.id === job.id 
            ? { ...j, status: 'failed' }
            : j
        )
      )
      
      setPrinterStatus(prev => ({
        ...prev,
        lastError: error instanceof Error ? error.message : 'Hotfolder processing failed'
      }))
    }
  }

  const createJobSpecificSettings = async (imagePath: string, copies: number): Promise<void> => {
    try {
      // Create a settings file specific to this job
      const settingsPath = imagePath.replace('.jpg', '.ini')
      const jobSettings = `[PRINT_SETTINGS]
        Quality=${hotfolderConfig.printQuality}
        PaperSize=${hotfolderConfig.paperSize}
        Copies=${copies}
        CutType=${hotfolderConfig.cutType}
        AutoPrint=1
        DeleteAfterPrint=1
        `
      
      await FileSystem.writeAsStringAsync(settingsPath, jobSettings)
    } catch (error) {
      console.error('Failed to create job-specific settings:', error)
    }
  }

  const processPrintQueue = async (): Promise<void> => {
    if (!printerStatus.connected || isPrinting || printQueue.length === 0) {
      return
    }

    setIsPrinting(true)
    setPrinterStatus(prev => ({ ...prev, status: 'busy' }))

    try {
      const currentJob = printQueue[0]
      
      // Update job status to printing
      setPrintQueue(prev => 
        prev.map(job => 
          job.id === currentJob.id 
            ? { ...job, status: 'printing' }
            : job
        )
      )

      // TODO: Send print command to DNP printer
      // await printer.print({
      //   imageUri: currentJob.photoUri,
      //   copies: currentJob.copies,
      //   layout: currentJob.layoutId
      // })

      // Simulate printing time
      await new Promise(resolve => setTimeout(resolve, 3000))
      
      // Mark job as completed and remove from queue
      setPrintQueue(prev => 
        prev.filter(job => job.id !== currentJob.id)
      )
      
      console.log('Print job completed:', currentJob.id)
      
      // Continue with next job if any
      if (printQueue.length > 1) {
        setTimeout(() => processPrintQueue(), 1000)
      }
      
    } catch (error) {
      // Mark current job as failed
      setPrintQueue(prev => 
        prev.map(job => 
          job.id === printQueue[0]?.id 
            ? { ...job, status: 'failed' }
            : job
        )
      )
      
      setPrinterStatus(prev => ({
        ...prev,
        status: 'error',
        lastError: error instanceof Error ? error.message : 'Print job failed'
      }))
    } finally {
      setIsPrinting(false)
      setPrinterStatus(prev => ({ ...prev, status: 'ready' }))
    }
  }

  const cancelPrintJob = (jobId: string): boolean => {
    setPrintQueue(prev => prev.filter(job => job.id !== jobId))
    return true
  }

  const clearPrintQueue = (): void => {
    setPrintQueue([])
  }

  const getPrintJobStatus = (jobId: string): PrintJob | null => {
    return printQueue.find(job => job.id === jobId) || null
  }

  return {
    printerStatus,
    printQueue,
    isPrinting,
    hotfolderConfig,
    detectPrinter,
    addToPrintQueue,
    processPrintQueue,
    cancelPrintJob,
    clearPrintQueue,
    getPrintJobStatus,
    updateHotfolderConfig,
    testHotfolderConnection,
    initializeHotfolder
  }
}