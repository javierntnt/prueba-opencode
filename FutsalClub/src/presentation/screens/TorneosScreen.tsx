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
import { Torneo, Tarea } from '../../domain/entities';

export default function TorneosScreen() {
  const { socios, torneos, tareas, addTorneo, updateTorneo, deleteTorneo, addTarea, updateTarea, deleteTarea, club } = useAppStore();
  const [modalTorneo, setModalTorneo] = useState(false);
  const [modalTarea, setModalTarea] = useState(false);
  const [selectedTorneoId, setSelectedTorneoId] = useState('');
  const [editingTorneo, setEditingTorneo] = useState<Torneo | null>(null);
  
  const [nombre, setNombre] = useState('');
  const [costo, setCosto] = useState('');
  const [fechaTorneo, setFechaTorneo] = useState('');
  const [integranteIds, setIntegranteIds] = useState<string[]>([]);
  
  const [tareaTitulo, setTareaTitulo] = useState('');
  const [tareaDescripcion, setTareaDescripcion] = useState('');

  const resetTorneoForm = () => {
    setNombre('');
    setCosto('');
    setFechaTorneo('');
    setIntegranteIds([]);
    setEditingTorneo(null);
  };

  const handleSaveTorneo = async () => {
    if (!nombre.trim() || !costo.trim() || !fechaTorneo.trim()) {
      Alert.alert('Error', 'Todos los campos son obligatorios');
      return;
    }

    const costoNum = parseFloat(costo);
    if (isNaN(costoNum)) {
      Alert.alert('Error', 'Costo inválido');
      return;
    }

    if (editingTorneo) {
      await updateTorneo(editingTorneo.id, {
        nombre,
        costo: costoNum,
        fechaTorneo,
        integranteIds,
      });
    } else {
      await addTorneo({
        nombre,
        costo: costoNum,
        fechaTorneo,
        estaPagado: false,
        integranteIds,
      });
    }

    setModalTorneo(false);
    resetTorneoForm();
  };

  const handleEditTorneo = (torneo: Torneo) => {
    setEditingTorneo(torneo);
    setNombre(torneo.nombre);
    setCosto(torneo.costo.toString());
    setFechaTorneo(torneo.fechaTorneo);
    setIntegranteIds(torneo.integranteIds || []);
    setModalTorneo(true);
  };

  const toggleIntegrante = (socioId: string) => {
    if (integranteIds.includes(socioId)) {
      setIntegranteIds(integranteIds.filter((id) => id !== socioId));
    } else {
      setIntegranteIds([...integranteIds, socioId]);
    }
  };

  const togglePago = async (torneo: Torneo) => {
    await updateTorneo(torneo.id, { estaPagado: !torneo.estaPagado });
  };

  const handleDeleteTorneo = (id: string) => {
    Alert.alert('Eliminar Torneo', '¿También se eliminarán las tareas?', [
      { text: 'Cancelar', style: 'cancel' },
      { text: 'Eliminar', style: 'destructive', onPress: () => deleteTorneo(id) },
    ]);
  };

  const handleSaveTarea = async () => {
    if (!tareaTitulo.trim()) {
      Alert.alert('Error', 'El título es obligatorio');
      return;
    }

    await addTarea({
      torneoId: selectedTorneoId,
      titulo: tareaTitulo,
      descripcion: tareaDescripcion,
      completada: false,
    });

    setModalTarea(false);
    setTareaTitulo('');
    setTareaDescripcion('');
  };

  const toggleTarea = async (tarea: Tarea) => {
    await updateTarea(tarea.id, { completada: !tarea.completada });
  };

  const getIntegrantesNombres = (ids: string[]) => {
    return ids
      .map((id) => socios.find((s) => s.id === id)?.nombre)
      .filter(Boolean)
      .join(', ');
  };

  const getTareasByTorneo = (torneoId: string) => {
    return tareas.filter((t) => t.torneoId === torneoId);
  };

  const renderTorneoItem = ({ item }: { item: Torneo }) => {
    const tareasTorneo = getTareasByTorneo(item.id);

    return (
      <View style={styles.torneoCard}>
        <View style={styles.torneoHeader}>
          <View style={styles.torneoInfo}>
            <Text style={styles.torneoIcon}>{club.icono || '⚽'}</Text>
            <View>
              <Text style={styles.torneoTitle}>{item.nombre}</Text>
              <Text style={styles.torneoFecha}>
                📅 {new Date(item.fechaTorneo).toLocaleDateString()}
              </Text>
            </View>
          </View>
          <TouchableOpacity
            style={[styles.pagoBadge, item.estaPagado && styles.pagoBadgePagado]}
            onPress={() => togglePago(item)}
          >
            <Text style={[styles.pagoText, item.estaPagado && styles.pagoTextPagado]}>
              {item.estaPagado ? '✓ Pagado' : 'Pendiente'}
            </Text>
          </TouchableOpacity>
        </View>

        <View style={styles.costoContainer}>
          <Text style={styles.costoLabel}>Costo:</Text>
          <Text style={styles.costoValue}>${item.costo}</Text>
        </View>

        {item.integranteIds.length > 0 && (
          <View style={styles.integrantesContainer}>
            <Text style={styles.integrantesTitle}>Integrantes:</Text>
            <Text style={styles.integrantesList}>
              {getIntegrantesNombres(item.integranteIds)}
            </Text>
          </View>
        )}

        <View style={styles.tareasContainer}>
          <View style={styles.tareasHeader}>
            <Text style={styles.tareasTitle}>Tareas ({tareasTorneo.length})</Text>
            <TouchableOpacity
              onPress={() => {
                setSelectedTorneoId(item.id);
                setModalTarea(true);
              }}
            >
              <Text style={styles.addTareaBtn}>+ Agregar</Text>
            </TouchableOpacity>
          </View>
          {tareasTorneo.map((tarea) => (
            <View key={tarea.id} style={styles.tareaItem}>
              <TouchableOpacity
                style={styles.checkbox}
                onPress={() => toggleTarea(tarea)}
              >
                <Text>{tarea.completada ? '☑️' : '⬜'}</Text>
              </TouchableOpacity>
              <View style={styles.tareaInfo}>
                <Text
                  style={[
                    styles.tareaTitulo,
                    tarea.completada && styles.tareaCompletada,
                  ]}
                >
                  {tarea.titulo}
                </Text>
                {tarea.descripcion && (
                  <Text style={styles.tareaDesc}>{tarea.descripcion}</Text>
                )}
              </View>
              <TouchableOpacity onPress={() => deleteTarea(tarea.id)}>
                <Text>🗑️</Text>
              </TouchableOpacity>
            </View>
          ))}
        </View>

        <View style={styles.torneoActions}>
          <TouchableOpacity
            style={styles.editBtn}
            onPress={() => handleEditTorneo(item)}
          >
            <Text>✏️ Editar</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.deleteBtn}
            onPress={() => handleDeleteTorneo(item.id)}
          >
            <Text>🗑️ Eliminar</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  };

  return (
    <View style={styles.container}>
      <FlatList
        data={torneos}
        keyExtractor={(item) => item.id}
        renderItem={renderTorneoItem}
        contentContainerStyle={styles.list}
        ListEmptyComponent={
          <Text style={styles.emptyText}>No hay torneos registrados</Text>
        }
      />

      <TouchableOpacity
        style={styles.fab}
        onPress={() => {
          resetTorneoForm();
          setModalTorneo(true);
        }}
      >
        <Text style={styles.fabText}>+</Text>
      </TouchableOpacity>

      <Modal visible={modalTorneo} animationType="slide" transparent>
        <View style={styles.modalOverlay}>
          <ScrollView style={styles.modalContent}>
            <Text style={styles.modalTitle}>
              {editingTorneo ? 'Editar Torneo' : 'Nuevo Torneo'}
            </Text>

            <Text style={styles.label}>Nombre:</Text>
            <TextInput
              style={styles.input}
              placeholder="Torneo Apertura 2024"
              value={nombre}
              onChangeText={setNombre}
            />

            <Text style={styles.label}>Costo ($):</Text>
            <TextInput
              style={styles.input}
              placeholder="50000"
              value={costo}
              onChangeText={setCosto}
              keyboardType="numeric"
            />

            <Text style={styles.label}>Fecha:</Text>
            <TextInput
              style={styles.input}
              placeholder="YYYY-MM-DD"
              value={fechaTorneo}
              onChangeText={setFechaTorneo}
            />

            <Text style={styles.label}>Integrantes (selecciona):</Text>
            <View style={styles.integrantesSelector}>
              {socios
                .filter((s) => s.estado === 'activo')
                .map((s) => (
                  <TouchableOpacity
                    key={s.id}
                    style={[
                      styles.integranteChip,
                      integranteIds.includes(s.id) && styles.integranteChipSelected,
                    ]}
                    onPress={() => toggleIntegrante(s.id)}
                  >
                    <Text
                      style={[
                        styles.integranteChipText,
                        integranteIds.includes(s.id) &&
                          styles.integranteChipTextSelected,
                      ]}
                    >
                      {s.nombre}
                    </Text>
                  </TouchableOpacity>
                ))}
            </View>

            <View style={styles.modalActions}>
              <TouchableOpacity
                style={styles.cancelBtn}
                onPress={() => {
                  setModalTorneo(false);
                  resetTorneoForm();
                }}
              >
                <Text style={styles.cancelBtnText}>Cancelar</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.saveBtn} onPress={handleSaveTorneo}>
                <Text style={styles.saveBtnText}>Guardar</Text>
              </TouchableOpacity>
            </View>
          </ScrollView>
        </View>
      </Modal>

      <Modal visible={modalTarea} animationType="slide" transparent>
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Nueva Tarea</Text>

            <Text style={styles.label}>Título:</Text>
            <TextInput
              style={styles.input}
              placeholder="Comprar uniforme"
              value={tareaTitulo}
              onChangeText={setTareaTitulo}
            />

            <Text style={styles.label}>Descripción (opcional):</Text>
            <TextInput
              style={[styles.input, styles.textArea]}
              placeholder="Detalles de la tarea..."
              value={tareaDescripcion}
              onChangeText={setTareaDescripcion}
              multiline
            />

            <View style={styles.modalActions}>
              <TouchableOpacity
                style={styles.cancelBtn}
                onPress={() => {
                  setModalTarea(false);
                  setTareaTitulo('');
                  setTareaDescripcion('');
                }}
              >
                <Text style={styles.cancelBtnText}>Cancelar</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.saveBtn} onPress={handleSaveTarea}>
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
  list: {
    padding: 16,
  },
  torneoCard: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
    elevation: 2,
  },
  torneoHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  torneoInfo: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  torneoIcon: {
    fontSize: 32,
    marginRight: 12,
  },
  torneoTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
  },
  torneoFecha: {
    fontSize: 14,
    color: '#666',
  },
  pagoBadge: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
    backgroundColor: '#dc3545',
  },
  pagoBadgePagado: {
    backgroundColor: '#28a745',
  },
  pagoText: {
    color: '#fff',
    fontWeight: 'bold',
    fontSize: 12,
  },
  pagoTextPagado: {
    color: '#fff',
  },
  costoContainer: {
    flexDirection: 'row',
    marginTop: 12,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: '#eee',
  },
  costoLabel: {
    fontSize: 14,
    color: '#666',
  },
  costoValue: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#1e3a5f',
    marginLeft: 8,
  },
  integrantesContainer: {
    marginTop: 12,
  },
  integrantesTitle: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#333',
  },
  integrantesList: {
    fontSize: 14,
    color: '#666',
    marginTop: 4,
  },
  tareasContainer: {
    marginTop: 16,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: '#eee',
  },
  tareasHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  tareasTitle: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#333',
  },
  addTareaBtn: {
    color: '#1e3a5f',
    fontWeight: 'bold',
  },
  tareaItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  checkbox: {
    marginRight: 8,
  },
  tareaInfo: {
    flex: 1,
  },
  tareaTitulo: {
    fontSize: 14,
    color: '#333',
  },
  tareaCompletada: {
    textDecorationLine: 'line-through',
    color: '#999',
  },
  tareaDesc: {
    fontSize: 12,
    color: '#666',
  },
  torneoActions: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    marginTop: 12,
    gap: 12,
  },
  editBtn: {
    padding: 8,
  },
  deleteBtn: {
    padding: 8,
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
  },
  modalContent: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 20,
    margin: 20,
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
  textArea: {
    height: 80,
    textAlignVertical: 'top',
  },
  integrantesSelector: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginTop: 4,
  },
  integranteChip: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
    backgroundColor: '#f0f0f0',
  },
  integranteChipSelected: {
    backgroundColor: '#1e3a5f',
  },
  integranteChipText: {
    fontSize: 12,
    color: '#333',
  },
  integranteChipTextSelected: {
    color: '#fff',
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
