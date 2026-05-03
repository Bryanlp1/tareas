import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  TextInput,
  FlatList,
  StyleSheet,
  Alert,
  TouchableOpacity,
  Switch,
  SafeAreaView,
  StatusBar,
  ActivityIndicator,
  ScrollView,
} from "react-native";
import axios from "axios";

const API_URL = "http://192.168.0.2:8080/api/tareas";

export default function App() {
  const [tareas, setTareas] = useState([]);

  const [titulo, setTitulo] = useState("");
  const [descripcion, setDescripcion] = useState("");
  const [completada, setCompletada] = useState(false);

  const [idEditando, setIdEditando] = useState(null);
  const [modoEdicion, setModoEdicion] = useState(false);
  const [cargando, setCargando] = useState(false);

  useEffect(() => {
    listarTareas();
  }, []);

  const listarTareas = async () => {
    try {
      setCargando(true);
      const respuesta = await axios.get(API_URL, { timeout: 8000 });
      setTareas(respuesta.data);
    } catch (error) {
      console.log("Error al listar tareas:", error.message);
      Alert.alert(
        "Error de conexión",
        "No se pudo conectar con el backend. Verifica que Spring Boot esté ejecutándose."
      );
    } finally {
      setCargando(false);
    }
  };

  const crearTarea = async () => {
    if (titulo.trim() === "" || descripcion.trim() === "") {
      Alert.alert("Campos incompletos", "Debes ingresar título y descripción.");
      return;
    }

    const tarea = {
      titulo: titulo.trim(),
      descripcion: descripcion.trim(),
      completada: completada,
    };

    try {
      setCargando(true);

      await axios.post(API_URL, tarea, { timeout: 8000 });

      Alert.alert("Tarea creada", "La tarea fue registrada correctamente.");

      limpiarFormulario();
      listarTareas();
    } catch (error) {
      console.log("Error al crear tarea:", error.message);
      Alert.alert("Error", "No se pudo crear la tarea.");
    } finally {
      setCargando(false);
    }
  };

  const abrirPantallaEditar = (tarea) => {
    setIdEditando(tarea.id);
    setTitulo(tarea.titulo);
    setDescripcion(tarea.descripcion);
    setCompletada(tarea.completada);
    setModoEdicion(true);
  };

  const actualizarTarea = async () => {
    if (titulo.trim() === "" || descripcion.trim() === "") {
      Alert.alert("Campos incompletos", "Debes ingresar título y descripción.");
      return;
    }

    const tareaActualizada = {
      titulo: titulo.trim(),
      descripcion: descripcion.trim(),
      completada: completada,
    };

    try {
      setCargando(true);

      await axios.put(`${API_URL}/${idEditando}`, tareaActualizada, {
        timeout: 8000,
      });

      Alert.alert(
        "Tarea actualizada",
        "Los cambios fueron guardados correctamente."
      );

      limpiarFormulario();
      setModoEdicion(false);
      listarTareas();
    } catch (error) {
      console.log("Error al actualizar tarea:", error.message);
      Alert.alert("Error", "No se pudo actualizar la tarea.");
    } finally {
      setCargando(false);
    }
  };

  const confirmarEliminar = (id) => {
    Alert.alert(
      "Eliminar tarea",
      "¿Estás seguro de que deseas eliminar esta tarea?",
      [
        {
          text: "Cancelar",
          style: "cancel",
        },
        {
          text: "Eliminar",
          style: "destructive",
          onPress: () => eliminarTarea(id),
        },
      ]
    );
  };

  const eliminarTarea = async (id) => {
    try {
      setCargando(true);

      await axios.delete(`${API_URL}/${id}`, { timeout: 8000 });

      Alert.alert("Tarea eliminada", "La tarea fue eliminada correctamente.");

      listarTareas();
    } catch (error) {
      console.log("Error al eliminar tarea:", error.message);
      Alert.alert("Error", "No se pudo eliminar la tarea.");
    } finally {
      setCargando(false);
    }
  };

  const cancelarEdicion = () => {
    limpiarFormulario();
    setModoEdicion(false);
  };

  const limpiarFormulario = () => {
    setTitulo("");
    setDescripcion("");
    setCompletada(false);
    setIdEditando(null);
  };

  const totalTareas = tareas.length;
  const tareasCompletadas = tareas.filter((tarea) => tarea.completada).length;
  const tareasPendientes = tareas.filter((tarea) => !tarea.completada).length;

  const renderTarea = ({ item }) => (
    <View style={styles.card}>
      <View style={styles.cardHeader}>
        <View style={styles.cardTitleContainer}>
          <Text style={styles.cardTitle}>{item.titulo}</Text>
          <Text style={styles.cardDescription}>{item.descripcion}</Text>
        </View>

        <View
          style={[
            styles.badge,
            item.completada ? styles.badgeCompletada : styles.badgePendiente,
          ]}
        >
          <Text style={styles.badgeText}>
            {item.completada ? "Completada" : "Pendiente"}
          </Text>
        </View>
      </View>

      <View style={styles.cardFooter}>
        <TouchableOpacity
          style={styles.editButton}
          onPress={() => abrirPantallaEditar(item)}
        >
          <Text style={styles.buttonText}>Editar</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.deleteButton}
          onPress={() => confirmarEliminar(item.id)}
        >
          <Text style={styles.buttonText}>Eliminar</Text>
        </TouchableOpacity>
      </View>
    </View>
  );

  if (modoEdicion) {
    return (
      <SafeAreaView style={styles.safeArea}>
        <StatusBar barStyle="light-content" backgroundColor="#0F172A" />

        <View style={styles.header}>
          <Text style={styles.headerTitle}>Editar Tarea</Text>
          <Text style={styles.headerSubtitle}>
            Modifica la información del registro seleccionado
          </Text>
        </View>

        <ScrollView style={styles.container}>
          <View style={styles.editScreenCard}>
            <Text style={styles.editScreenTitle}>Datos de la tarea</Text>

            <Text style={styles.label}>Título</Text>
            <TextInput
              style={styles.input}
              placeholder="Título de la tarea"
              placeholderTextColor="#94A3B8"
              value={titulo}
              onChangeText={setTitulo}
            />

            <Text style={styles.label}>Descripción</Text>
            <TextInput
              style={[styles.input, styles.textArea]}
              placeholder="Descripción de la tarea"
              placeholderTextColor="#94A3B8"
              value={descripcion}
              onChangeText={setDescripcion}
              multiline
            />

            <View style={styles.switchContainer}>
              <View>
                <Text style={styles.label}>Estado</Text>
                <Text style={styles.switchText}>
                  {completada
                    ? "La tarea está completada"
                    : "La tarea está pendiente"}
                </Text>
              </View>

              <Switch
                value={completada}
                onValueChange={setCompletada}
                trackColor={{ false: "#CBD5E1", true: "#86EFAC" }}
                thumbColor={completada ? "#22C55E" : "#F8FAFC"}
              />
            </View>

            {cargando ? (
              <View style={styles.loadingContainer}>
                <ActivityIndicator size="large" color="#2563EB" />
                <Text style={styles.loadingText}>Guardando cambios...</Text>
              </View>
            ) : (
              <>
                <TouchableOpacity
                  style={styles.primaryButton}
                  onPress={actualizarTarea}
                >
                  <Text style={styles.primaryButtonText}>Guardar cambios</Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={styles.cancelButton}
                  onPress={cancelarEdicion}
                >
                  <Text style={styles.cancelButtonText}>Volver sin guardar</Text>
                </TouchableOpacity>
              </>
            )}
          </View>
        </ScrollView>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar barStyle="light-content" backgroundColor="#0F172A" />

      <View style={styles.header}>
        <Text style={styles.headerTitle}>Gestor de Tareas</Text>
        <Text style={styles.headerSubtitle}>
          Integración React Native + Spring Boot
        </Text>
      </View>

      <ScrollView style={styles.container}>
        <View style={styles.statsContainer}>
          <View style={styles.statCard}>
            <Text style={styles.statNumber}>{totalTareas}</Text>
            <Text style={styles.statLabel}>Total</Text>
          </View>

          <View style={styles.statCard}>
            <Text style={styles.statNumber}>{tareasPendientes}</Text>
            <Text style={styles.statLabel}>Pendientes</Text>
          </View>

          <View style={styles.statCard}>
            <Text style={styles.statNumber}>{tareasCompletadas}</Text>
            <Text style={styles.statLabel}>Completadas</Text>
          </View>
        </View>

        <View style={styles.formCard}>
          <Text style={styles.sectionTitle}>Nueva tarea</Text>

          <Text style={styles.label}>Título</Text>
          <TextInput
            style={styles.input}
            placeholder="Ejemplo: Estudiar Spring Boot"
            placeholderTextColor="#94A3B8"
            value={titulo}
            onChangeText={setTitulo}
          />

          <Text style={styles.label}>Descripción</Text>
          <TextInput
            style={[styles.input, styles.textArea]}
            placeholder="Describe la actividad"
            placeholderTextColor="#94A3B8"
            value={descripcion}
            onChangeText={setDescripcion}
            multiline
          />

          <View style={styles.switchContainer}>
            <View>
              <Text style={styles.label}>Estado de la tarea</Text>
              <Text style={styles.switchText}>
                {completada
                  ? "Marcada como completada"
                  : "Marcada como pendiente"}
              </Text>
            </View>

            <Switch
              value={completada}
              onValueChange={setCompletada}
              trackColor={{ false: "#CBD5E1", true: "#86EFAC" }}
              thumbColor={completada ? "#22C55E" : "#F8FAFC"}
            />
          </View>

          <TouchableOpacity style={styles.primaryButton} onPress={crearTarea}>
            <Text style={styles.primaryButtonText}>Crear tarea</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.listHeader}>
          <Text style={styles.sectionTitle}>Listado de tareas</Text>

          <TouchableOpacity onPress={listarTareas}>
            <Text style={styles.refreshText}>Actualizar</Text>
          </TouchableOpacity>
        </View>

        {cargando && (
          <View style={styles.loadingContainer}>
            <ActivityIndicator size="large" color="#2563EB" />
            <Text style={styles.loadingText}>Conectando con el backend...</Text>
          </View>
        )}

        {!cargando && tareas.length === 0 && (
          <View style={styles.emptyContainer}>
            <Text style={styles.emptyTitle}>No hay tareas registradas</Text>
            <Text style={styles.emptyText}>
              Crea una nueva tarea para probar la conexión con Spring Boot.
            </Text>
          </View>
        )}

        <FlatList
          data={tareas}
          keyExtractor={(item) => item.id.toString()}
          renderItem={renderTarea}
          scrollEnabled={false}
          contentContainerStyle={styles.listContent}
        />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: "#0F172A",
  },
  header: {
    backgroundColor: "#0F172A",
    paddingHorizontal: 22,
    paddingTop: 18,
    paddingBottom: 26,
  },
  headerTitle: {
    color: "#FFFFFF",
    fontSize: 30,
    fontWeight: "800",
  },
  headerSubtitle: {
    color: "#CBD5E1",
    fontSize: 14,
    marginTop: 6,
  },
  container: {
    flex: 1,
    backgroundColor: "#F1F5F9",
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    paddingHorizontal: 18,
    paddingTop: 20,
  },
  statsContainer: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 18,
  },
  statCard: {
    backgroundColor: "#FFFFFF",
    width: "31%",
    borderRadius: 18,
    paddingVertical: 16,
    alignItems: "center",
    elevation: 3,
    shadowColor: "#000",
    shadowOpacity: 0.08,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 4 },
  },
  statNumber: {
    color: "#1E293B",
    fontSize: 24,
    fontWeight: "800",
  },
  statLabel: {
    color: "#64748B",
    fontSize: 12,
    marginTop: 4,
  },
  formCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: 22,
    padding: 18,
    marginBottom: 20,
    elevation: 3,
    shadowColor: "#000",
    shadowOpacity: 0.08,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 4 },
  },
  editScreenCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: 22,
    padding: 20,
    marginBottom: 40,
    elevation: 4,
    shadowColor: "#000",
    shadowOpacity: 0.1,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 5 },
  },
  editScreenTitle: {
    color: "#1E293B",
    fontSize: 24,
    fontWeight: "800",
    marginBottom: 20,
  },
  sectionTitle: {
    color: "#1E293B",
    fontSize: 20,
    fontWeight: "800",
    marginBottom: 14,
  },
  label: {
    color: "#334155",
    fontSize: 14,
    fontWeight: "700",
    marginBottom: 7,
  },
  input: {
    backgroundColor: "#F8FAFC",
    borderWidth: 1,
    borderColor: "#CBD5E1",
    borderRadius: 14,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 15,
    color: "#0F172A",
    marginBottom: 14,
  },
  textArea: {
    minHeight: 90,
    textAlignVertical: "top",
  },
  switchContainer: {
    backgroundColor: "#F8FAFC",
    borderRadius: 14,
    padding: 14,
    marginBottom: 16,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  switchText: {
    color: "#64748B",
    fontSize: 12,
  },
  primaryButton: {
    backgroundColor: "#2563EB",
    paddingVertical: 14,
    borderRadius: 14,
    alignItems: "center",
  },
  primaryButtonText: {
    color: "#FFFFFF",
    fontSize: 16,
    fontWeight: "800",
  },
  cancelButton: {
    backgroundColor: "#E2E8F0",
    paddingVertical: 13,
    borderRadius: 14,
    alignItems: "center",
    marginTop: 10,
  },
  cancelButtonText: {
    color: "#334155",
    fontSize: 15,
    fontWeight: "700",
  },
  listHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  refreshText: {
    color: "#2563EB",
    fontSize: 14,
    fontWeight: "700",
    marginBottom: 14,
  },
  loadingContainer: {
    backgroundColor: "#FFFFFF",
    padding: 22,
    borderRadius: 18,
    alignItems: "center",
    marginBottom: 14,
  },
  loadingText: {
    color: "#64748B",
    marginTop: 10,
  },
  emptyContainer: {
    backgroundColor: "#FFFFFF",
    padding: 24,
    borderRadius: 18,
    alignItems: "center",
    marginBottom: 14,
  },
  emptyTitle: {
    color: "#1E293B",
    fontSize: 17,
    fontWeight: "800",
  },
  emptyText: {
    color: "#64748B",
    textAlign: "center",
    marginTop: 8,
    lineHeight: 20,
  },
  listContent: {
    paddingBottom: 40,
  },
  card: {
    backgroundColor: "#FFFFFF",
    borderRadius: 18,
    padding: 16,
    marginBottom: 12,
    elevation: 2,
    shadowColor: "#000",
    shadowOpacity: 0.06,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 3 },
  },
  cardHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    gap: 10,
  },
  cardTitleContainer: {
    flex: 1,
  },
  cardTitle: {
    color: "#1E293B",
    fontSize: 17,
    fontWeight: "800",
  },
  cardDescription: {
    color: "#64748B",
    marginTop: 5,
    lineHeight: 20,
  },
  badge: {
    borderRadius: 20,
    paddingHorizontal: 10,
    paddingVertical: 6,
    alignSelf: "flex-start",
  },
  badgeCompletada: {
    backgroundColor: "#DCFCE7",
  },
  badgePendiente: {
    backgroundColor: "#FEF3C7",
  },
  badgeText: {
    color: "#1E293B",
    fontSize: 11,
    fontWeight: "800",
  },
  cardFooter: {
    flexDirection: "row",
    marginTop: 14,
    gap: 10,
  },
  editButton: {
    flex: 1,
    backgroundColor: "#0EA5E9",
    paddingVertical: 11,
    borderRadius: 12,
    alignItems: "center",
  },
  deleteButton: {
    flex: 1,
    backgroundColor: "#EF4444",
    paddingVertical: 11,
    borderRadius: 12,
    alignItems: "center",
  },
  buttonText: {
    color: "#FFFFFF",
    fontWeight: "800",
  },
});