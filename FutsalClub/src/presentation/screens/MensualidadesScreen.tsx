import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  TextInput,
  Modal,
  Alert,
  ScrollView,
} from 'react-native';
import { useAppStore } from '../../store/appStore';
import { PagoMensualidad, Socio } from '../../domain/entities';

const MESES = [
  'Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio',
  'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre'
];

export default function MensualidadesScreen() {
  const { socios, pagos, addPago, getPagosBySocio } = useAppStore();
  const [modalVisible, setModalVisible] = useState(false);
  const [selectedSocioId, setSelectedSocioId] = useState('');
  const [monto, setMonto] = useState('');
  const [mes, setMes] = useState(new Date().getMonth());
  const [anio, setAnio] = useState(new Date().getFullYear());

  const resetForm = () => {
    setSelectedSocioId('');
    setMonto('');
    setMes(new Date().getMonth());
    setAnio(new Date().getFullYear());
  };

  const handleSave = async () => {
    if (!selectedSocioId || !monto.trim()) {
      Alert.alert('Error', 'Selecciona un socio e ingresa el monto');
      return;
    }

    const montoNum = parseFloat(monto);
    if (isNaN(montoNum) || montoNum <= 0) {
      Alert.alert('Error', 'Monto inválido');
      return;
    }

    await addPago({
      socioId: selectedSocioId,
      monto: montoNum,
      mes,
      anio,
      fechaPago: new Date().toISOString(),
    });

    setModalVisible(false);
    resetForm();
  };

  const getSocioNombre = (socioId: string) => {
    const socio = socios.find((s) => s.id === socioId);
    return socio?.nombre || 'Unknown';
  };

  const formatPago = (pago: PagoMensualidad) => {
    return `${MESES[pago.mes]} ${pago.anio} - $${pago.monto}`;
  };

  const pagosOrdenados = [...pagos].sort((a, b) => {
    if (a.anio !== b.anio) return b.anio - a.anio;
    return b.mes - a.mes;
  });

  const getMontoPendiente = (socioId: string) => {
    const socio = socios.find((s) => s.id === socioId);
    if (!socio || socio.estado !== 'activo') return null;
    
    const mesActual = new Date().getMonth();
    const anioActual = new Date().getFullYear();
    
    const pagoDelMes = pagos.find(
      (p) => p.socioId === socioId && p.mes === mesActual && p.anio === anioActual
    );
    
    return pagoDelMes ? null : formatPago({ mes: mesActual, anio: anioActual, monto: 0, socioId: '', id: '', fechaPago: '' });
  };

  const renderItem = ({ item }: { item: PagoMensualidad }) => (
    <View style={styles.card}>
      <View style={styles.cardInfo}>
        <Text style={styles.cardTitle}>{getSocioNombre(item.socioId)}</Text>
        <Text style={styles.cardText}>{formatPago(item)}</Text>
        <Text style={styles.cardDate}>
          Pagado: {new Date(item.fechaPago).toLocaleDateString()}
        </Text>
      </View>
      <View style={styles.pagadoBadge}>
        <Text style={styles.pagadoText}>✓</Text>
      </View>
    </View>
  );

  const sociosConPagos = pagos.map((p) => p.socioId);
  const sociosSinPagar = socios.filter(
    (s) => s.estado === 'activo' && !sociosConPagos.includes(s.id)
  );

  return (
    <View style={styles.container}>
      {sociosSinPagar.length > 0 && (
        <View style={styles.alertContainer}>
          <Text style={styles.alertTitle}>⚠️ Socios sin pagar este mes:</Text>
          {sociosSinPagar.map((s) => (
            <Text key={s.id} style={styles.alertItem}>• {s.nombre}</Text>
          ))}
        </View>
      )}

      <FlatList
        data={pagosOrdenados}
        keyExtractor={(item) => item.id}
        renderItem={renderItem}
        contentContainerStyle={styles.list}
        ListEmptyComponent={
          <Text style={styles.emptyText}>No hay pagos registrados</Text>
        }
      />

      <TouchableOpacity
        style={styles.fab}
        onPress={() => {
          resetForm();
          setModalVisible(true);
        }}
      >
        <Text style={styles.fabText}>+</Text>
      </TouchableOpacity>

      <Modal visible={modalVisible} animationType="slide" transparent>
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Registrar Pago</Text>

            <Text style={styles.label}>Socio:</Text>
            <ScrollView style={styles.socioSelector}>
              {socios
                .filter((s) => s.estado === 'activo')
                .map((s) => (
                  <TouchableOpacity
                    key={s.id}
                    style={[
                      styles.socioOption,
                      selectedSocioId === s.id && styles.socioOptionSelected,
                    ]}
                    onPress={() => setSelectedSocioId(s.id)}
                  >
                    <Text
                      style={[
                        styles.socioOptionText,
                        selectedSocioId === s.id && styles.socioOptionTextSelected,
                      ]}
                    >
                      {s.nombre}
                    </Text>
                  </TouchableOpacity>
                ))}
            </ScrollView>

            <Text style={styles.label}>Monto:</Text>
            <TextInput
              style={styles.input}
              placeholder="Ej: 5000"
              value={monto}
              onChangeText={setMonto}
              keyboardType="numeric"
            />

            <Text style={styles.label}>Mes:</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.mesSelector}>
              {MESES.map((m, index) => (
                <TouchableOpacity
                  key={m}
                  style={[styles.mesOption, mes === index && styles.mesOptionSelected]}
                  onPress={() => setMes(index)}
                >
                  <Text style={[styles.mesText, mes === index && styles.mesTextSelected]}>
                    {m.substring(0, 3)}
                  </Text>
                </TouchableOpacity>
              ))}
            </ScrollView>

            <Text style={styles.label}>Año:</Text>
            <TextInput
              style={styles.input}
              placeholder="2024"
              value={anio.toString()}
              onChangeText={(t) => setAnio(parseInt(t) || 0)}
              keyboardType="numeric"
            />

            <View style={styles.modalActions}>
              <TouchableOpacity
                style={styles.cancelBtn}
                onPress={() => {
                  setModalVisible(false);
                  resetForm();
                }}
              >
                <Text style={styles.cancelBtnText}>Cancelar</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.saveBtn} onPress={handleSave}>
                <Text style={styles.saveBtnText}>Guardar</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  alertContainer: {
    backgroundColor: '#fff3cd',
    padding: 12,
    margin: 16,
    marginBottom: 0,
    borderRadius: 8,
  },
  alertTitle: {
    color: '#856404',
    fontWeight: 'bold',
  },
  alertItem: {
    color: '#856404',
    marginLeft: 8,
    marginTop: 4,
  },
  list: {
    padding: 16,
  },
  card: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    flexDirection: 'row',
    elevation: 2,
  },
  cardInfo: {
    flex: 1,
  },
  cardTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
  },
  cardText: {
    fontSize: 16,
    color: '#28a745',
    marginTop: 4,
    fontWeight: 'bold',
  },
  cardDate: {
    fontSize: 12,
    color: '#999',
    marginTop: 4,
  },
  pagadoBadge: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#28a745',
    justifyContent: 'center',
    alignItems: 'center',
  },
  pagadoText: {
    color: '#fff',
    fontWeight: 'bold',
  },
  emptyText: {
    textAlign: 'center',
    color: '#999',
    marginTop: 40,
  },
  fab: {
    position: 'absolute',
    right: 20,
    bottom: 20,
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: '#1e3a5f',
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 4,
  },
  fabText: {
    fontSize: 28,
    color: '#fff',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContent: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 20,
    width: '90%',
    maxHeight: '80%',
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 16,
    textAlign: 'center',
  },
  label: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 4,
    marginTop: 8,
  },
  input: {
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
  },
  socioSelector: {
    maxHeight: 120,
  },
  socioOption: {
    padding: 10,
    borderRadius: 8,
    backgroundColor: '#f0f0f0',
    marginBottom: 4,
  },
  socioOptionSelected: {
    backgroundColor: '#1e3a5f',
  },
  socioOptionText: {
    fontSize: 14,
  },
  socioOptionTextSelected: {
    color: '#fff',
    fontWeight: 'bold',
  },
  mesSelector: {
    flexDirection: 'row',
  },
  mesOption: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 16,
    backgroundColor: '#f0f0f0',
    marginRight: 8,
  },
  mesOptionSelected: {
    backgroundColor: '#1e3a5f',
  },
  mesText: {
    fontSize: 12,
  },
  mesTextSelected: {
    color: '#fff',
    fontWeight: 'bold',
  },
  modalActions: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 16,
  },
  cancelBtn: {
    flex: 1,
    padding: 12,
    marginRight: 8,
    borderRadius: 8,
    backgroundColor: '#f0f0f0',
    alignItems: 'center',
  },
  cancelBtnText: {
    color: '#666',
  },
  saveBtn: {
    flex: 1,
    padding: 12,
    marginLeft: 8,
    borderRadius: 8,
    backgroundColor: '#1e3a5f',
    alignItems: 'center',
  },
  saveBtnText: {
    color: '#fff',
    fontWeight: 'bold',
  },
});
