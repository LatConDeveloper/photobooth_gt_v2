import React, { useState } from 'react'
import { 
  View, 
  Text, 
  StyleSheet, 
  ScrollView, 
  Switch, 
  TouchableOpacity,
  Alert,
  TextInput,
  Modal
} from 'react-native'
import { StackNavigationProp } from '@react-navigation/stack'
import { Ionicons } from '@expo/vector-icons'
import { RootStackParamList } from '../types/navigation'
import { GradientBackground, Button, Card, HeaderBar } from '../ui'
import { theme } from '../theme'

type AdminScreenNavigationProp = StackNavigationProp<RootStackParamList, 'Admin'>

interface AdminScreenProps {
  navigation: AdminScreenNavigationProp
}

export const AdminScreen: React.FC<AdminScreenProps> = ({ navigation }) => {
  // Estados de configuración
  const [mode, setMode] = useState<'coin-op' | 'rental' | 'free-play' | 'digital-only'>('coin-op')
  const [printingEnabled, setPrintingEnabled] = useState(true)
  const [digitalDeliveryEnabled, setDigitalDeliveryEnabled] = useState(true)
  const [photoPrice, setPhotoPrice] = useState('5.00')
  const [printPrice, setPrintPrice] = useState('10.00')
  const [showPinModal, setShowPinModal] = useState(false)
  const [currentPin, setCurrentPin] = useState('')
  const [newPin, setNewPin] = useState('')
  
  // Estados del sistema
  const [systemStatus] = useState({
    camera: 'connected',
    printer: 'connected',
    payment: 'ready',
    storage: 'online'
  })

  const handleExitAdmin = () => {
    Alert.alert(
      'Salir del Modo Administrador',
      '¿Estás seguro de que quieres salir del modo administrador?',
      [
        { text: 'Cancelar', style: 'cancel' },
        { 
          text: 'Salir', 
          style: 'destructive',
          onPress: () => navigation.navigate('Attract')
        }
      ]
    )
  }

  const handleChangePin = () => {
    setShowPinModal(true)
  }

  const handleSavePin = () => {
    if (newPin.length !== 4) {
      Alert.alert('Error', 'El PIN debe tener 4 dígitos')
      return
    }
    
    Alert.alert('PIN Actualizado', 'El PIN de administrador ha sido actualizado correctamente')
    setShowPinModal(false)
    setCurrentPin('')
    setNewPin('')
  }

  const handleRestartSystem = () => {
    Alert.alert(
      'Reiniciar Sistema',
      '¿Estás seguro de que quieres reiniciar el sistema?',
      [
        { text: 'Cancelar', style: 'cancel' },
        { 
          text: 'Reiniciar', 
          style: 'destructive',
          onPress: () => {
            Alert.alert('Sistema', 'Reiniciando aplicación...')
            // En producción aquí se reiniciaría la app
          }
        }
      ]
    )
  }

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'connected':
      case 'ready':
      case 'online':
        return 'checkmark-circle'
      case 'disconnected':
      case 'offline':
        return 'close-circle'
      case 'warning':
        return 'warning'
      default:
        return 'help-circle'
    }
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'connected':
      case 'ready':
      case 'online':
        return '#4CAF50'
      case 'disconnected':
      case 'offline':
        return '#F44336'
      case 'warning':
        return '#FF9800'
      default:
        return '#9E9E9E'
    }
  }

  return (
    <GradientBackground variant="primary" style={styles.container}>
      <HeaderBar 
        title="Modo Administrador"
        showBack
        onBackPress={handleExitAdmin}
      />
      
      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        {/* Estado del Sistema */}
        <Card style={styles.section}>
          <Text style={styles.sectionTitle}>Estado del Sistema</Text>
          
          {Object.entries(systemStatus).map(([component, status]) => (
            <View key={component} style={styles.statusRow}>
              <View style={styles.statusLeft}>
                <Ionicons 
                  name={getStatusIcon(status)} 
                  size={24} 
                  color={getStatusColor(status)} 
                />
                <Text style={styles.statusLabel}>
                  {component.charAt(0).toUpperCase() + component.slice(1)}
                </Text>
              </View>
              <Text style={[styles.statusValue, { color: getStatusColor(status) }]}>
                {status.toUpperCase()}
              </Text>
            </View>
          ))}
        </Card>

        {/* Configuración de Modo */}
        <Card style={styles.section}>
          <Text style={styles.sectionTitle}>Modo de Operación</Text>
          
          {['coin-op', 'rental', 'free-play', 'digital-only'].map((modeOption) => (
            <TouchableOpacity
              key={modeOption}
              style={styles.modeRow}
              onPress={() => setMode(modeOption as any)}
            >
              <View style={styles.modeLeft}>
                <Ionicons 
                  name={mode === modeOption ? 'radio-button-on' : 'radio-button-off'}
                  size={24}
                  color={theme.colors.primary}
                />
                <Text style={styles.modeLabel}>
                  {modeOption.split('-').map(word => 
                    word.charAt(0).toUpperCase() + word.slice(1)
                  ).join(' ')}
                </Text>
              </View>
            </TouchableOpacity>
          ))}
        </Card>

        {/* Configuración de Precios */}
        {mode !== 'free-play' && (
          <Card style={styles.section}>
            <Text style={styles.sectionTitle}>Configuración de Precios</Text>
            
            <View style={styles.priceRow}>
              <Text style={styles.priceLabel}>Precio por Foto</Text>
              <View style={styles.priceInput}>
                <Text style={styles.currencySymbol}>$</Text>
                <TextInput
                  style={styles.priceValue}
                  value={photoPrice}
                  onChangeText={setPhotoPrice}
                  keyboardType="decimal-pad"
                  placeholder="0.00"
                />
              </View>
            </View>
            
            {printingEnabled && (
              <View style={styles.priceRow}>
                <Text style={styles.priceLabel}>Precio de Impresión</Text>
                <View style={styles.priceInput}>
                  <Text style={styles.currencySymbol}>$</Text>
                  <TextInput
                    style={styles.priceValue}
                    value={printPrice}
                    onChangeText={setPrintPrice}
                    keyboardType="decimal-pad"
                    placeholder="0.00"
                  />
                </View>
              </View>
            )}
          </Card>
        )}

        {/* Configuración de Servicios */}
        <Card style={styles.section}>
          <Text style={styles.sectionTitle}>Servicios Disponibles</Text>
          
          <View style={styles.switchRow}>
            <Text style={styles.switchLabel}>Impresión Habilitada</Text>
            <Switch
              value={printingEnabled}
              onValueChange={setPrintingEnabled}
              trackColor={{ false: '#767577', true: theme.colors.primary }}
            />
          </View>
          
          <View style={styles.switchRow}>
            <Text style={styles.switchLabel}>Entrega Digital</Text>
            <Switch
              value={digitalDeliveryEnabled}
              onValueChange={setDigitalDeliveryEnabled}
              trackColor={{ false: '#767577', true: theme.colors.primary }}
            />
          </View>
        </Card>

        {/* Acciones del Sistema */}
        <Card style={styles.section}>
          <Text style={styles.sectionTitle}>Acciones del Sistema</Text>
          
          <Button
            title="Cambiar PIN de Administrador"
            variant="outline"
            onPress={handleChangePin}
            style={styles.actionButton}
          />
          
          <Button
            title="Reiniciar Sistema"
            variant="outline"
            onPress={handleRestartSystem}
            style={styles.actionButton}
          />
          
          <Button
            title="Exportar Configuración"
            variant="outline"
            onPress={() => Alert.alert('Demo', 'Función de exportación')}
            style={styles.actionButton}
          />
        </Card>

        <View style={styles.bottomSpacer} />
      </ScrollView>

      {/* Modal para cambiar PIN */}
      <Modal
        visible={showPinModal}
        transparent
        animationType="fade"
        onRequestClose={() => setShowPinModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Cambiar PIN de Administrador</Text>
            
            <Text style={styles.inputLabel}>PIN Actual</Text>
            <TextInput
              style={styles.pinInput}
              value={currentPin}
              onChangeText={setCurrentPin}
              keyboardType="number-pad"
              maxLength={4}
              secureTextEntry
              placeholder="••••"
            />
            
            <Text style={styles.inputLabel}>Nuevo PIN</Text>
            <TextInput
              style={styles.pinInput}
              value={newPin}
              onChangeText={setNewPin}
              keyboardType="number-pad"
              maxLength={4}
              secureTextEntry
              placeholder="••••"
            />
            
            <View style={styles.modalButtons}>
              <Button
                title="Cancelar"
                variant="outline"
                onPress={() => setShowPinModal(false)}
                style={styles.modalButton}
              />
              <Button
                title="Guardar"
                variant="primary"
                onPress={handleSavePin}
                style={styles.modalButton}
              />
            </View>
          </View>
        </View>
      </Modal>
    </GradientBackground>
  )
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  content: {
    flex: 1,
    padding: theme.spacing.lg,
  },
  section: {
    marginBottom: theme.spacing.lg,
    padding: theme.spacing.lg,
  },
  sectionTitle: {
    ...theme.typography.headline,
    color: theme.colors.white,
    marginBottom: theme.spacing.md,
    fontWeight: 'bold',
  },
  statusRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: theme.spacing.sm,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255, 255, 255, 0.1)',
  },
  statusLeft: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  statusLabel: {
    ...theme.typography.body,
    color: theme.colors.white,
    marginLeft: theme.spacing.sm,
  },
  statusValue: {
    ...theme.typography.body,
    fontWeight: 'bold',
  },
  modeRow: {
    paddingVertical: theme.spacing.sm,
  },
  modeLeft: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  modeLabel: {
    ...theme.typography.body,
    color: theme.colors.white,
    marginLeft: theme.spacing.sm,
  },
  priceRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: theme.spacing.sm,
  },
  priceLabel: {
    ...theme.typography.body,
    color: theme.colors.white,
    flex: 1,
  },
  priceInput: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    borderRadius: theme.borderRadius.md,
    paddingHorizontal: theme.spacing.sm,
    minWidth: 100,
  },
  currencySymbol: {
    ...theme.typography.body,
    color: theme.colors.white,
    marginRight: theme.spacing.xs,
  },
  priceValue: {
    ...theme.typography.body,
    color: theme.colors.white,
    flex: 1,
    textAlign: 'right',
    paddingVertical: theme.spacing.sm,
  },
  switchRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: theme.spacing.sm,
  },
  switchLabel: {
    ...theme.typography.body,
    color: theme.colors.white,
  },
  actionButton: {
    marginBottom: theme.spacing.sm,
  },
  bottomSpacer: {
    height: theme.spacing.xl,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.8)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: theme.spacing.lg,
  },
  modalContent: {
    backgroundColor: theme.colors.surface,
    borderRadius: theme.borderRadius.lg,
    padding: theme.spacing.xl,
    width: '100%',
    maxWidth: 400,
  },
  modalTitle: {
    ...theme.typography.title,
    color: theme.colors.white,
    textAlign: 'center',
    marginBottom: theme.spacing.lg,
  },
  inputLabel: {
    ...theme.typography.body,
    color: theme.colors.white,
    marginBottom: theme.spacing.xs,
    marginTop: theme.spacing.sm,
  },
  pinInput: {
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    borderRadius: theme.borderRadius.md,
    padding: theme.spacing.md,
    ...theme.typography.body,
    color: theme.colors.white,
    textAlign: 'center',
    fontSize: 24,
    letterSpacing: 8,
  },
  modalButtons: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: theme.spacing.xl,
    gap: theme.spacing.md,
  },
  modalButton: {
    flex: 1,
  },
})