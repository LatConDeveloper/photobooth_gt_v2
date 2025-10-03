import React, { useState } from 'react'
import { View, Text, StyleSheet, ScrollView, Dimensions, Image } from 'react-native'
import { StackNavigationProp } from '@react-navigation/stack'
import { RouteProp } from '@react-navigation/native'
import { RootStackParamList, TemplateOption, BrandingData } from '../types/navigation'
import { GradientBackground, HeaderBar, Button, SelectableCard, Card } from '../ui'
import { theme } from '../theme'

type TemplateBrandingNavigationProp = StackNavigationProp<RootStackParamList, 'TemplateBranding'>
type TemplateBrandingRouteProp = RouteProp<RootStackParamList, 'TemplateBranding'>

interface TemplateBrandingScreenProps {
  navigation: TemplateBrandingNavigationProp
  route: TemplateBrandingRouteProp
}

const TEMPLATE_OPTIONS: TemplateOption[] = [
  {
    id: 'none',
    name: 'No Template',
    previewUrl: '',
    overlayUrl: '',
    category: 'fun'
  },
  {
    id: 'holiday',
    name: 'Holiday Frame',
    previewUrl: '',
    overlayUrl: '',
    category: 'holiday'
  },
  {
    id: 'wedding',
    name: 'Wedding Elegant',
    previewUrl: '',
    overlayUrl: '',
    category: 'wedding'
  },
  {
    id: 'corporate',
    name: 'Corporate Clean',
    previewUrl: '',
    overlayUrl: '',
    category: 'corporate'
  }
]

export const TemplateBrandingScreen: React.FC<TemplateBrandingScreenProps> = ({ navigation, route }) => {
  const { layout, photos } = route.params
  const [selectedTemplate, setSelectedTemplate] = useState<TemplateOption | null>(null)
  const [branding, setBranding] = useState<BrandingData>({
    companyName: '',
    primaryColor: theme.colors.primary,
    secondaryColor: theme.colors.secondary
  })

  const handleBack = () => {
    navigation.goBack()
  }

  const handleContinue = () => {
    navigation.navigate('DeliveryPayment', {
      layout,
      photos,
      template: selectedTemplate || undefined,
      branding
    })
  }

  const renderTemplateChip = (template: TemplateOption) => (
    <SelectableCard
      key={template.id}
      selected={selectedTemplate?.id === template.id}
      onPress={() => setSelectedTemplate(template)}
      style={styles.templateChip}
    >
      <View style={styles.templateIcon}>
        <Text style={styles.templateEmoji}>{getTemplateEmoji(template.category)}</Text>
      </View>
      <Text style={styles.templateName}>{template.name}</Text>
    </SelectableCard>
  )

  return (
    <GradientBackground variant="dark">
      <HeaderBar
        title="Templates & Branding"
        showBack
        onBackPress={handleBack}
      />
      
      <View style={styles.content}>
        {/* Layout Preview */}
        <View style={styles.previewSection}>
          <Card style={styles.previewCard}>
            <View style={styles.layoutPreview}>
              <Text style={styles.previewLabel}>Layout Preview</Text>
              <View style={styles.previewArea}>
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
                {selectedTemplate && (
                  <Text style={styles.appliedTemplate}>
                    {selectedTemplate.name} Applied
                  </Text>
                )}
              </View>
            </View>
          </Card>
        </View>
        
        <ScrollView style={styles.optionsSection} showsVerticalScrollIndicator={false}>
          {/* Template Selection */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Choose Template</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false}>
              <View style={styles.templateRow}>
                {TEMPLATE_OPTIONS.map(renderTemplateChip)}
              </View>
            </ScrollView>
          </View>
          
          {/* Logo Upload */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Logo & Branding</Text>
            <View style={styles.brandingOptions}>
              <Card style={styles.uploadCard}>
                <View style={styles.uploadArea}>
                  <Text style={styles.uploadIcon}>📁</Text>
                  <Text style={styles.uploadText}>Upload Logo</Text>
                  <Text style={styles.uploadSubtext}>PNG, JPG (Max 2MB)</Text>
                </View>
              </Card>
              
              {/* Color Selection */}
              <View style={styles.colorSection}>
                <Text style={styles.colorLabel}>Brand Colors</Text>
                <View style={styles.colorPickers}>
                  <View style={styles.colorPicker}>
                    <View style={[styles.colorSwatch, { backgroundColor: branding.primaryColor }]} />
                    <Text style={styles.colorText}>Primary</Text>
                  </View>
                  <View style={styles.colorPicker}>
                    <View style={[styles.colorSwatch, { backgroundColor: branding.secondaryColor }]} />
                    <Text style={styles.colorText}>Secondary</Text>
                  </View>
                </View>
              </View>
            </View>
          </View>
        </ScrollView>
        
        {/* Continue Button */}
        <View style={styles.bottomSection}>
          <Button
            title="Continue to Delivery"
            onPress={handleContinue}
            size="large"
          />
        </View>
      </View>
    </GradientBackground>
  )
}

const getTemplateEmoji = (category: string) => {
  switch (category) {
    case 'holiday': return '🎄'
    case 'wedding': return '💒'
    case 'corporate': return '💼'
    case 'fun': return '🎉'
    default: return '🗓️'
  }
}

const styles = StyleSheet.create({
  content: {
    flex: 1,
    paddingHorizontal: theme.spacing.xl,
  },
  previewSection: {
    paddingVertical: theme.spacing.lg,
  },
  previewCard: {
    height: 200,
    alignItems: 'center',
    justifyContent: 'center',
  },
  layoutPreview: {
    alignItems: 'center',
  },
  previewLabel: {
    ...theme.typography.caption,
    color: theme.colors.text.secondary,
    marginBottom: theme.spacing.sm,
  },
  previewArea: {
    width: '100%',
    height: 120,
    justifyContent: 'center',
    alignItems: 'center',
  },
  previewIcon: {
    fontSize: 64,
    marginBottom: theme.spacing.sm,
  },
  appliedTemplate: {
    ...theme.typography.small,
    color: theme.colors.primary,
    textAlign: 'center',
  },
  stripLayout: {
    flex: 1,
    gap: theme.spacing.xs,
    padding: theme.spacing.sm,
  },
  stripPhoto: {
    flex: 1,
    backgroundColor: theme.colors.gray[700],
    borderRadius: theme.borderRadius.sm,
    minHeight: 30,
  },
  gridLayout: {
    flex: 1,
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: theme.spacing.xs,
    padding: theme.spacing.sm,
  },
  gridPhoto: {
    width: '48%',
    height: '48%',
    backgroundColor: theme.colors.gray[700],
    borderRadius: theme.borderRadius.sm,
    minHeight: 60,
  },
  singlePhoto: {
    width: 120,
    height: 90,
    backgroundColor: theme.colors.gray[700],
    borderRadius: theme.borderRadius.sm,
  },
  photoImage: {
    flex: 1,
    width: '100%',
    height: '100%',
    borderRadius: theme.borderRadius.sm,
  },
  optionsSection: {
    flex: 1,
  },
  section: {
    marginBottom: theme.spacing.xl,
  },
  sectionTitle: {
    ...theme.typography.headline,
    color: theme.colors.text.primary,
    marginBottom: theme.spacing.lg,
  },
  templateRow: {
    flexDirection: 'row',
    gap: theme.spacing.md,
  },
  templateChip: {
    width: 120,
    height: 100,
    alignItems: 'center',
    justifyContent: 'center',
  },
  templateIcon: {
    marginBottom: theme.spacing.sm,
  },
  templateEmoji: {
    fontSize: 32,
  },
  templateName: {
    ...theme.typography.small,
    color: theme.colors.text.primary,
    textAlign: 'center',
  },
  brandingOptions: {
    gap: theme.spacing.lg,
  },
  uploadCard: {
    height: 120,
    alignItems: 'center',
    justifyContent: 'center',
    borderStyle: 'dashed',
    borderWidth: 2,
    borderColor: theme.colors.gray[600],
  },
  uploadArea: {
    alignItems: 'center',
  },
  uploadIcon: {
    fontSize: 32,
    marginBottom: theme.spacing.sm,
  },
  uploadText: {
    ...theme.typography.caption,
    color: theme.colors.text.primary,
  },
  uploadSubtext: {
    ...theme.typography.small,
    color: theme.colors.text.secondary,
  },
  colorSection: {
    gap: theme.spacing.md,
  },
  colorLabel: {
    ...theme.typography.caption,
    color: theme.colors.text.primary,
  },
  colorPickers: {
    flexDirection: 'row',
    gap: theme.spacing.lg,
  },
  colorPicker: {
    alignItems: 'center',
    gap: theme.spacing.sm,
  },
  colorSwatch: {
    width: 48,
    height: 48,
    borderRadius: 24,
    borderWidth: 2,
    borderColor: theme.colors.gray[600],
  },
  colorText: {
    ...theme.typography.small,
    color: theme.colors.text.secondary,
  },
  bottomSection: {
    paddingVertical: theme.spacing.lg,
  },
})