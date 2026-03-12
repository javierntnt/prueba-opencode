import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  TextInput,
  ScrollView,
} from 'react-native';
import { useAppStore } from '../../store/appStore';

const ICONOS = ['⚽', '🏆', '🏃', '👟', '🎽', '🥅', '⭐', '🔥', '💪', '🎯'];

export default function ClubScreen() {
  const { club, updateClub } = useAppStore();
  const [nombre, setNombre] = useState(club.nombre);
  const [icono, setIcono] = useState(club.icono || '⚽');
  const [guardado, setGuardado] = useState(false);

  const handleSave = async () => {
    await updateClub({ nombre, icono });
    setGuardado(true);
    setTimeout(() => setGuardado(false), 2000);
  };

  return (
    <ScrollView style={styles.container}>
      <View style={styles.card}>
        <Text style={styles.sectionTitle}>Información del Club</Text>

        <Text style={styles.label}>Icono:</Text>
        <View style={styles.iconosContainer}>
          {ICONOS.map((icon) => (
            <TouchableOpacity
              key={icon}
              style={[styles.iconOption, icono === icon && styles.iconSelected]}
              onPress={() => setIcono(icon)}
            >
              <Text style={styles.iconText}>{icon}</Text>
            </TouchableOpacity>
          ))}
        </View>

        <Text style={styles.label}>Nombre del Club:</Text>
        <TextInput
          style={styles.input}
          value={nombre}
          onChangeText={setNombre}
          placeholder="Nombre de tu club"
        />

        <TouchableOpacity style={styles.saveBtn} onPress={handleSave}>
          <Text style={styles.saveBtnText}>Guardar Cambios</Text>
        </TouchableOpacity>

        {guardado && (
          <View style={styles.successMessage}>
            <Text style={styles.successText}>✓ Guardado correctamente</Text>
          </View>
        )}
      </View>

      <View style={styles.previewCard}>
        <Text style={styles.previewTitle}>Vista Previa</Text>
        <View style={styles.previewContent}>
          <Text style={styles.previewIcon}>{icono}</Text>
          <Text style={styles.previewNombre}>{nombre || 'Nombre del Club'}</Text>
        </View>
      </View>

      <View style={styles.infoCard}>
        <Text style={styles.infoTitle}>Acerca de la App</Text>
        <Text style={styles.infoText}>
          Club Manager - Gestión de Club de Futsal
        </Text>
        <Text style={styles.infoText}>Versión 1.0.0</Text>
        <Text style={styles.infoText}>Datos almacenados localmente</Text>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
    padding: 16,
  },
  card: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 20,
    elevation: 2,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 16,
  },
  label: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 8,
    marginTop: 12,
  },
  iconosContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  iconOption: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: '#f0f0f0',
    justifyContent: 'center',
    alignItems: 'center',
  },
  iconSelected: {
    backgroundColor: '#1e3a5f',
  },
  iconText: {
    fontSize: 24,
  },
  input: {
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
    marginTop: 4,
  },
  saveBtn: {
    backgroundColor: '#1e3a5f',
    borderRadius: 8,
    padding: 14,
    alignItems: 'center',
    marginTop: 20,
  },
  saveBtnText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
  successMessage: {
    backgroundColor: '#d4edda',
    borderRadius: 8,
    padding: 12,
    marginTop: 12,
    alignItems: 'center',
  },
  successText: {
    color: '#155724',
    fontWeight: 'bold',
  },
  previewCard: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 20,
    marginTop: 16,
    elevation: 2,
  },
  previewTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 12,
  },
  previewContent: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#1e3a5f',
    borderRadius: 12,
    padding: 24,
  },
  previewIcon: {
    fontSize: 40,
    marginRight: 12,
  },
  previewNombre: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#fff',
  },
  infoCard: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 20,
    marginTop: 16,
    elevation: 2,
    alignItems: 'center',
  },
  infoTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 8,
  },
  infoText: {
    fontSize: 14,
    color: '#666',
    marginTop: 4,
  },
});
