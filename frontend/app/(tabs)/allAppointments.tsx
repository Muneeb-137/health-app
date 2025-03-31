import React, { useEffect, useState } from "react";
import { View, Text, FlatList, StyleSheet } from "react-native";
const API_BASE_URL = "http://34.130.194.116:5001";

export default function AllAppointmentsScreen() {
  const [appointments, setAppointments] = useState([]);

  useEffect(() => {
    fetch(`${API_BASE_URL}/appointments/all`)
      .then((res) => res.json())
      .then(setAppointments)
      .catch((err) => console.error("Error fetching all appointments:", err));
  }, []);

  const renderItem = ({ item }: { item: any }) => (
    <View style={styles.card}>
      <Text style={styles.title}>
        {item.patient_name || `Patient #${item.patientid}`}
      </Text>
      <Text style={styles.text}>
        Date: {new Date(item.appointmentdatetime).toLocaleString()}
      </Text>
      <Text style={styles.text}>Concern: {item.healthconcern}</Text>
      <Text style={styles.text}>Physician ID: {item.physicianid}</Text>
      <Text style={styles.text}>Contact Method: {item.preferredcontactmethod}</Text>
    </View>
  );

  return (
    <View style={styles.container}>
      <Text style={styles.header}>All Appointments</Text>
      <FlatList
        data={appointments}
        keyExtractor={(item) => item.appointmentid.toString()}
        renderItem={renderItem}
        contentContainerStyle={{ paddingBottom: 20 }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 20, backgroundColor: "#F5F5F5" },
  header: { fontSize: 24, fontWeight: "bold", marginBottom: 20 },
  card: {
    backgroundColor: "#FFF",
    padding: 15,
    borderRadius: 10,
    marginBottom: 10,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  title: { fontSize: 18, fontWeight: "bold" },
  text: { fontSize: 14, marginTop: 4 },
});
