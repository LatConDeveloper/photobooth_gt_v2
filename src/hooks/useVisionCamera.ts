import { useState, useEffect, useRef, useCallback } from 'react'
import { Camera, useCameraDevice, useCameraPermission, PhotoFile, TakePhotoOptions } from 'react-native-vision-camera'

export interface CameraPhoto {
  uri: string
  width: number
  height: number
}

export interface VisionCameraHook {
  camera: React.RefObject<Camera | null>
  device: any
  permission: {
    hasPermission: boolean
    requestPermission: () => Promise<boolean>
  }
  isActive: boolean
  setIsActive: (active: boolean) => void
  takePicture: (options?: TakePhotoOptions) => Promise<PhotoFile | null>
  isReady: boolean
  facing: 'front' | 'back'
  toggleFacing: () => void
  hasFlash: boolean
  enableFlash: boolean
  setEnableFlash: (enabled: boolean) => void
  // Legacy compatibility
  cameraRef: React.RefObject<Camera | null>
  requestPermission: () => Promise<boolean>
  handleCameraReady: () => void
  handleLensesChanged: (lenses: string[]) => void
  toggleCameraFacing: () => void
  toggleExternalCamera: () => void
  switchToNextExternalLens: () => void
  getCameraInfo: () => any
  currentLensInfo: any
  availableLenses: string[]
  selectedLens: string
  isUsingExternalLens: boolean
  canFlip: boolean
  hasExternalCamera: boolean
}

export const useVisionCamera = (): VisionCameraHook => {
  const camera = useRef<Camera>(null)
  const [isActive, setIsActive] = useState(true)
  const [isReady, setIsReady] = useState(false)
  const [facing, setFacing] = useState<'front' | 'back'>('back')
  const [enableFlash, setEnableFlash] = useState(false)
  
  // Legacy compatibility states
  const [availableLenses, setAvailableLenses] = useState<string[]>([])
  const [selectedLens, setSelectedLens] = useState<string>('back')
  const [isUsingExternalLens, setIsUsingExternalLens] = useState(false)
  
  const { hasPermission, requestPermission: requestVisionPermission } = useCameraPermission()
  const device = useCameraDevice(facing, {
    physicalDevices: ['ultra-wide-angle-camera', 'wide-angle-camera', 'telephoto-camera']
  })
  
  const hasFlash = device?.hasFlash ?? false
  const canFlip = true
  const hasExternalCamera = false // Will implement external camera detection later

  useEffect(() => {
    if (device && hasPermission) {
      setIsReady(true)
      console.log('✅ Vision Camera ready', { device: device.id, hasFlash })
    } else {
      setIsReady(false)
    }
  }, [device, hasPermission])

  const toggleFacing = useCallback(() => {
    setFacing(prev => prev === 'back' ? 'front' : 'back')
  }, [])

  const takePicture = useCallback(async (options?: TakePhotoOptions): Promise<PhotoFile | null> => {
    if (!camera.current || !isReady) {
      console.warn('📸 Camera not ready for capture')
      return null
    }

    try {
      const photo = await camera.current.takePhoto({
        flash: enableFlash ? 'on' : 'off',
        enableShutterSound: true,
        ...options
      })
      
      console.log('📸 Photo captured:', photo.path)
      return photo
    } catch (error) {
      console.error('📸 Error taking photo:', error)
      return null
    }
  }, [isReady, enableFlash])

  // Legacy compatibility functions
  const handleCameraReady = useCallback(() => {
    console.log('✅ Camera ready (legacy callback)')
    setIsReady(true)
  }, [])

  const handleLensesChanged = useCallback((lenses: string[]) => {
    console.log('🔄 Lenses changed (legacy callback):', lenses)
    setAvailableLenses(lenses)
  }, [])

  const toggleCameraFacing = useCallback(() => {
    toggleFacing()
  }, [toggleFacing])

  const toggleExternalCamera = useCallback(() => {
    console.log('🔌 Toggle external camera (not implemented for Vision Camera yet)')
  }, [])

  const switchToNextExternalLens = useCallback(() => {
    console.log('� Switch external lens (not implemented for Vision Camera yet)')
  }, [])

  const getCameraInfo = useCallback(() => {
    return {
      device: device?.id,
      facing,
      hasFlash,
      isReady,
      hasPermission,
      isUsingExternalLens,
      selectedLens: facing,
      availableLenses: [facing]
    }
  }, [device, facing, hasFlash, isReady, hasPermission, isUsingExternalLens])

  const requestPermission = useCallback(async (): Promise<boolean> => {
    const result = await requestVisionPermission()
    return result
  }, [requestVisionPermission])

  const permission = {
    hasPermission,
    requestPermission
  }

  return {
    camera,
    device,
    permission,
    isActive,
    setIsActive,
    takePicture,
    isReady,
    facing,
    toggleFacing,
    hasFlash,
    enableFlash,
    setEnableFlash,
    // Legacy compatibility
    cameraRef: camera,
    requestPermission,
    handleCameraReady,
    handleLensesChanged,
    toggleCameraFacing,
    toggleExternalCamera,
    switchToNextExternalLens,
    getCameraInfo,
    currentLensInfo: { id: facing, name: facing },
    availableLenses: [facing],
    selectedLens: facing,
    isUsingExternalLens,
    canFlip,
    hasExternalCamera
  }
}

// Legacy export for compatibility
export const useExpoCameraAdvanced = useVisionCamera