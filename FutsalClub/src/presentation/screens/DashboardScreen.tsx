import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  RefreshControl,
} from 'react-native';
import { useAppStore } from '../../store/appStore';

export default function DashboardScreen({ navigation }: any) {
  const { socios, torneos, loadData } = useAppStore();
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    loadData();
  }, []);

  const onRefresh = async () => {
    setRefreshing(true);
    await loadData();
    setRefreshing(false);
  };

  const sociosActivos = socios.filter((s) => s.estado === 'activo').length;
  const hoy = new Date();
  const torneosActivos = torneos.filter((t) => new Date(t.fechaTorneo) >= hoy).length;
  const torneosPendientes = torneos.filter((t) => !t.estaPagado).length;

  return (
    <ScrollView
      style={styles.container}
      refreshControl={
        <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
      }
    >
      <View style={styles.header}>
        <Text style={styles.title}>Club de Futsal</Text>
        <Text style={styles.subtitle}>Gestión de Socios</Text>
      </View>

      <View style={styles.statsContainer}>
        <TouchableOpacity
          style={styles.statCard}
          onPress={() => navigation.navigate('Socios')}
        >
          <Text style={styles.statNumber}>{sociosActivos}</Text>
          <Text style={styles.statLabel}>Socios Activos</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.statCard}
          onPress={() => navigation.navigate('Torneos')}
        >
          <Text style={styles.statNumber}>{torneosActivos}</Text>
          <Text style={styles.statLabel}>Torneos Activos</Text>
        </TouchableOpacity>
      </View>

      {torneosPendientes > 0 && (
        <View style={styles.alertCard}>
          <Text style={styles.alertText}>
            ⚠️ {torneosPendientes} torneo(s) sin pagar
          </Text>
          <TouchableOpacity onPress={() => navigation.navigate('Torneos')}>
            <Text style={styles.alertLink}>Ver →</Text>
          </TouchableOpacity>
        </View>
      )}

      <View style={styles.menuContainer}>
        <TouchableOpacity
          style={styles.menuItem}
          onPress={() => navigation.navigate('Socios')}
        >
          <Text style={styles.menuIcon}>👥</Text>
          <Text style={styles.menuText}>Socios</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.menuItem}
          onPress={() => navigation.navigate('Mensualidades')}
        >
          <Text style={styles.menuIcon}>💰</Text>
          <Text style={styles.menuText}>Mensualidades</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.menuItem}
          onPress={() => navigation.navigate('Torneos')}
        >
          <Text style={styles.menuIcon}>🏆</Text>
          <Text style={styles.menuText}>Torneos</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.menuItem}
          onPress={() => navigation.navigate('Club')}
        >
          <Text style={styles.menuIcon}>⚙️</Text>
          <Text style={styles.menuText}>Club</Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  header: {
    backgroundColor: '#1e3a5f',
    padding: 20,
    paddingTop: 40,
    alignItems: 'center',
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#fff',
  },
  subtitle: {
    fontSize: 14,
    color: '#ccc',
    marginTop: 4,
  },
  statsContainer: {
    flexDirection: 'row',
    padding: 16,
    gap: 12,
  },
  statCard: {
    flex: 1,
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
    elevation: 2,
  },
  statNumber: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#1e3a5f',
  },
  statLabel: {
    fontSize: 12,
    color: '#666',
    marginTop: 4,
  },
  alertCard: {
    backgroundColor: '#fff3cd',
    margin: 16,
    marginTop: 0,
    padding: 16,
    borderRadius: 8,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  alertText: {
    color: '#856404',
  },
  alertLink: {
    color: '#856404',
    fontWeight: 'bold',
  },
  menuContainer: {
    padding: 16,
    gap: 12,
  },
  menuItem: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 20,
    flexDirection: 'row',
    alignItems: 'center',
    elevation: 2,
  },
  menuIcon: {
    fontSize: 28,
    marginRight: 16,
  },
  menuText: {
    fontSize: 18,
    color: '#333',
  },
});
