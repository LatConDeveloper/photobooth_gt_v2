import React, { useState, useEffect } from 'react'
import { View, Text, StyleSheet, Dimensions, Alert, TouchableOpacity } from 'react-native'
import { StackNavigationProp } from '@react-navigation/stack'
import { RouteProp } from '@react-navigation/native'
import { Camera } from 'react-native-vision-camera'
import { RootStackParamList, PhotoData } from '../types/navigation'
import { GradientBackground, HeaderBar, Button } from '../ui'
import { useVisionCamera } from '../hooks'
import { theme } from '../theme'

type CameraCaptureNavigationProp = StackNavigationProp<RootStackParamList, 'CameraCapture'>
type CameraCaptureRouteProp = RouteProp<RootStackParamList, 'CameraCapture'>

interface CameraCaptureScreenProps {
  navigation: CameraCaptureNavigationProp
  route: CameraCaptureRouteProp
}

const { width, height } = Dimensions.get('window')

export const CameraCaptureScreen: React.FC<CameraCaptureScreenProps> = ({ navigation, route }) => {
  const { layout } = route.params
  const [currentShot, setCurrentShot] = useState(1)
  const [photos, setPhotos] = useState<PhotoData[]>([])
  const [countdown, setCountdown] = useState(0)
  const [isCapturing, setIsCapturing] = useState(false)
  
  // Use Vision Camera hook
  const {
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
    cameraRef,
    requestPermission,
    handleCameraReady,
    handleLensesChanged,
    toggleCameraFacing,
    toggleExternalCamera,
    switchToNextExternalLens,
    getCameraInfo,
    currentLensInfo,
    availableLenses,
    selectedLens,
    isUsingExternalLens,
    canFlip,
    hasExternalCamera
  } = useVisionCamera()

  useEffect(() => {
    // Log camera info for debugging
    const info = getCameraInfo()
    console.log('📹 Camera Info:', info)
  }, [selectedLens, isUsingExternalLens])

  if (!permission) {
    // Camera permissions are still loading
    return (
      <GradientBackground>
        <View style={styles.container}>
          <Text style={styles.permissionText}>Cargando permisos de cámara...</Text>
        </View>
      </GradientBackground>
    )
  }

  if (!permission.hasPermission) {
    // Camera permissions are not granted yet
    return (
      <GradientBackground>
        <View style={styles.container}>
          <Text style={styles.permissionText}>
            Necesitamos acceso a tu cámara para tomar fotos
          </Text>
          <Button
            title="Permitir Acceso"
            onPress={permission.requestPermission}
            style={styles.permissionButton}
          />
        </View>
      </GradientBackground>
    )
  }

  const handleBack = () => {
    navigation.goBack()
  }

  const handleCapture = () => {
    if (countdown > 0 || isCapturing || !isReady) return
    
    setIsCapturing(true)
    setCountdown(3)
    
    const timer = setInterval(() => {
      setCountdown(prev => {
        if (prev <= 1) {
          clearInterval(timer)
          capturePhoto()
          return 0
        }
        return prev - 1
      })
    }, 1000)
  }

  const capturePhoto = async () => {
    try {
      const photo = await takePicture()
      
      if (photo) {
        const newPhoto: PhotoData = {
          id: Date.now().toString(),
          uri: `file://${photo.path}`, // Vision Camera returns path, convert to uri
          timestamp: Date.now(),
          shotNumber: currentShot,
        }
        
        setPhotos(prev => [...prev, newPhoto])
        setCurrentShot(prev => prev + 1)
        
        // Auto-advance when all shots are taken
        if (currentShot >= layout.shotCount) {
          setTimeout(() => {
            navigation.navigate('PhotoPreview', { layout, photos: [...photos, newPhoto] })
          }, 1000)
        }
      }
    } catch (error) {
      console.error('Error taking photo:', error)
      Alert.alert('Error', 'No se pudo tomar la foto. Inténtalo de nuevo.')
    } finally {
      setIsCapturing(false)
    }
  }

  const handleRetake = () => {
    if (photos.length === 0) return
    
    setPhotos(prev => prev.slice(0, -1))
    setCurrentShot(prev => prev - 1)
  }

  const handleContinue = () => {
    navigation.navigate('PhotoPreview', { layout, photos })
  }

  // Functions are now provided by useVisionCamera hook
  // toggleCameraPosition, toggleExternalCamera, etc.

  return (
    <GradientBackground variant="dark">
      <HeaderBar
        title={`Photo ${currentShot} of ${layout.shotCount}`}
        showBack
        onBackPress={handleBack}
        rightContent={
          <View style={styles.statusIndicators}>
            <View style={[styles.indicator, styles.cameraIndicator]} />
            <View style={[styles.indicator, styles.printerIndicator]} />
            {isUsingExternalLens && (
              <View style={[styles.indicator, styles.externalCameraIndicator]} />
            )}
          </View>
        }
      />
      
      <View style={styles.content}>
        {/* Camera Preview Area */}
        <View style={styles.cameraSection}>
          <View style={styles.cameraPreview}>
            {device && (
              <Camera
                ref={camera}
                style={styles.camera}
                device={device}
                isActive={isActive}
                photo={true}
                onInitialized={handleCameraReady}
              />
            )}
            {!device && (
              <View style={styles.cameraPlaceholder}>
                <Text style={styles.cameraPlaceholderText}>Cargando cámara...</Text>
              </View>
            )}
            {countdown > 0 && (
              <View style={styles.countdownOverlay}>
                <Text style={styles.countdownText}>{countdown}</Text>
              </View>
            )}
          </View>
          
          {/* Camera Controls - Outside camera view for better visibility */}
          <View style={styles.cameraControls}>
            <Button
              title="🔄"
              variant="outline"
              onPress={toggleCameraFacing}
              style={[styles.flipButton, !canFlip && styles.disabledButton]}
              disabled={!canFlip}
            />
            <Button
              title={isUsingExternalLens ? "📱" : "📹"}
              variant={isUsingExternalLens ? "primary" : "outline"}
              onPress={toggleExternalCamera}
              style={styles.sourceButton}
              disabled={!hasExternalCamera && !isUsingExternalLens}
            />
          </View>
        </View>
        
        {/* Camera Source Info */}
        <View style={styles.cameraInfoSection}>
          <Text style={styles.cameraInfoText}>
            {isUsingExternalLens ? '📹 External Camera' : '📱 Internal Camera'}
            {` (${currentLensInfo})`}
          </Text>
          {isUsingExternalLens && (
            <Text style={styles.debugInfoText}>
              Lens: {selectedLens}
            </Text>
          )}
          
          {/* External Camera Info */}
          {isUsingExternalLens && !hasExternalCamera && (
            <View style={styles.externalCameraControls}>
              <Text style={styles.debugInfoText}>
                ⚠️ No external camera detected
              </Text>
              <Text style={styles.debugInfoText}>
                Connect Canon R100 via USB-C
              </Text>
            </View>
          )}
          
          {/* External Camera Controls */}
          {isUsingExternalLens && hasExternalCamera && (
            <View style={styles.externalCameraControls}>
              <Button
                title="🔍 Try Next Lens"
                variant="outline"
                onPress={switchToNextExternalLens}
                style={styles.switchCameraButton}
              />
            </View>
          )}
          
          {/* Camera Controls Row */}
          <View style={styles.cameraControlsRow}>
            <Button
              title={`🔄 ${!canFlip ? '(Disabled)' : 'Flip'}`}
              variant="outline"
              onPress={toggleCameraFacing}
              style={[styles.controlButton, !canFlip && styles.disabledButton]}
              disabled={!canFlip}
            />
            <Button
              title={`${isUsingExternalLens ? "📱 Internal" : "📹 External"}`}
              variant="outline"
              onPress={toggleExternalCamera}
              style={styles.controlButton}
              disabled={!hasExternalCamera && !isUsingExternalLens}
            />
          </View>
        </View>
        
        {/* Progress Indicator */}
        <View style={styles.progressSection}>
          <View style={styles.progressBar}>
            {Array.from({ length: layout.shotCount }, (_, index) => (
              <View
                key={index}
                style={[
                  styles.progressDot,
                  index < photos.length && styles.progressDotCompleted,
                  index === currentShot - 1 && styles.progressDotCurrent
                ]}
              />
            ))}
          </View>
        </View>
        
        {/* Controls */}
        <View style={styles.controlsSection}>
          <Button
            title="Retake Last"
            variant="outline"
            onPress={handleRetake}
            disabled={photos.length === 0 || isCapturing}
            style={styles.retakeButton}
          />
          
          {photos.length === layout.shotCount ? (
            <Button
              title="Continue"
              size="large"
              onPress={handleContinue}
              style={styles.captureButton}
            />
          ) : (
            <Button
              title={isCapturing ? 'Capturing...' : 'Capture'}
              size="large"
              onPress={handleCapture}
              disabled={isCapturing}
              loading={isCapturing}
              style={styles.captureButton}
            />
          )}
        </View>
      </View>
    </GradientBackground>
  )
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: theme.spacing.xl,
  },
  permissionText: {
    ...theme.typography.headline,
    color: theme.colors.text.primary,
    textAlign: 'center',
    marginBottom: theme.spacing.xl,
  },
  permissionButton: {
    width: '100%',
  },
  content: {
    flex: 1,
    paddingHorizontal: theme.spacing.xl,
  },
  statusIndicators: {
    flexDirection: 'row',
    gap: theme.spacing.sm,
  },
  indicator: {
    width: 12,
    height: 12,
    borderRadius: 6,
  },
  cameraIndicator: {
    backgroundColor: theme.colors.success,
  },
  printerIndicator: {
    backgroundColor: theme.colors.success,
  },
  externalCameraIndicator: {
    backgroundColor: theme.colors.primary,
  },
  cameraSection: {
    flex: 1,
    justifyContent: 'center',
    paddingVertical: theme.spacing.xl,
  },
  cameraPreview: {
    aspectRatio: 4/3,
    backgroundColor: theme.colors.surface,
    borderRadius: theme.borderRadius.xl,
    overflow: 'hidden',
    borderWidth: 2,
    borderColor: theme.colors.gray[700],
    position: 'relative',
  },
  camera: {
    flex: 1,
    width: '100%',
  },
  cameraControls: {
    position: 'absolute',
    top: theme.spacing.md,
    right: theme.spacing.md,
    flexDirection: 'column',
    gap: theme.spacing.sm,
    zIndex: 10,
    elevation: 10,
  },
  cameraControlsExternal: {
    position: 'absolute',
    top: theme.spacing.md,
    right: theme.spacing.md,
    flexDirection: 'row',
    gap: theme.spacing.sm,
    zIndex: 10,
  },
  flipButton: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: 'rgba(0, 0, 0, 0.6)',
    borderColor: 'rgba(255, 255, 255, 0.8)',
    borderWidth: 1,
  },
  sourceButton: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: 'rgba(0, 0, 0, 0.6)',
    borderColor: 'rgba(255, 255, 255, 0.8)',
    borderWidth: 1,
  },
  countdownOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0, 0, 0, 0.8)',
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: theme.borderRadius.xl,
  },
  countdownText: {
    fontSize: 120,
    fontWeight: '800',
    color: theme.colors.white,
  },
  cameraIcon: {
    fontSize: 64,
    marginBottom: theme.spacing.md,
  },
  cameraLabel: {
    ...theme.typography.headline,
    color: theme.colors.text.primary,
    marginBottom: theme.spacing.sm,
  },
  instructionText: {
    ...theme.typography.body,
    color: theme.colors.text.secondary,
    textAlign: 'center',
  },
  cameraInfoSection: {
    paddingVertical: theme.spacing.md,
    alignItems: 'center',
  },
  cameraInfoText: {
    ...theme.typography.caption,
    color: theme.colors.text.secondary,
    textAlign: 'center',
    marginBottom: theme.spacing.sm,
  },
  debugInfoText: {
    ...theme.typography.small,
    color: theme.colors.text.secondary,
    textAlign: 'center',
    marginTop: theme.spacing.xs,
    fontFamily: 'monospace',
  },
  cameraControlsRow: {
    flexDirection: 'row',
    gap: theme.spacing.md,
    marginTop: theme.spacing.sm,
  },
  controlButton: {
    paddingHorizontal: theme.spacing.lg,
    minWidth: 120,
  },
  externalCameraControls: {
    marginTop: theme.spacing.sm,
    alignItems: 'center',
  },
  switchCameraButton: {
    paddingHorizontal: theme.spacing.md,
    paddingVertical: theme.spacing.sm,
  },
  disabledButton: {
    opacity: 0.5,
  },
  progressSection: {
    alignItems: 'center',
    paddingVertical: theme.spacing.lg,
  },
  progressBar: {
    flexDirection: 'row',
    gap: theme.spacing.sm,
  },
  progressDot: {
    width: 16,
    height: 16,
    borderRadius: 8,
    backgroundColor: theme.colors.gray[600],
  },
  progressDotCompleted: {
    backgroundColor: theme.colors.success,
  },
  progressDotCurrent: {
    backgroundColor: theme.colors.primary,
    borderWidth: 2,
    borderColor: theme.colors.white,
  },
  controlsSection: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingBottom: theme.spacing.xl,
    gap: theme.spacing.lg,
  },
  retakeButton: {
    flex: 1,
  },
  captureButton: {
    flex: 2,
  },
  cameraPlaceholder: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: theme.colors.gray[900],
    justifyContent: 'center',
    alignItems: 'center',
  },
  cameraPlaceholderText: {
    ...theme.typography.body,
    color: theme.colors.text.secondary,
    textAlign: 'center',
  },
})