import { useState, useEffect } from 'react'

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

export interface PrintJob {
  id: string
  photoUri: string
  layoutId: string
  copies: number
  status: 'queued' | 'copying' | 'printing' | 'completed' | 'failed'
  createdAt: string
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

  // Initialize WCM Plus connection on mount
  useEffect(() => {
    const initializePrinter = async () => {
      console.log('=== WCM PLUS INITIALIZATION START ===')
      await detectPrinter()
      console.log('=== WCM PLUS INITIALIZATION COMPLETE ===')
    }
    
    initializePrinter()
    const interval = setInterval(detectPrinter, 10000) // Check every 10 seconds
    return () => clearInterval(interval)
  }, [])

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
      console.log('WCM Plus not enabled, job queued but not processed')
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
      console.log('Parameters:', {
        printSize: 's4x6',
        quantity: job.copies,
        imageEdited: false,
        imageFile: `photo_${job.id}.jpg`
      })
      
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

  const cancelPrintJob = (jobId: string): void => {
    setPrintQueue(prev => prev.filter(job => job.id !== jobId))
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
    addToPrintQueue,
    cancelPrintJob,
    clearPrintQueue,
    getPrintJobStatus,
    detectPrinter
  }
}
