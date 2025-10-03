import React, { useState } from 'react'
import { View, Text, StyleSheet, FlatList, Dimensions } from 'react-native'
import { StackNavigationProp } from '@react-navigation/stack'
import { RootStackParamList, LayoutOption } from '../types/navigation'
import { GradientBackground, HeaderBar, SelectableCard, Button } from '../ui'
import { theme } from '../theme'

type LayoutSelectionNavigationProp = StackNavigationProp<RootStackParamList, 'LayoutSelection'>

interface LayoutSelectionScreenProps {
  navigation: LayoutSelectionNavigationProp
}

const { width } = Dimensions.get('window')
const cardWidth = (width - theme.spacing.xl * 2 - theme.spacing.lg) / 2

const LAYOUT_OPTIONS: LayoutOption[] = [
  {
    id: '1-up',
    name: '1-Up Single',
    type: '1-up',
    shotCount: 1,
    price: 8.99,
    dimensions: { width: 400, height: 600 }
  },
  {
    id: '2x2',
    name: '2×2 Grid',
    type: '2x2',
    shotCount: 4,
    price: 12.99,
    dimensions: { width: 600, height: 600 }
  },
  {
    id: 'strip',
    name: '2×6 Strip',
    type: 'strip',
    shotCount: 4,
    price: 10.99,
    dimensions: { width: 300, height: 900 }
  },
  {
    id: 'boomerang',
    name: 'Boomerang',
    type: 'boomerang',
    shotCount: 15,
    price: 15.99,
    dimensions: { width: 400, height: 400 }
  }
]

export const LayoutSelectionScreen: React.FC<LayoutSelectionScreenProps> = ({ navigation }) => {
  const [selectedLayout, setSelectedLayout] = useState<LayoutOption | null>(null)

  const handleBack = () => {
    navigation.goBack()
  }

  const handleContinue = () => {
    if (selectedLayout) {
      navigation.navigate('CameraCapture', { layout: selectedLayout })
    }
  }

  const renderLayoutCard = ({ item }: { item: LayoutOption }) => (
    <SelectableCard
      selected={selectedLayout?.id === item.id}
      onPress={() => setSelectedLayout(item)}
      style={[styles.layoutCard, { width: cardWidth }]}
    >
      <View style={styles.layoutPreview}>
        <Text style={styles.layoutIcon}>{getLayoutIcon(item.type)}</Text>
        <Text style={styles.layoutName}>{item.name}</Text>
      </View>
      
      <View style={styles.layoutInfo}>
        <Text style={styles.shotCount}>{item.shotCount} shots</Text>
        <Text style={styles.price}>${item.price}</Text>
      </View>
    </SelectableCard>
  )

  return (
    <GradientBackground variant="dark">
      <HeaderBar
        title="Choose Your Layout"
        showBack
        onBackPress={handleBack}
      />
      
      <View style={styles.content}>
        <FlatList
          data={LAYOUT_OPTIONS}
          renderItem={renderLayoutCard}
          keyExtractor={(item) => item.id}
          numColumns={2}
          contentContainerStyle={styles.grid}
          columnWrapperStyle={styles.row}
          showsVerticalScrollIndicator={false}
        />
        
        <View style={styles.bottomSection}>
          {selectedLayout && (
            <View style={styles.selectionInfo}>
              <Text style={styles.selectedText}>
                Selected: {selectedLayout.name} - ${selectedLayout.price}
              </Text>
            </View>
          )}
          
          <Button
            title={selectedLayout ? `Continue - $${selectedLayout.price}` : 'Select a Layout'}
            onPress={handleContinue}
            disabled={!selectedLayout}
            size="large"
            style={styles.continueButton}
          />
        </View>
      </View>
    </GradientBackground>
  )
}

const getLayoutIcon = (type: string) => {
  switch (type) {
    case '1-up': return '📄'
    case '2x2': return '⚏'
    case 'strip': return '📜'
    case 'boomerang': return '🔄'
    default: return '📸'
  }
}

const styles = StyleSheet.create({
  content: {
    flex: 1,
    paddingHorizontal: theme.spacing.xl,
  },
  grid: {
    paddingVertical: theme.spacing.lg,
  },
  row: {
    justifyContent: 'space-between',
  },
  layoutCard: {
    height: 200,
    marginBottom: theme.spacing.lg,
  },
  layoutPreview: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  layoutIcon: {
    fontSize: 48,
    marginBottom: theme.spacing.sm,
  },
  layoutName: {
    ...theme.typography.caption,
    color: theme.colors.text.primary,
    textAlign: 'center',
  },
  layoutInfo: {
    alignItems: 'center',
    paddingTop: theme.spacing.sm,
  },
  shotCount: {
    ...theme.typography.small,
    color: theme.colors.text.secondary,
  },
  price: {
    ...theme.typography.headline,
    color: theme.colors.primary,
    fontWeight: '700',
  },
  bottomSection: {
    paddingVertical: theme.spacing.xl,
    paddingHorizontal: theme.spacing.lg,
  },
  selectionInfo: {
    alignItems: 'center',
    marginBottom: theme.spacing.lg,
  },
  selectedText: {
    ...theme.typography.body,
    color: theme.colors.text.primary,
    textAlign: 'center',
  },
  continueButton: {
    marginTop: theme.spacing.md,
  },
})