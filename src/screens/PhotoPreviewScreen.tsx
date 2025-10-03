import React, { useState } from 'react'
import { View, Text, StyleSheet, ScrollView, Image, Dimensions } from 'react-native'
import { StackNavigationProp } from '@react-navigation/stack'
import { RouteProp } from '@react-navigation/native'
import { RootStackParamList } from '../types/navigation'
import { GradientBackground, HeaderBar, Button, Card } from '../ui'
import { theme } from '../theme'

type PhotoPreviewNavigationProp = StackNavigationProp<RootStackParamList, 'PhotoPreview'>
type PhotoPreviewRouteProp = RouteProp<RootStackParamList, 'PhotoPreview'>

interface PhotoPreviewScreenProps {
  navigation: PhotoPreviewNavigationProp
  route: PhotoPreviewRouteProp
}

const { width } = Dimensions.get('window')

export const PhotoPreviewScreen: React.FC<PhotoPreviewScreenProps> = ({ navigation, route }) => {
  const { layout, photos } = route.params
  const [selectedPhotoIndex, setSelectedPhotoIndex] = useState(0)

  const handleBack = () => {
    navigation.goBack()
  }

  const handleRetake = () => {
    navigation.goBack()
  }

  const handleCrop = () => {
    // TODO: Implement crop functionality
    console.log('Crop photo:', photos[selectedPhotoIndex])
  }

  const handleNext = () => {
    navigation.navigate('TemplateBranding', { layout, photos })
  }

  return (
    <GradientBackground variant="dark">
      <HeaderBar
        title="Preview Your Photos"
        showBack
        onBackPress={handleBack}
      />
      
      <View style={styles.content}>
        {/* Main Preview */}
        <View style={styles.previewSection}>
          <Card style={styles.previewCard}>
            <View style={styles.layoutPreview}>
              {layout.type === 'strip' ? (
                <View style={styles.stripLayout}>
                  {photos.map((photo, index) => (
                    <View key={photo.id} style={styles.stripPhoto}>
                      <Image 
                        source={{ uri: photo.uri }} 
                        style={styles.photoImage}
                        resizeMode="cover"
                      />
                    </View>
                  ))}
                </View>
              ) : layout.type === '2x2' ? (
                <View style={styles.gridLayout}>
                  {photos.map((photo, index) => (
                    <View key={photo.id} style={styles.gridPhoto}>
                      <Image 
                        source={{ uri: photo.uri }} 
                        style={styles.photoImage}
                        resizeMode="cover"
                      />
                    </View>
                  ))}
                </View>
              ) : (
                <View style={styles.singlePhoto}>
                  <Image 
                    source={{ uri: photos[0]?.uri }} 
                    style={styles.photoImage}
                    resizeMode="cover"
                  />
                </View>
              )}
            </View>
          </Card>
        </View>
        
        {/* Photo Thumbnails */}
        <View style={styles.thumbnailsSection}>
          <Text style={styles.sectionTitle}>Individual Photos</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false}>
            <View style={styles.thumbnailRow}>
              {photos.map((photo, index) => (
                <Card
                  key={photo.id}
                  style={[
                    styles.thumbnail,
                    selectedPhotoIndex === index && styles.selectedThumbnail
                  ]}
                >
                  <Image 
                    source={{ uri: photo.uri }} 
                    style={styles.thumbnailImage}
                    resizeMode="cover"
                  />
                </Card>
              ))}
            </View>
          </ScrollView>
        </View>
        
        {/* Action Buttons */}
        <View style={styles.actionsSection}>
          <Button
            title="Retake"
            variant="outline"
            onPress={handleRetake}
            style={styles.actionButton}
          />
          
          <Button
            title="Crop"
            variant="secondary"
            onPress={handleCrop}
            style={styles.actionButton}
          />
          
          <Button
            title="Next"
            onPress={handleNext}
            style={styles.actionButton}
          />
        </View>
      </View>
    </GradientBackground>
  )
}

const styles = StyleSheet.create({
  content: {
    flex: 1,
    paddingHorizontal: theme.spacing.xl,
  },
  previewSection: {
    flex: 1,
    paddingVertical: theme.spacing.lg,
  },
  previewCard: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  layoutPreview: {
    width: '100%',
    aspectRatio: 3/4,
    backgroundColor: theme.colors.background,
    borderRadius: theme.borderRadius.md,
    padding: theme.spacing.sm,
  },
  stripLayout: {
    flex: 1,
    gap: theme.spacing.xs,
  },
  stripPhoto: {
    flex: 1,
    backgroundColor: theme.colors.gray[700],
    borderRadius: theme.borderRadius.sm,
  },
  gridLayout: {
    flex: 1,
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: theme.spacing.xs,
  },
  gridPhoto: {
    width: '48%',
    height: '48%',
    backgroundColor: theme.colors.gray[700],
    borderRadius: theme.borderRadius.sm,
  },
  singlePhoto: {
    flex: 1,
    backgroundColor: theme.colors.gray[700],
    borderRadius: theme.borderRadius.sm,
  },
  photoPlaceholder: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  photoImage: {
    flex: 1,
    width: '100%',
    height: '100%',
    borderRadius: theme.borderRadius.sm,
  },
  photoNumber: {
    ...theme.typography.title,
    color: theme.colors.text.primary,
  },
  thumbnailsSection: {
    paddingVertical: theme.spacing.lg,
  },
  sectionTitle: {
    ...theme.typography.headline,
    color: theme.colors.text.primary,
    marginBottom: theme.spacing.md,
  },
  thumbnailRow: {
    flexDirection: 'row',
    gap: theme.spacing.md,
  },
  thumbnail: {
    width: 80,
    height: 80,
    padding: theme.spacing.sm,
  },
  selectedThumbnail: {
    borderWidth: 2,
    borderColor: theme.colors.primary,
  },
  thumbnailContent: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: theme.colors.gray[700],
    borderRadius: theme.borderRadius.sm,
  },
  thumbnailImage: {
    flex: 1,
    width: '100%',
    height: '100%',
    borderRadius: theme.borderRadius.sm,
  },
  thumbnailNumber: {
    ...theme.typography.caption,
    color: theme.colors.text.primary,
  },
  actionsSection: {
    flexDirection: 'row',
    gap: theme.spacing.md,
    paddingBottom: theme.spacing.xl,
  },
  actionButton: {
    flex: 1,
  },
})